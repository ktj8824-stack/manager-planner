// 12/28 실사용 점검: 같은 건물에서 이어지는 일정(음악중심 드라이 → 카메라 리허설 → 사전녹화 → 생방송)
//  앞 메인 [완료]를 안 눌러도 앞 메인이 끝났고 다음 메인이 30분 안이면 '지금 할 일'은 다음 메인, 앞 메인은 '완료 안 함' 한 줄
//  (예전: 11:25 대기실 복도의 매니저에게 '음악중심 카메라 리허설 · 10:30 끝 · 55분 지남'이 남음)
const fs = require('fs'), path = require('path');
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, '../fixtures/practice-week-1228.json'), 'utf8'));
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 763 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-01-01T20:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  await p.evaluate(async (FX) => {
    const list = FX.schedules.filter(x => x.artist === '루나스' && x.date === '2027-01-02').sort((a, b) => a.start.localeCompare(b.start));
    for (const it of list) {
      const [loc, addr] = FX.places[it.place];
      let departure;
      if (it.chain) { const prev = list.filter(x => x.end <= it.start).sort((a, b) => b.end.localeCompare(a.end))[0]; const pp = FX.places[prev.place]; departure = { place: pp[0], address: pp[1], chained: true, fromScheduleId: 'fx_' + prev.k }; }
      else { const d = FX.places[FX.artists[it.artist].dorm]; departure = { place: d[0], address: d[1] }; }
      const shop = it.shop ? { needed: true, name: FX.shops[it.shop][0], address: FX.shops[it.shop][1], durationMin: 90 } : { needed: false };
      await hqStore.saveSchedule({ id: 'fx_' + it.k, title: it.title, artistId: 'art_1', category: it.category, date: it.date, startTime: it.start, endTime: it.end, location: loc, locationAddress: addr, managerId: 'mgr_2', status: '확정', departure, shop, notes: it.notes || '' });
    }
    // 새벽 단계(기상·출발·샵·현장 이동)는 누른 것으로
    const s = hqStore.getSchedules().find(x => x.id === 'fx_L0102a');
    s.timeline.forEach(t => { if (!/^\[메인|^\[현장 철수/.test(t.label)) { t.done = true; t.doneAt = '07:18'; } });
    await hqStore.updateSchedule('fx_L0102a', { timeline: s.timeline });
  }, FX);
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2'); localStorage.setItem('bp_manager_filter', 'mgr_2'); localStorage.setItem('bp_assigned_artists', JSON.stringify(['art_1'])); App.renderNav(); App.navigate('home'); });
  const at = async (hm) => { await p.clock.setSystemTime(new Date(`2027-01-02T${hm}:00+09:00`)); await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(400); };
  const card = () => p.evaluate(() => { const c = document.querySelector('.now-card'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
  const fold = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await at('08:40'); R.stillDry = /드라이 리허설/.test(await card());                       // 다음 메인까지 50분 — 앞 메인 그대로 (30분 규칙)
  await at('09:05'); const c1 = await card(), f1 = await fold();
  R.camera = /카메라 리허설/.test(c1) && !/지남/.test(c1) && /드라이 리허설 · 08:30 끝 · 완료 안 함/.test(f1);
  await at('11:25'); const c2 = await card(), f2 = await fold();
  R.prerec = /사전녹화/.test(c2) && !/카메라 리허설/.test(c2) && /카메라 리허설 · 10:30 끝 · 완료 안 함/.test(f2);
  await at('12:45'); R.longRec = /사전녹화/.test(await card()) && /12:30 끝 · 15분 지남/.test(await card());   // 다음 메인(15:15)이 멀면 늘어진 사녹 그대로
  await at('14:50'); R.live = /생방송/.test(await card());
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
