// 12/14 실사용 점검: 사전녹화 끝나고 '완료'를 누르면, 안 누른 새벽 기상·출발 단계로 '지금 할 일'이 되돌아가지 않고 다음 일정(생방송)으로 감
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
    const base = { date: D, artistId: 'art_1', category: 'music_show', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', location: 'KBS 신관 공개홀', locationAddress: '서울 영등포구 여의공원로 13' };
    await st.saveSchedule({ ...base, id: 'n1', title: '뮤직뱅크 사전녹화', startTime: '07:00', endTime: '09:00', departure: { place: '숙소', address: '서울 용산구 독서당로 46' } });
    await st.saveSchedule({ ...base, id: 'n2', title: '뮤직뱅크 생방송', startTime: '17:00', endTime: '19:00', departure: { place: 'KBS 신관 공개홀', address: '서울 영등포구 여의공원로 13', chained: true, fromScheduleId: 'n1' } });
  });
  await p.clock.setSystemTime(new Date('2027-03-12T09:10:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(800);
  const card = () => p.evaluate(() => (document.querySelector('.now-card')?.innerText || '').replace(/\s+/g, ' ').trim());
  const before = await card();
  await p.evaluate(() => { const b = [...document.querySelectorAll('.now-card button')].find(x => x.textContent.trim() === '완료'); b && b.click(); });
  await p.waitForTimeout(1200);
  const after = await card();
  const listHasDep = await p.evaluate(() => /숙소 출발 및 이동/.test(document.getElementById('screen-home')?.innerText || ''));
  console.log(JSON.stringify({ before: /사전녹화/.test(before), after: /17:00 뮤직뱅크 생방송/.test(after), notBack: !/숙소 출발|기상|지남/.test(after), listHasDep }), 'errs', JSON.stringify(errs));
  await b.close();
})();
