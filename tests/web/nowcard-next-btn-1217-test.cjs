// 12/17 정밀 점검: '지금 할 일' 이동 단계 — 출발 전엔 [출발]만 파랗게, 출발 누른 뒤엔 [도착]만 파랗게
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul' }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-17T09:30:00+09:00') });
  await p.addInitScript(() => sessionStorage.setItem('rp_splash_shown', '1'));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.tap('text=1초 둘러보기'); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const list = hqStore.getSchedules();
    list.push({ id: 'nb1', title: '인기가요 사전녹화', date: '2026-12-17', startTime: '11:00', endTime: '13:00', location: 'SBS프리즘타워', artistId: 'art_1', artistName: '루나스', managerId: 'mgr_ceo', managerName: '공진문 대표',
      timeline: [{ time: '09:20', label: '[기상·준비] 기상 및 외출 준비', done: true }, { time: '10:20', label: '[현장 이동] 압구정 출발 및 이동', done: false }, { time: '11:00', label: '[메인 일정] 인기가요 사전녹화', done: false }, { time: '13:00', label: '[현장 철수] 일정 종료 및 복귀 이동', done: false }] });
    hqStore.saveSchedules(list); App.navigate('home');
  });
  await p.waitForTimeout(800);
  const look = () => p.evaluate(() => { const bs = [...document.querySelectorAll('#screen-home .now-card .nc-acts button')]; return bs.map(x => x.innerText.trim() + (x.classList.contains('pri') ? '*' : '')).join(','); });
  const R = {};
  R.before = await look();
  await p.tap('#screen-home .now-card .nc-acts button:has-text("출발")'); await p.waitForTimeout(800);
  R.moving = await look();
  console.log(JSON.stringify(R), 'errs', errs.slice(0, 3));
  await b.close();
})();
