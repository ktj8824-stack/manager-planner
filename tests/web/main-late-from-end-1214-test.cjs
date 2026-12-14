// 12/14 점검 남은 것: 끝난 메인 일정의 'N분 지남'은 끝 시각부터 (16:00 끝난 리허설이 16:05에 '3시간 5분 지남' → '16:00 끝 · 5분 지남')
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-11T21:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const st = window.hqStore; const D = '2027-03-12';
    st.saveSchedules(st.getSchedules().filter(s => s.date !== D));
    await st.saveSchedule({ id: 'm1', date: D, artistId: 'art_1', category: 'event', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', title: '콘서트 리허설', startTime: '13:00', endTime: '16:00', location: 'KBS 신관 공개홀', locationAddress: '서울 영등포구 여의공원로 13', departure: { place: '숙소', address: '서울 용산구 독서당로 46' } });
    const s = st.getSchedules().find(x => x.id === 'm1');
    await st.updateSchedule('m1', { timeline: s.timeline.map(t => /^\[메인/.test(t.label) ? t : { ...t, done: true }) });
  });
  const card = () => p.evaluate(() => (document.querySelector('.now-card')?.innerText || '').replace(/\s+/g, ' ').trim());
  await p.clock.setSystemTime(new Date('2027-03-12T14:00:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(800);
  const during = await card();
  await p.clock.setSystemTime(new Date('2027-03-12T16:05:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(800);
  const after = await card();
  console.log(JSON.stringify({ during: /진행 중/.test(during), after: /16:00 끝 · 5분 지남/.test(after), notFromStart: !/3시간 5분/.test(after) }), 'errs', JSON.stringify(errs));
  await b.close();
})();
