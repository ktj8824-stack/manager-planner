// 12/21 실사용 점검: 자정 넘김 촬영(17:00~01:00)이 늘어져 새벽 3시에 숙소 도착 → 하루 끝 화면이
//   '오늘 일정이 모두 끝났어요 · 내일 12/31' 로 나오던 것 (이미 12/31 새벽) → '12/30(수) 일정이 … · 오늘 12/31(목)'
//   밤 11시 45분에 끝난 같은 날은 예전처럼 '오늘 … · 내일'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-12T12:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const st = window.hqStore; st.saveSchedules(st.getSchedules().filter(s => !['2027-03-12', '2027-03-13'].includes(s.date)));
    const H = { place: '숙소', address: '서울 용산구 독서당로 46' };
    await st.saveSchedule({ id: 'n1', date: '2027-03-12', artistId: 'art_1', category: 'shooting', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', title: '드라마 야간 촬영', startTime: '17:00', endTime: '01:00', location: '파주 스튜디오', locationAddress: '경기 파주시 파주읍 연풍리 100', departure: H });
    await st.saveSchedule({ id: 'n2', date: '2027-03-13', artistId: 'art_1', category: 'award', status: '확정', shop: { needed: true, name: '청담 샵', address: '서울 강남구 청담동 92-3', durationMin: 150 }, managerId: 'mgr_ceo', title: 'KBS 연기대상', startTime: '18:30', endTime: '23:40', location: 'KBS홀', locationAddress: '서울 영등포구 여의공원로 13', departure: H });
    await st.saveSchedule({ id: 'n3', date: '2027-03-14', artistId: 'art_1', category: 'shooting', status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', title: '신년 화보 촬영', startTime: '13:00', endTime: '18:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 113', departure: H });
    const l = st.getSchedules(); l.find(x => x.id === 'n2').timeline.forEach(t => { t.done = true; t.doneAtIso = new Date('2027-03-13T23:45:00+09:00').toISOString(); }); l.find(x => x.id === 'n1').timeline.forEach(t => { t.done = true; t.doneAtIso = new Date('2027-03-13T03:15:00+09:00').toISOString(); }); st.saveSchedules(l);
  });
  const note = async (t, ymd) => { await p.clock.setSystemTime(new Date(t)); await p.evaluate((ymd) => { const [y, m, d] = ymd.split('-').map(Number); Home.selectedDate = new Date(y, m - 1, d); Home.render(); }, ymd); await p.waitForTimeout(600); return p.evaluate(() => (document.querySelector('.home-note.ok')?.innerText || '').replace(/\s+/g, ' ').trim()); };
  const a = await note('2027-03-13T03:15:00+09:00', '2027-03-12');
  const c = await note('2027-03-13T23:50:00+09:00', '2027-03-13');
  const R = {
    afterMidnight: /^3\/12\(금\) 일정이 모두 끝났어요/.test(a) && /오늘 3\/13\(토\) · 기상/.test(a) && !/내일/.test(a),
    sameDay: /^오늘 일정이 모두 끝났어요/.test(c) && /내일 3\/14\(일\) · 기상/.test(c),
  };
  if (process.env.DBG) console.log(a, "||", c);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
