// 01/02 정밀 점검: 매니저(개인 매니저)가 앱에서 일정 끝 시각을 늘리면(녹음 18:00→20:30), 그 현장에서 이어서 출발하는 다음 일정 동선도 다시 계산
//  (전엔 다음 라디오가 '19:55 녹음실 출발' 그대로 → 녹음 중인데 '현장 이동 25분 지남')
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-01-05T09:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    localStorage.setItem('bp_account', 'indie');
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => s.date !== '2027-01-05'));
    const one = { artistId: 'art_1', category: 'music_show', date: '2027-01-05', status: '확정', shop: { needed: false } };
    await hqStore.saveSchedule({ ...one, id: 'rec', title: '솔로 앨범 녹음', startTime: '14:00', endTime: '18:00', location: '프라임 녹음실', locationAddress: '서울 마포구 와우산로 94', departure: { place: '반포 숙소', address: '서울 서초구 신반포로 270' } });
    await hqStore.saveSchedule({ ...one, id: 'radio', title: '심야 라디오 게스트', startTime: '21:00', endTime: '23:00', location: 'KBS 신관', locationAddress: '서울 영등포구 여의공원로 13', departure: { place: '프라임 녹음실', address: '서울 마포구 와우산로 94', chained: true, fromScheduleId: 'rec' } });
    Home.selectedDate = new Date(2027, 0, 5); Home.render();
  });
  const dep = () => p.evaluate(() => (hqStore.getSchedules().find(s => s.id === 'radio').timeline || []).find(t => /^\[현장 이동/.test(t.label))?.time);
  R.before = await dep();
  await p.evaluate(() => Home.openScheduleRegisterModal('rec')); await p.waitForTimeout(600);
  await p.fill('#m-sch-end', '20:30'); await p.dispatchEvent('#m-sch-end', 'change');
  await p.locator('#m-sch-submit').tap(); await p.waitForTimeout(2500);
  const msg = await p.evaluate(() => (document.querySelector('#ask-back .ask')?.innerText || '').replace(/\s+/g, ' '));
  R.after = await dep();
  R.moved = R.before !== R.after && R.after >= '20:30';
  R.note = /21:00 심야 라디오 게스트: 출발 .* → 20:30/.test(msg);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
