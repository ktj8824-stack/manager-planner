// 12/20 정밀 점검: ① 본사가 오늘 일정을 '취소'로 바꾸면 오늘 현황 숫자·상황판·지연 목록에서 빠짐 ② '해외 투어' 분류라도 제목·장소에 '국내선'이면 50분 전 공항 도착
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-12T14:30:00+09:00') });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(base + '/admin-login.html'); await p.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '공진문'); });
  await p.goto(base + '/admin.html'); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    const st = hqStore; st.saveSchedules(st.getSchedules().filter(s => s.date !== '2027-03-12'));
    const tl = [{ time: '12:57', label: '[기상·준비] 출발 준비', done: false }, { time: '13:57', label: '[현장 이동] 숙소 출발 및 이동', done: false }, { time: '15:00', label: '[메인 일정] 라디오', done: false }, { time: '16:00', label: '[현장 철수] 일정 종료 및 복귀 이동', done: false }];
    await st.saveSchedule({ id: 'sch_cx1', date: '2027-03-12', artistId: 'ALL', artistName: '전체', category: 'broadcast', status: '취소', shop: { needed: false }, title: '취소된 라디오', startTime: '15:00', endTime: '16:00', location: 'MBC', locationAddress: '서울 마포구 성암로 267', timeline: tl });
  });
  await p.reload(); await p.waitForTimeout(1500);
  const R = {};
  R.total0 = await p.evaluate(() => /오늘 전체\s*0/.test(document.body.innerText));
  R.noLate = await p.evaluate(() => !(Admin._lateList() || []).some(r => r.s && r.s.id === 'sch_cx1'));
  await p.click('#btn-view-timeline'); await p.waitForTimeout(800);
  R.boardClean = await p.evaluate(() => !/취소된 라디오/.test(document.getElementById('schedule-viewport')?.innerText || ''));
  R.flight = await p.evaluate(() => {
    const dom = { category: 'overseas', title: '제주 팬미팅 이동 (김해 국내선)', location: '김해공항 국내선', locationAddress: '부산 강서구 공항진입로 108' };
    const intl = { category: 'overseas', title: '도쿄 출국', location: '인천국제공항 제1여객터미널', locationAddress: '인천 중구 공항로 272' };
    return [arriveBufferFor(dom), arriveBufferFor({ ...dom, flight: true }), arriveBufferFor(intl)].join(',');
  });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
