// 실무 예시 한 주(tests/fixtures/practice-week-1228.json)를 앱 코드로 동선 계산해서 KJM 예시 계정에 넣는 SQL 을 만든다.
//  사용: node serve.cjs (5503) 켜 둔 채 node tools/practice-week-sql.cjs → migrations/예시_실무일정_1228주.sql
//  동선은 '거리·시간대 추정' — 넣은 뒤 본사 웹 설정 → 동선 계산 기본값 → 저장 으로 실제 교통 예측으로 다시 계산
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { chromium, devices } = require('playwright');
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, '../tests/fixtures/practice-week-1228.json'), 'utf8'));
const BASE = process.argv[2] || 'http://127.0.0.1:5503';
const q = (v) => v == null ? 'null' : "'" + String(v).replace(/'/g, "''") + "'";
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-27T12:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const out = await p.evaluate(async (FX) => {
    const art = { '루나스': 'fx_lunas', '에이펙스': 'fx_apex' };
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => !(s.date >= '2026-12-28' && s.date <= '2027-01-03')));
    const list = FX.schedules.slice().sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
    const byK = {}, res = [];
    for (const it of list) {
      const [loc, addr] = FX.places[it.place];
      let departure;
      if (it.chain) {
        const prev = list.filter(x => x.artist === it.artist && x.date === it.date && x.end <= it.start).sort((a, b) => b.end.localeCompare(a.end))[0];
        const pp = FX.places[prev.place];
        departure = { place: pp[0], address: pp[1], chained: true, fromScheduleId: 'fx_' + prev.k };
      } else {
        const d = FX.places[FX.artists[it.artist].dorm];
        departure = { place: d[0], address: d[1] };
      }
      const shop = it.shop ? { needed: true, name: FX.shops[it.shop][0], address: FX.shops[it.shop][1], durationMin: 90 } : { needed: false };
      const s = { id: 'fx_' + it.k, title: it.title, artistId: art[it.artist], category: it.category, date: it.date, startTime: it.start, endTime: it.end,
        location: loc, locationAddress: addr, managerId: 'mgr_2', status: '확정', departure, shop, notes: it.notes || '' };
      await hqStore.saveSchedule(s);
    }
    // 끝 단계 문구는 뒤 일정이 들어가며 바뀌므로 다 넣은 뒤에 읽음
    for (const it of list) {
      const saved = hqStore.getSchedules().find(x => x.id === 'fx_' + it.k);
      res.push({ k: it.k, timeline: saved.timeline || [], shopLocation: saved.shopLocation || null, shop: saved.shop });
    }
    return res;
  }, FX);
  await b.close();
  // UUID: k → 고정값 (다시 만들어도 같은 id → 서버에 두 번 안 들어감)
  const uid = (k) => { const h = crypto.createHash('sha1').update('roadplanner-practice-1228-' + k).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
  const T = Object.fromEntries(out.map(o => [o.k, o]));
  const rows = FX.schedules.map(it => {
    const [loc, addr] = FX.places[it.place];
    const t = T[it.k];
    let dep;
    if (it.chain) {
      const prev = FX.schedules.filter(x => x.artist === it.artist && x.date === it.date && x.end <= it.start).sort((a, b) => b.end.localeCompare(a.end))[0];
      const pp = FX.places[prev.place];
      dep = { place: pp[0], address: pp[1], chained: true, fromScheduleId: uid(prev.k) };
    } else { const d = FX.places[FX.artists[it.artist].dorm]; dep = { place: d[0], address: d[1] }; }
    dep.venueAddress = addr; dep.sample = FX.tag;
    const shopInfo = it.shop ? { needed: true, name: FX.shops[it.shop][0], address: FX.shops[it.shop][1], durationMin: 90 } : { needed: false };
    const shopTime = (t.timeline.find(x => /^\[(헤어|메이크업|샵)/.test(x.label || '')) || {}).time || '';
    const shopLoc = it.shop ? `${FX.shops[it.shop][0]} (${shopTime})` : null;
    const tl = t.timeline.map(x => ({ time: x.time, label: x.label, desc: x.desc || '', ...(x.dest ? { dest: x.dest } : {}), ...(x.addr ? { addr: x.addr } : {}) }));
    return `  (${q(uid(it.k))}, ${q(it.artist)}, ${q(it.title)}, ${q(it.category)}, ${q(it.date)}, ${q(it.start)}, ${q(it.end)}, ${q(loc)}, ${q(shopLoc)}, ${q(it.notes || '')}, ${q(JSON.stringify(dep))}::jsonb, ${q(JSON.stringify(shopInfo))}::jsonb, ${q(JSON.stringify(t.timeline))}::jsonb)`;
  });
  const sql = `-- 로드플래너 KJM 예시 계정: 실무 일정 한 주 (2026-12-28 월 ~ 2027-01-03 일) · ${FX.schedules.length}건
-- 만든 곳: tools/practice-week-sql.cjs (자료: tests/fixtures/practice-week-1228.json)
-- 루나스 컴백 주(안무 연습·보컬 레슨·피팅·화보·인터뷰·쇼케이스·음중/인가 드라이·카메라 리허설·사전녹화·생방송·팬사인회)
-- 에이펙스 간사이 공연 준비 주(안무 연습·밴드 합주·의상 피팅·런스루·출국 전 회의 / 1/3 녹음·자컨)
--
-- 실행: Supabase SQL Editor 에 전체를 붙여 넣고 Run
--  · 회사(KJM)·아티스트(루나스·에이펙스)·대표 계정을 이름으로 찾아요. 못 찾으면 아무것도 넣지 않고 멈춰요.
--  · 담당 매니저: 그 아티스트 담당 배정(artist_managers) → 없으면 그 아티스트 최근 일정의 담당 → 없으면 대표
--  · 같은 아티스트의 기존 일정과 시간이 겹치면 그 건은 건너뛰어요 (12/29 송년회·12/30 출국·12/31 카운트다운 등).
--  · 다시 실행해도 같은 일정이 두 번 들어가지 않아요 (고정 id).
--  · 맨 아래 표에 넣은 일정이 나와요.
-- 넣은 뒤: 본사 웹 설정 → 동선 계산 기본값 → 저장 (지금 동선은 거리·시간대 추정 → 실제 교통 예측으로 다시 계산)
-- 되돌리기: delete from public.schedules where departure_info->>'sample' = '${FX.tag}';

do $$
declare
  v_company uuid; v_ceo uuid; v_lunas text; v_apex text; v_n int;
begin
  select count(*) into v_n from public.companies where name like 'KJM%';
  if v_n <> 1 then raise exception 'KJM 회사를 하나로 찾지 못했어요 (찾은 수: %)', v_n; end if;
  select id into v_company from public.companies where name like 'KJM%';
  select id into v_ceo from public.profiles where company_id = v_company and role = 'ceo' order by created_at limit 1;
  if v_ceo is null then raise exception 'KJM 대표 계정을 찾지 못했어요'; end if;
  select id into v_lunas from public.artists where company_id = v_company and name like '루나스%' order by created_at limit 1;
  select id into v_apex from public.artists where company_id = v_company and (name like '에이펙스%' or upper(name) like 'APEX%') order by created_at limit 1;
  if v_lunas is null or v_apex is null then raise exception '아티스트를 찾지 못했어요 (루나스: %, 에이펙스: %)', v_lunas, v_apex; end if;

  create temp table _rp_practice (id uuid, artist text, title text, category text, d date, st time, en time, location text, shop_location text, notes text, departure_info jsonb, shop_info jsonb, timeline_items jsonb) on commit drop;
  insert into _rp_practice values
${rows.join(',\n')};

  insert into public.schedules (id, title, category, artist_id, manager_id, date, start_time, end_time, location, shop_location, status, is_secret, secret_level, notes, timeline_items, status_logs, departure_info, shop_info, created_by)
  select r.id, r.title, r.category, a.aid,
    coalesce(
      (select am.manager_id from public.artist_managers am join public.profiles pr on pr.id = am.manager_id where am.artist_id = a.aid and pr.company_id = v_company limit 1),
      (select s.manager_id from public.schedules s where s.artist_id = a.aid and s.manager_id is not null order by s.date desc, s.start_time desc limit 1),
      v_ceo),
    r.d, r.st, r.en, r.location, r.shop_location, 'scheduled', false, 'public', r.notes, r.timeline_items, '[]'::jsonb, r.departure_info, r.shop_info, v_ceo
  from _rp_practice r
  join (values ('루나스', v_lunas), ('에이펙스', v_apex)) as a(nm, aid) on a.nm = r.artist
  where not exists (select 1 from public.schedules x where x.id = r.id)
    and not exists (select 1 from public.schedules x where x.artist_id = a.aid and x.date = r.d and x.status <> 'cancelled'
                    and x.start_time < r.en and x.end_time > r.st);
end $$;

select s.date, to_char(s.start_time, 'HH24:MI') as 시작, to_char(s.end_time, 'HH24:MI') as 끝, a.name as 아티스트, s.title as 일정, s.location as 장소, p.name as 담당
from public.schedules s join public.artists a on a.id = s.artist_id left join public.profiles p on p.id = s.manager_id
where s.departure_info->>'sample' = '${FX.tag}'
order by s.date, s.start_time;
`;
  const f = path.join(__dirname, '../migrations/예시_실무일정_1228주.sql');
  fs.writeFileSync(f, sql);
  console.log('wrote', f, FX.schedules.length, 'rows');
  for (const it of FX.schedules) { const t = T[it.k]; console.log(it.k, it.date, it.start, it.title, '|', t.timeline.map(x => x.time + ' ' + String(x.label).replace(/\].*/, ']')).join(' → ')); }
})();
