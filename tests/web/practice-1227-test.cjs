// 12/27 실무 일정 한 주(tests/fixtures/practice-week-1228.json)로 점검:
//  같은 날 일정을 차례로 넣으면 앞 일정 끝 단계가 '숙소/사옥 복귀'로 남던 것 → 다음 일정 기준으로 다시 맞춤 (지우면 되돌림)
//  연습·팬사인회 끝 문구 · '출국 전 공연 회의'(사옥)는 출국 배웅이 아님 · 드라이 리허설 끝 '지금 할 일'에 길안내 없음
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, '../fixtures/practice-week-1228.json'), 'utf8'));
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 763 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-27T20:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const wraps = await p.evaluate(async (FX) => {
    const art = { '루나스': 'art_1', '에이펙스': 'art_2' };
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => !(s.date >= '2026-12-28' && s.date <= '2027-01-03')));
    const list = FX.schedules.slice().sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
    for (const it of list) {
      const [loc, addr] = FX.places[it.place];
      let departure;
      if (it.chain) { const prev = list.filter(x => x.artist === it.artist && x.date === it.date && x.end <= it.start).sort((a, b) => b.end.localeCompare(a.end))[0]; const pp = FX.places[prev.place]; departure = { place: pp[0], address: pp[1], chained: true, fromScheduleId: 'fx_' + prev.k }; }
      else { const d = FX.places[FX.artists[it.artist].dorm]; departure = { place: d[0], address: d[1] }; }
      const shop = it.shop ? { needed: true, name: FX.shops[it.shop][0], address: FX.shops[it.shop][1], durationMin: 90 } : { needed: false };
      await hqStore.saveSchedule({ id: 'fx_' + it.k, title: it.title, artistId: art[it.artist], category: it.category, date: it.date, startTime: it.start, endTime: it.end, location: loc, locationAddress: addr, managerId: it.artist === '루나스' ? 'mgr_2' : 'mgr_3', status: '확정', departure, shop, notes: it.notes || '' });
    }
    const w = (k) => { const s = hqStore.getSchedules().find(x => x.id === 'fx_' + k); const t = (s.timeline || []).slice(-1)[0] || {}; return t.label + ' / ' + t.desc; };
    const out = { dry: w('L0102a'), live: w('L0102d'), fan: w('L0102e'), practice: w('L1231a'), meet: w('A1229b'), runthrough: w('A1229a') };
    // 카메라 리허설을 지우면 드라이 리허설 끝은 다음(사전녹화) 기준으로, 이후 일정을 모두 취소하면 '복귀'로
    await hqStore.deleteSchedule('fx_L0102b');
    out.afterDelete = w('L0102a');
    for (const k of ['L0102c', 'L0102d', 'L0102e']) await hqStore.updateSchedule('fx_' + k, { status: '취소' });
    out.afterCancel = w('L0102a');
    return out;
  }, FX);
  R.dry = /같은 장소에서 다음 일정 대기 \/ 다음: 09:30 음악중심 카메라 리허설/.test(wraps.dry);
  R.live = /다음 일정으로 이동 준비 \/ 다음: 19:00 영상통화 팬사인회/.test(wraps.live);
  R.fan = /팬 선물·편지 수거/.test(wraps.fan);
  R.practice = /연습복·개인 짐/.test(wraps.practice);
  R.meet = !/출국 배웅/.test(wraps.meet) && /일정 종료/.test(wraps.meet);
  R.runthrough = /같은 장소에서 다음 일정 대기 \/ 다음: 15:00 출국 전 공연 회의/.test(wraps.runthrough);
  R.afterDelete = /같은 장소에서 다음 일정 대기 \/ 다음: 11:30 음악중심 사전녹화/.test(wraps.afterDelete);
  R.afterCancel = /일정 종료 및 복귀 이동 \/ 협찬 의상 수거/.test(wraps.afterCancel);
  // 12/28 루나스: 안무 연습 끝(13:05) '지금 할 일' — 같은 장소 대기라 길안내·[출발] 없음
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2'); localStorage.setItem('bp_assigned_artists', JSON.stringify(['art_1'])); App.renderNav(); });
  await p.clock.setSystemTime(new Date('2026-12-28T13:05:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(); App.navigate('home'); Home.render(); }); await p.waitForTimeout(500);
  // 메인 일정 [완료]를 누른 뒤의 '지금 할 일'
  const done = p.locator('.now-card button', { hasText: /^완료$/ }).first(); if (await done.count()) { await done.tap(); await p.waitForTimeout(500); }
  const card = await p.evaluate(() => { const c = document.querySelector('.now-card'); return c ? { t: c.innerText.replace(/\s+/g, ' '), nav: [...c.querySelectorAll('button')].some(x => /티맵|카카오|출발/.test(x.innerText)) } : null; });
  R.nowWait = !!card && (/같은 장소|보컬 레슨/.test(card.t)) && !card.nav;
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  if (!Object.values(R).every(Boolean)) console.log(JSON.stringify({ wraps, card }, null, 1));
  await b.close();
})();
