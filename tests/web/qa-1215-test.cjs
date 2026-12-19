// 12/15 정밀 점검: ① 이어서 출발한 마지막 일정의 '복귀' 길안내 = 처음 출발지(숙소), 앞 현장 아님 ② 그날 하나뿐인 일정이 취소되면 빈 화면 대신 '취소됐어요'
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-16T06:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const st = window.hqStore; const D = '2027-03-16';
    st.saveSchedules(st.getSchedules().filter(s => s.date !== D && s.date !== '2027-03-17' && s.date !== '2027-03-19'));
    const base = { date: D, artistId: 'art_1', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo' };
    await st.saveSchedule({ ...base, id: 'sch_c1', title: '라디오', category: 'broadcast', startTime: '09:00', endTime: '10:00', location: 'MBC 상암', locationAddress: '서울 마포구 성암로 267', departure: { place: '루나스 숙소', address: '서울 용산구 독서당로 111' } });
    await st.saveSchedule({ ...base, id: 'sch_c2', title: '화보', category: 'shooting', startTime: '12:00', endTime: '15:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 113', departure: { place: 'MBC 상암', address: '서울 마포구 성암로 267', chained: true, fromScheduleId: 'sch_c1' } });
    await st.saveSchedule({ ...base, id: 'sch_c3', title: '팬사인회', category: 'fansign', startTime: '18:00', endTime: '20:00', location: '코엑스', locationAddress: '서울 강남구 영동대로 513', departure: { place: '성수 스튜디오', address: '서울 성동구 성수이로 113', chained: true, fromScheduleId: 'sch_c2' } });
    const one = { artistId: 'art_1', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', category: 'event', startTime: '13:00', endTime: '15:00', location: '홍대', locationAddress: '서울 마포구 어울마당로 65', departure: { place: '루나스 숙소', address: '서울 용산구 독서당로 111' } };
    await st.saveSchedule({ ...one, id: 'sch_x1', title: '야외 버스킹', date: '2027-03-17' });
    await st.saveSchedule({ ...one, id: 'sch_x2', title: '쇼케이스', date: '2027-03-19' });
  });
  const R = {};
  // ① 20:30 — 마지막 일정 철수 카드: 숙소(독서당로)로 길안내
  await p.clock.setSystemTime(new Date('2027-03-16T20:30:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(800);
  R.wrap = await p.evaluate(() => { const t = (document.querySelector('.now-card')?.innerText || '').replace(/\s+/g, ' '); return { home: /독서당로/.test(t), notPrev: !/성수이로/.test(t), nav: /티맵|카카오/.test(t) }; });
  R.first = await p.evaluate(() => { const ev = State.calculateDailyEvents(2027, 2, 16).find(e => e.hqScheduleId === 'sch_c1' && /철수|복귀/.test(e.title || '')); return ev ? ev.departureAddress : 'none'; });
  // ② 3/17 하나뿐인 일정이 본사에서 취소됨 → '오늘 일정이 취소됐어요'
  await p.clock.setSystemTime(new Date('2027-03-17T07:00:00+09:00'));
  await p.evaluate(async () => { const s = hqStore.getSchedules().find(x => x.id === 'sch_x1'); await hqStore.saveSchedule({ ...s, status: '취소' }); const f = hqStore.getSchedules().find(x => x.id === 'sch_x2'); await hqStore.saveSchedule({ ...f, status: 'cancelled' }); Home.selectedDate = new Date(); Home.render(); });
  await p.waitForTimeout(700);
  R.today = await p.evaluate(() => (document.querySelector('.home-note.cancel')?.innerText || '').replace(/\s+/g, ' ').trim());
  await p.evaluate(() => { Home.selectedDate = new Date(2027, 2, 19); Home.render(); }); await p.waitForTimeout(500);
  R.future = await p.evaluate(() => (document.querySelector('.home-note.cancel')?.innerText || '').replace(/\s+/g, ' ').trim());
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
