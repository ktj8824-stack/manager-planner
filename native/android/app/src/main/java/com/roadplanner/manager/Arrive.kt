package com.roadplanner.manager

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Geocoder
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Build
import android.os.CancellationSignal
import android.os.Looper
import android.os.SystemClock
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONObject
import java.util.Locale
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/**
 * 도착하면 알림 끄기 (12/04 — 골프장에 먼저 도착했는데 출발 알림이 울림)
 *
 * 화면이 알림 목록 항목에 arrive = { place, lat?, lng?, r, from, until } 을 붙여 넘기면,
 * 알림이 울리기 직전 폰이 현재 위치를 보고 목적지(place) 반경 r 미터 안이면 울리지 않고 소리 없는 안내만 남깁니다.
 *
 * 안전 원칙: 꺼 둠 · 위치 권한 없음 · 목적지 좌표를 모름 · 위치를 못 잡음 · 위치가 부정확 → 무조건 평소대로 울림.
 * 앱을 닫아 둔 때도 동작하려면 위치 권한 '항상 허용'(안드로이드 10+)이 필요합니다.
 */
object Arrive {
    private const val PREF = "arrive_quiet"
    private const val QUIET_CHANNEL = "arrive_quiet"
    private const val WAIT_MS = 7000L               // 위치를 기다리는 최대 시간
    private const val MAX_AGE_MS = 5 * 60 * 1000L   // 이보다 오래된 위치는 안 씀

    private fun prefs(ctx: Context) = ctx.getSharedPreferences(PREF, Context.MODE_PRIVATE)

    fun enabled(ctx: Context) = prefs(ctx).getBoolean("on", true)
    fun setEnabled(ctx: Context, on: Boolean) { prefs(ctx).edit().putBoolean("on", on).apply() }

    private fun granted(ctx: Context, p: String) = ctx.checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED
    fun foreground(ctx: Context) = granted(ctx, Manifest.permission.ACCESS_FINE_LOCATION) || granted(ctx, Manifest.permission.ACCESS_COARSE_LOCATION)
    /** 앱이 꺼져 있어도 위치를 볼 수 있는지 ('항상 허용') */
    fun canLocate(ctx: Context) = foreground(ctx) &&
        (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q || granted(ctx, Manifest.permission.ACCESS_BACKGROUND_LOCATION))

    /** 화면에 보여 줄 상태 JSON */
    fun status(ctx: Context): String = JSONObject()
        .put("on", enabled(ctx)).put("location", foreground(ctx)).put("bgLocation", canLocate(ctx)).toString()

    /** 위치를 읽은 기록 (위치정보 이용사실 확인자료용, 시각만) — 화면이 가져가면 지움 */
    @Synchronized private fun noteUsed(ctx: Context, at: Long) {
        val p = prefs(ctx)
        val v = (p.getString("used", "") ?: "").split(",").filter { it.isNotBlank() }.takeLast(49) + at.toString()
        p.edit().putString("used", v.joinToString(",")).apply()
    }
    @Synchronized fun takeUsed(ctx: Context): String {
        val p = prefs(ctx)
        val v = p.getString("used", "") ?: ""
        p.edit().remove("used").apply()
        return "[" + v.split(",").filter { it.isNotBlank() }.joinToString(",") + "]"
    }

    /* ---------- 목적지 좌표 (안드로이드 기본 Geocoder, 미리 찾아 저장) ---------- */

    private fun cacheKey(place: String) = "geo:" + place.trim()

    /** 알림 목록을 받을 때: 좌표가 없는 목적지는 미리 찾아 둠 (백그라운드 스레드) */
    fun prefetch(ctx: Context, places: Collection<String>) {
        val app = ctx.applicationContext
        val todo = places.map { it.trim() }.filter { it.isNotEmpty() && !prefs(app).contains(cacheKey(it)) }.distinct()
        if (todo.isEmpty() || !Geocoder.isPresent()) return
        Thread {
            for (p in todo.take(20)) {
                try {
                    @Suppress("DEPRECATION")
                    val r = Geocoder(app, Locale.KOREA).getFromLocationName(p, 1)
                    val a = r?.firstOrNull()
                    // 못 찾은 곳도 '' 로 기록해 매번 다시 찾지 않음
                    prefs(app).edit().putString(cacheKey(p), if (a != null) "${a.latitude},${a.longitude}" else "").apply()
                } catch (e: Exception) { /* 네트워크 없음 등 → 다음에 다시 */ }
            }
        }.start()
    }

    private fun point(ctx: Context, z: JSONObject): DoubleArray? {
        if (z.has("lat") && z.has("lng")) {
            val la = z.optDouble("lat"), ln = z.optDouble("lng")
            if (!la.isNaN() && !ln.isNaN() && (la != 0.0 || ln != 0.0)) return doubleArrayOf(la, ln)
        }
        val v = prefs(ctx).getString(cacheKey(z.optString("place")), "") ?: ""
        val parts = v.split(",")
        if (parts.size != 2) return null
        val la = parts[0].toDoubleOrNull() ?: return null
        val ln = parts[1].toDoubleOrNull() ?: return null
        return doubleArrayOf(la, ln)
    }

    /* ---------- 알림 직전 확인 ---------- */

