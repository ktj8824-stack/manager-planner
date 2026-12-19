// 12/19 대표 결정: 자정 넘김 촬영(22:00~01:00) 중 앱을 열면 '오늘'에 전날 촬영이 '진행 중'으로 보임 + [오늘 보기]. 끝+2시간 뒤엔 진짜 오늘
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-12T15:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const st = window.hqStore; st.saveSchedules(st.getSchedules().filter(s => !['2027-03-12', '2027-03-13'].includes(s.date)));
    await st.saveSchedule({ id: 'ov1', date: '2027-03-12', artistId: 'art_1', category: 'shooting', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', title: '밤샘 뮤비 촬영', startTime: '22:00', endTime: '01:00', location: '킨텍스', locationAddress: '경기 고양시 일산서구 킨텍스로 217-60', departure: { place: '숙소', address: '서울 용산구 독서당로 46' } });
  });
  const open = async (t) => { await p.clock.setSystemTime(new Date(t)); await p.evaluate(() => App.navigate('home')); await p.waitForTimeout(800); return (document => '')() || p.evaluate(() => (document.getElementById('screen-home')?.innerText || '').replace(/\s+/g, ' ')); };
  const a = await open('2027-03-13T00:30:00+09:00');
  const R = { note: /밤샘 뮤비 촬영\(~01:00\)이 아직 진행 중이라 3\/12 일정/.test(a), inProg: /진행 중/.test(a) && /01:00 끝/.test(a), noLate: !/지남/.test((await p.evaluate(() => document.querySelector('.now-card')?.innerText || ''))) };
  await p.locator('button:has-text("오늘 보기")').first().click(); await p.waitForTimeout(600);
  R.todayBtn = await p.evaluate(() => Home.selectedDate.getDate() === 13);
  const c = await open('2027-03-13T03:30:00+09:00');
  R.later = !/진행 중이라/.test(c) && await p.evaluate(() => Home.selectedDate.getDate() === 13);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
