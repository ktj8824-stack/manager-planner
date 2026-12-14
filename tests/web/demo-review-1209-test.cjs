// 12-09 예시 일정 점검: 같은 장소면 이동 없음 · 그날 앞 일정 있으면 기상 없음 · 오후 '출발 준비' · 끝 단계 문구
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-03-10T08:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  const R = await p.evaluate(async () => {
    const st = window.hqStore;
    const base = { date: '2027-03-12', shop: { needed: false }, status: 'scheduled' };
    const reh = { ...base, id: 'r1', artistId: 'A1', title: '부산 리허설', category: 'event', startTime: '13:00', endTime: '16:30', location: '벡스코 오디토리움 (부산 해운대구 APEC로 55)', departure: { place: '숙소', address: '서울 용산구 독서당로 111' } };
    const con = { ...base, id: 'r2', artistId: 'A1', title: '부산 콘서트', category: 'event', startTime: '18:00', endTime: '20:30', location: '벡스코 오디토리움 (부산 해운대구 APEC로 55)', departure: { place: '벡스코 오디토리움', address: '부산 해운대구 APEC로 55', chained: true } };
    const fly = { ...base, id: 'f1', artistId: 'A2', title: '제주행 국내선 탑승 (김포→제주)', category: 'overseas', startTime: '08:30', endTime: '09:40', location: '김포공항 국내선 (서울 강서구 하늘길 76)', departure: { place: '자택', address: '서울 송파구 올림픽로 300' } };
    const jeju = { ...base, id: 'f2', artistId: 'A2', title: '매거진 화보 (제주)', category: 'shooting', startTime: '11:30', endTime: '17:00', location: '제주국제컨벤션센터 (제주특별자치도 서귀포시 중문관광로 224)', departure: { place: '제주국제공항', address: '제주특별자치도 제주시 공항로 2' } };
    const meet = { ...base, id: 'm1', artistId: null, title: '전체 매니저 회의', category: 'meeting', startTime: '10:00', endTime: '11:30', location: 'KJM 사옥 3층 대회의실 (서울 강남구 테헤란로 152)', departure: { place: 'KJM 사옥', address: '서울 강남구 테헤란로 152' } };
    const pm = { ...base, id: 'p1', artistId: 'A3', title: '콘서트 리허설', category: 'event', startTime: '14:00', endTime: '20:00', location: '롤링홀 (서울 마포구 어울마당로 35)', departure: { place: '사옥', address: '서울 강남구 테헤란로 152' } };
    const all = [reh, con, fly, jeju, meet, pm];
    st.getSchedules = () => all; st.getSchedulesSync = () => all;
    const lab = tl => tl.map(x => x.label.replace(/\].*/, ']') + (x.label.includes('출발 준비') ? '출발준비' : '')).join(' ');
    const out = {};
    for (const s of all) out[s.id] = st.generateAutoTimeline(s);
    return {
      con: lab(out.r2), conWrap: out.r2.at(-1).label, rehWrap: out.r1.at(-1).label, flyWrap2: out.f1.at(-1).label,
      jeju: lab(out.f2), flyWrap: out.f1.at(-1).label,
      meet: lab(out.m1), meetWrap: out.m1.at(-1).label,
      pm: lab(out.p1), fanWrap: st.generateAutoTimeline({ ...pm, id: 'x9', title: 'LUNAS 크리스마스 팬미팅', category: 'fansign' }).at(-1).label,
    };
  });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