    /**
     * 알림이 울리기 직전 AlarmReceiver 가 부름.
     * 도착 구역(zoneJson) 안이면 울리지 않음, 아니면 ring() — 어떤 오류가 나도 ring().
     */
    fun check(receiver: BroadcastReceiver, ctx: Context, id: Int, title: String, zoneJson: String?, ring: () -> Unit) {
        val app = ctx.applicationContext
        val z = try { if (zoneJson.isNullOrBlank()) null else JSONObject(zoneJson) } catch (e: Exception) { null }
        val now = System.currentTimeMillis()
        if (z == null || !enabled(app) || !canLocate(app) || now < z.optLong("from") || now > z.optLong("until")) { ring(); return }
        val pt = point(app, z)
        val r = z.optDouble("r", 0.0)
        if (pt == null || r <= 0) { ring(); return }
        val pending = receiver.goAsync()
        Thread {
            try {
                val loc = locate(app)
                noteUsed(app, now)
                if (inside(loc, pt, r)) quietNotice(app, id, title, z.optString("place")) else ring()
            } catch (e: Exception) {
                ring()
            } finally {
                pending.finish()
            }
        }.start()
    }

    private fun inside(loc: Location?, pt: DoubleArray, r: Double): Boolean {
        if (loc == null) return false
        val age = (SystemClock.elapsedRealtimeNanos() - loc.elapsedRealtimeNanos) / 1_000_000L
        if (age > MAX_AGE_MS) return false
        if (!loc.hasAccuracy() || loc.accuracy > r) return false   // 부정확하면 끄지 않음 (울리는 쪽이 안전)
        val d = FloatArray(1)
        Location.distanceBetween(loc.latitude, loc.longitude, pt[0], pt[1], d)
        return d[0] <= r
    }

    /** 현재 위치 (최대 WAIT_MS 기다림, 백그라운드 스레드에서 부를 것) */
    @Suppress("DEPRECATION", "MissingPermission")
    private fun locate(ctx: Context): Location? {
        val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as? LocationManager ?: return null
        var best: Location? = null
        fun take(l: Location?) {
            if (l == null) return
            val b = best
            if (b == null || l.elapsedRealtimeNanos - b.elapsedRealtimeNanos > 60_000_000_000L ||
                (Math.abs(l.elapsedRealtimeNanos - b.elapsedRealtimeNanos) <= 60_000_000_000L && l.accuracy < b.accuracy)) best = l
        }
        try { lm.getProviders(true).forEach { p -> try { take(lm.getLastKnownLocation(p)) } catch (e: SecurityException) {} } } catch (e: Exception) {}
        best?.let {
            val age = (SystemClock.elapsedRealtimeNanos() - it.elapsedRealtimeNanos) / 1_000_000L
            if (age < 2 * 60 * 1000L && it.hasAccuracy() && it.accuracy <= 100) return it
        }
        val providers = listOf(LocationManager.NETWORK_PROVIDER, LocationManager.GPS_PROVIDER)
            .filter { try { lm.isProviderEnabled(it) } catch (e: Exception) { false } }
        if (providers.isEmpty()) return best
        val latch = CountDownLatch(providers.size)
        val lock = Any()
        val signals = mutableListOf<CancellationSignal>()
        val listeners = mutableListOf<LocationListener>()
        for (p in providers) {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    val c = CancellationSignal(); signals.add(c)
                    lm.getCurrentLocation(p, c, { it.run() }) { l -> synchronized(lock) { take(l) }; latch.countDown() }
                } else {
                    val l = object : LocationListener {
                        override fun onLocationChanged(l: Location) { synchronized(lock) { take(l) }; latch.countDown() }
                        override fun onStatusChanged(p: String?, s: Int, e: android.os.Bundle?) {}
                        override fun onProviderEnabled(p: String) {}
                        override fun onProviderDisabled(p: String) { latch.countDown() }
                    }
                    listeners.add(l)
                    lm.requestSingleUpdate(p, l, Looper.getMainLooper())
                }
            } catch (e: Exception) { latch.countDown() }
        }
        val deadline = SystemClock.elapsedRealtime() + WAIT_MS
        // 정확한 위치가 오면 바로 끝, 아니면 둘 다 오거나 시간이 다 될 때까지
        while (SystemClock.elapsedRealtime() < deadline) {
            if (latch.await(250, TimeUnit.MILLISECONDS)) break
            synchronized(lock) { val b = best; if (b != null && b.hasAccuracy() && b.accuracy <= 100 &&
                (SystemClock.elapsedRealtimeNanos() - b.elapsedRealtimeNanos) < 60_000_000_000L) return b.also { cleanup(lm, signals, listeners) } }
        }
        cleanup(lm, signals, listeners)
        return synchronized(lock) { best }
    }

    private fun cleanup(lm: LocationManager, signals: List<CancellationSignal>, listeners: List<LocationListener>) {
        signals.forEach { try { it.cancel() } catch (e: Exception) {} }
        listeners.forEach { try { lm.removeUpdates(it) } catch (e: Exception) {} }
    }

    /** 소리 없는 안내: '○○에 도착해서 알림을 울리지 않았어요' */
    private fun quietNotice(ctx: Context, id: Int, title: String, place: String) {
        if (Build.VERSION.SDK_INT >= 26) {
            val ch = NotificationChannel(QUIET_CHANNEL, "도착 안내 (소리 없음)", NotificationManager.IMPORTANCE_LOW).apply {
                description = "목적지에 이미 도착해서 알림을 울리지 않은 경우 조용히 알려 드려요"
                setSound(null, null); enableVibration(false)
            }
            ctx.getSystemService(NotificationManager::class.java)?.createNotificationChannel(ch)
        }
        val open = Intent(ctx, MainActivity::class.java).apply { flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP }
        val tap = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val n = NotificationCompat.Builder(ctx, QUIET_CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_rp)
            .setContentTitle("📍 ${if (place.isBlank()) "목적지" else place}에 도착해 있어 알림을 울리지 않았어요")
            .setContentText(title)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setSilent(true)
            .setAutoCancel(true)
            .setContentIntent(tap)
            .build()
        try { NotificationManagerCompat.from(ctx).notify(id, n) } catch (e: SecurityException) { /* 알림 권한 없음 */ }
    }
}
