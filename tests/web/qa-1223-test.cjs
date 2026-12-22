// 12/23 정밀 점검: 소속 매니저 '내 일정' 빈 날 안내는 본사가 취소한 일정을 세지 않음
//  (취소된 것만 있는 날에 '내 담당 아티스트 일정이 1건 있어요 · 본사 전체 일정 보기'로 보내던 것)
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-16T08:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const st = window.hqStore;
    st.saveSchedules(st.getSchedules().filter(s => !['2027-03-16', '2027-03-17'].includes(s.date)));
    const base = { artistId: 'art_1', shop: { needed: false }, category: 'broadcast', managerId: 'mgr_1', startTime: '14:00', endTime: '16:00', location: 'KBS 여의도', locationAddress: '서울 영등포구 여의공원로 13', departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' } };
    await st.saveSchedule({ ...base, id: 'sch_q1', date: '2027-03-16', title: '라디오', status: '확정' });
    await st.saveSchedule({ ...base, id: 'sch_q2', date: '2027-03-17', title: '화보', status: '취소' });
    localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2');
    localStorage.setItem('bp_assigned_artists', JSON.stringify(['art_1'])); localStorage.setItem('rp_home_scope', 'mine');
    App.renderNav(); App.navigate('home');
  });
  await p.waitForTimeout(1000);
  const t = () => p.evaluate(() => (document.querySelector('.tl-empty')?.innerText || '').replace(/\s+/g, ' ').trim());
  const R = {};
  const live = await t(); R.live = /담당 아티스트 일정이 1건/.test(live) && /본사 전체 일정 보기/.test(live);
  await p.evaluate(() => { Home.selectedDate = new Date(2027, 2, 17); Home.render(); }); await p.waitForTimeout(600);
  const cxl = await t(); R.cancelOnly = !/건 있어요/.test(cxl) && !/본사 전체 일정 보기/.test(cxl) && /일정이 없어요/.test(cxl);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
