// 12/29 정밀 점검 (실무 일정 한 주):
//  ① 오늘 마지막 복귀를 안 누른 채 1시간 넘게 지났고 남은 것이 내일 새벽 일정의 '오늘 밤' 단계뿐이면,
//     그 시각 3시간 전부터 '오늘 밤 · 02:35 기상' 카드 (21:00 복귀 카드가 '2시간 40분 지남'으로 자정까지 남던 것). 안 누른 복귀는 아래 한 줄로
//  ② 본사가 앞 일정 장소를 바꾸면(사옥 회의실 → 여의도 KBS) 그 현장에서 이어서 출발하는 다음 일정의 출발지도 새 장소로 다시 계산
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, '../fixtures/practice-week-1228.json'), 'utf8'));
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
const loadDays = (p, days) => p.evaluate(async ([FX, days]) => {
  const art = { '루나스': 'art_1', '에이펙스': 'art_2' };
  hqStore.saveSchedules(hqStore.getSchedules().filter(s => !days.includes(s.date)));
  const list = FX.schedules.filter(x => days.includes(x.date) && x.artist === '루나스').sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  for (const it of list) {
    const [loc, addr] = FX.places[it.place];
    let departure;
    if (it.chain) { const prev = list.filter(x => x.date === it.date && x.end <= it.start).sort((a, b) => b.end.localeCompare(a.end))[0]; const pp = FX.places[prev.place]; departure = { place: pp[0], address: pp[1], chained: true, fromScheduleId: 'fx_' + prev.k }; }
    else { const d = FX.places[FX.artists[it.artist].dorm]; departure = { place: d[0], address: d[1] }; }
    const shop = it.shop ? { needed: true, name: FX.shops[it.shop][0], address: FX.shops[it.shop][1], durationMin: 90 } : { needed: false };
    await hqStore.saveSchedule({ id: 'fx_' + it.k, title: it.title, artistId: art[it.artist], category: it.category, date: it.date, startTime: it.start, endTime: it.end, location: loc, locationAddress: addr, managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', departure, shop, notes: '' });
  }
}, [FX, days]);
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-01-02T20:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  await loadDays(p, ['2027-01-02', '2027-01-03']);
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2'); localStorage.setItem('bp_assigned_artists', JSON.stringify(['art_1'])); App.renderNav(); });
  const view = async (iso) => {
    await p.clock.setFixedTime(new Date(iso));
    await p.evaluate(() => { State.loadSchedules(); Home.selectedDate = Home._todayOrOvernight(); App.navigate('home'); Home.render(); }); await p.waitForTimeout(350);
    return p.evaluate(() => ({ card: (document.querySelector('#screen-home .now-card')?.innerText || '').replace(/\s+/g, ' '), fold: (document.querySelector('#screen-home .prep-fold')?.innerText || '').replace(/\s+/g, ' ') }));
  };
  // 팬사인회 21:00 끝 복귀 [출발]·[도착] 안 누름. 내일 1/3 인기가요 드라이 리허설 기상(오늘 밤)
  const wake = await p.evaluate(() => (hqStore.getSchedules().find(s => s.id === 'fx_L0103a').timeline || [])[0]?.time);
  const [wh, wm] = String(wake).split(':').map(Number);
  const wakeMin = wh * 60 + wm;   // 다음날 새벽 (예: 02:35)
  const at = (mins) => { const d = new Date('2027-01-03T00:00:00+09:00'); d.setMinutes(d.getMinutes() + mins); return d.toISOString(); };
  const v1 = await view('2027-01-02T21:30:00+09:00');
  R.early = /복귀/.test(v1.card) && !/오늘 밤/.test(v1.card);                 // 끝난 지 30분 — 복귀 카드 그대로
  const v2 = await view(at(wakeMin - 170));                                     // 기상 2시간 50분 전 (전날 밤)
  R.night = /오늘 밤/.test(v2.card) && /기상/.test(v2.card) && /인기가요 드라이 리허설/.test(v2.card) && !/현장 철수/.test(v2.card);
  R.fold = /영상통화 팬사인회/.test(v2.fold) && /완료 안 함/.test(v2.fold);
  const v3 = await view(at(wakeMin - 200));                                     // 3시간 넘게 남음 → 복귀 카드
  R.before3h = /복귀/.test(v3.card) && !/오늘 밤/.test(v3.card);
  await ctx.close();
  // ② 본사: 인터뷰(12/29 13:30, 사옥 회의실) 장소를 여의도 KBS로 → 이어서 출발하는 안무 점검(15:30 사옥 연습실)
  const hq = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const h = await hq.newPage(); h.on('console', m => { if (/^DUR/.test(m.text())) console.log(m.text()); }); h.on('pageerror', e => errs.push('hq: ' + e.message));
  const dialogs = []; h.on('dialog', d => { dialogs.push(d.message()); d.accept().catch(() => { }); });
  await h.clock.install({ time: new Date('2026-12-29T08:30:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  await h.goto(BASE + '/admin-login.html'); await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4500);
  await loadDays(h, ['2026-12-29']);
  const dep = () => h.evaluate(() => { const s = hqStore.getSchedules().find(x => x.id === 'fx_L1229c'); return { place: s.departure?.place, chained: !!s.departure?.chained, tl: (s.timeline || []).map(t => t.label).join(' | ') }; });
  R.before = (await dep()).place === 'KJM 사옥 회의실';
  await h.evaluate(() => Admin.openScheduleFormModal(null, hqStore.getSchedules().find(s => s.id === 'fx_L1229b')));
  await h.waitForTimeout(1200);
  await h.evaluate(() => { const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }; set('form-location', 'KBS 신관 공개홀'); set('form-location-address', '서울 영등포구 여의공원로 13'); });
  await h.waitForTimeout(800);
  await h.locator('button:visible', { hasText: '저장하고 매니저에게 알림' }).last().click();
  for (let i = 0; i < 20; i++) { await h.waitForTimeout(500); const bt = h.locator('button:visible').filter({ hasText: /그래도 저장|^저장$|^네$|^확인$/ }).first(); if (await bt.count()) await bt.click(); }
  await h.waitForTimeout(500);
  const after = await dep();
  R.after = after.place === 'KBS 신관 공개홀' && after.chained && /\[현장 이동\] KBS 신관 공개홀 출발/.test(after.tl);
  // 변경 기록(매니저 앱 '본사 변경' 띠·본사 상세)에 장소가 바뀌어 출발지가 바뀐 것
  R.log = await h.evaluate(() => JSON.stringify(hqStore.getSchedules().find(x => x.id === 'fx_L1229c').statusLogs || []).includes('장소 KJM 사옥 회의실→KBS 신관 공개홀'));
  // ③ 소요 시간이 10분 단위가 아니면(생방송 15:15~16:30 = 75분) 브라우저가 '가장 가까운 값 70·80'이라며 저장을 막던 것
  await h.evaluate(() => { document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active')); const s = { ...hqStore.getSchedules().find(x => x.id === 'fx_L1229b'), endTime: '14:45' }; delete s.durationMin; Admin.openScheduleFormModal(null, s); });
  await h.waitForTimeout(1000);
  R.dur75 = await h.evaluate(() => { const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }; const d = document.getElementById('form-event-duration'); const f = document.getElementById('form-schedule'); const ok = d.value === '75' && d.checkValidity() && f.checkValidity(); if (!ok) console.log('DUR', d.value, [...f.elements].filter(e => !e.checkValidity()).map(e => e.id + ':' + e.validationMessage).join(',')); return ok; });
  const ok = Object.values(R).every(Boolean) && !errs.length;
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  if (!ok) { console.log('FAIL', JSON.stringify({ v1, v2, v3, after, dialogs })); process.exit(1); }
  await b.close();
})();
