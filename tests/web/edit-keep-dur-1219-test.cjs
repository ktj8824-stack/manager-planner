// 12/19 정밀 점검: 앱에서 일정 '수정'으로 시작만 당기면 종료가 '시작+2시간'으로 덮이지 않고 원래 길이(3시간)를 그대로 유지. 새 일정은 예전처럼 +2시간
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-10T19:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    await hqStore.saveSchedule({ id: 'kd1', date: '2027-03-12', artistId: 'art_1', category: 'shooting', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', title: '화보 촬영', startTime: '10:00', endTime: '13:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 1' });
    await hqStore.saveSchedule({ id: 'kd2', date: '2027-03-13', artistId: 'art_1', category: 'shooting', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', title: '밤샘 촬영', startTime: '22:00', endTime: '01:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 1' });
  });
  const endAfter = async (id, start) => {
    await p.evaluate((i) => Home.openScheduleRegisterModal(i), id); await p.waitForTimeout(500);
    await p.fill('#m-sch-start', start); await p.dispatchEvent('#m-sch-start', 'change');
    const v = await p.inputValue('#m-sch-end'); await p.evaluate(() => App.closeModal()); await p.waitForTimeout(400); return v;
  };
  const R = {};
  R.edit = await endAfter('kd1', '09:00');         // 3시간 → 12:00
  R.overnight = await endAfter('kd2', '21:30');    // 3시간 → 00:30
  await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(500);
  await p.fill('#m-sch-start', '14:00'); await p.dispatchEvent('#m-sch-start', 'change');
  R.fresh = await p.inputValue('#m-sch-end');      // 새 일정 → 16:00
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
