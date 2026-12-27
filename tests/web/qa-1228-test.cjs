// 12/28 정밀 점검 (실무 일정 한 주):
//  ① 앞 일정 [완료]를 안 누른 채 끝 단계 시각이 되면 '지금 할 일'이 '같은 장소에서 다음 일정 대기'·'다음 일정으로 이동 준비'인데
//     주소·티맵·카카오가 첫 출발지(숙소)로 나오던 것 → 주소·길안내 없음
//  ② 본사가 일정 수정 창을 열고 그대로 저장하면 끝 단계가 다음 일정을 못 보고 '일정 종료 및 복귀 이동'으로 바뀌던 것 → 그대로
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, '../fixtures/practice-week-1228.json'), 'utf8'));
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
// unchain: 앞 일정에서 이어서 출발하지 않고 숙소에서 따로 출발하게 넣을 일정 (본사가 따로 등록·매니저가 끼워 넣은 경우와 같음)
const loadWeek = (p, unchain = []) => p.evaluate(async ([FX, unchain]) => {
  const art = { '루나스': 'art_1', '에이펙스': 'art_2' };
  hqStore.saveSchedules(hqStore.getSchedules().filter(s => !(s.date >= '2026-12-28' && s.date <= '2026-12-28')));
  const list = FX.schedules.filter(x => x.date === '2026-12-28').sort((a, b) => (a.start).localeCompare(b.start));
  for (const it of list) {
    const [loc, addr] = FX.places[it.place];
    let departure;
    if (it.chain && !unchain.includes(it.k)) { const prev = list.filter(x => x.artist === it.artist && x.end <= it.start).sort((a, b) => b.end.localeCompare(a.end))[0]; const pp = FX.places[prev.place]; departure = { place: pp[0], address: pp[1], chained: true, fromScheduleId: 'fx_' + prev.k }; }
    else { const d = FX.places[FX.artists[it.artist].dorm]; departure = { place: d[0], address: d[1] }; }
    await hqStore.saveSchedule({ id: 'fx_' + it.k, title: it.title, artistId: art[it.artist], category: it.category, date: it.date, startTime: it.start, endTime: it.end, location: loc, locationAddress: addr, managerId: it.artist === '루나스' ? 'mgr_2' : 'mgr_3', managerName: '박진우 팀장', status: '확정', departure, shop: { needed: false }, notes: '' });
  }
}, [FX, unchain]);
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-28T07:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  await loadWeek(p, ['L1228b', 'L1228d']);
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2'); localStorage.setItem('bp_assigned_artists', JSON.stringify(['art_1'])); App.renderNav(); });
  const card = async (iso) => {
    await p.clock.setFixedTime(new Date(iso));
    await p.evaluate(() => { State.loadSchedules(); Home.selectedDate = new Date(); App.navigate('home'); Home.render(); }); await p.waitForTimeout(400);
    return p.evaluate(() => { const c = document.querySelector('#screen-home .now-card'); return c ? { t: c.innerText.replace(/\s+/g, ' '), nav: [...c.querySelectorAll('button')].some(x => /티맵|카카오/.test(x.innerText)) } : null; });
  };
  // 안무 연습(13:00 끝, [완료] 안 누름) → 13:06 '같은 장소에서 다음 일정 대기'
  const c1 = await card('2026-12-28T13:03:00+09:00');
  R.wait = !!c1 && /같은 장소에서 다음 일정 대기/.test(c1.t) && !c1.nav && !/독서당로/.test(c1.t);
  // 의상 피팅(18:00 끝) → 18:06 '다음 일정으로 이동 준비'
  const c2 = await card('2026-12-28T18:03:00+09:00');
  R.prep = !!c2 && /다음 일정으로 이동 준비/.test(c2.t) && !c2.nav && !/독서당로/.test(c2.t);
  // 마지막 촬영 끝(21:30) '일정 종료 및 복귀 이동'은 숙소 길안내 그대로
  const c3 = await card('2026-12-28T21:36:00+09:00');
  R.home = !!c3 && /복귀/.test(c3.t) && c3.nav && /독서당로/.test(c3.t);
  await ctx.close();
  // ② 본사: 안무 연습 수정 창 → 그대로 저장
  const hq = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const h = await hq.newPage(); h.on('pageerror', e => errs.push('hq: ' + e.message));
  await h.clock.install({ time: new Date('2026-12-28T09:30:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  await h.goto(BASE + '/admin-login.html'); await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4500);
  await loadWeek(h);
  const end = (id) => h.evaluate((id) => { const s = hqStore.getSchedules().find(x => x.id === id); return (s.timeline || []).slice(-1)[0]?.label || ''; }, id);
  R.before = /같은 장소에서 다음 일정 대기/.test(await end('fx_L1228a'));
  // 미리보기 동선이 저장에 쓰이는 길(교통 예측 성공)도 흉내
  await h.evaluate(() => { KakaoAPI.geocode = async () => ({ x: 127.03, y: 37.5 }); TmapAPI.getRouteTimeAt = async () => 18; });
  await h.evaluate(() => Admin.openScheduleFormModal(null, hqStore.getSchedules().find(s => s.id === 'fx_L1228a')));
  await h.waitForTimeout(2500);
  R.preview = await h.evaluate(() => /같은 장소에서 다음 일정 대기/.test(document.querySelector('.sr-side, #sched-route-side, [class*=route-side]')?.innerText || document.body.innerText));
  await h.locator('button:visible', { hasText: '저장하고 매니저에게 알림' }).last().click();
  for (let i = 0; i < 16; i++) { await h.waitForTimeout(500); const bt = h.locator('button:visible').filter({ hasText: /그래도 저장|^저장$|^네$|^확인$/ }).first(); if (await bt.count()) await bt.click(); if (!(await h.locator('button:visible', { hasText: /저장하고 매니저에게 알림|저장 중/ }).count())) break; }
  R.afterSave = /같은 장소에서 다음 일정 대기/.test(await end('fx_L1228a'));
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  if (!Object.values(R).every(Boolean)) console.log(JSON.stringify({ c1, c2, c3, end: await end('fx_L1228a') }));
  await b.close();
})();
