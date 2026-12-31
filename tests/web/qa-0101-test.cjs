// 01-01 정밀 점검: 교통 예측이 안 될 때 쓰는 '거리·시간대 기준 추정'이 장거리 전 구간을 도심 속도·도심 정체 배수로 계산해
//  서울(한남) → 부산 벡스코 금요일 낮이 891분(14시간 51분)으로 나오던 것 → 앞 40km만 도심, 나머지는 고속도로(시속 95km)
//  시내 이동(한남 → 역삼)은 예전과 같은 값
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const G = [['독서당로', 127.0070, 37.5370], ['테헤란로 152', 127.0364, 37.5000], ['APEC로', 129.1310, 35.1690], ['둔산로 100', 127.3845, 36.3504], ['성암로', 126.8916, 37.5810]];
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-01-01T20:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1000);
  const out = await p.evaluate(async (G) => {
    window.KakaoAPI = window.KakaoAPI || {};
    KakaoAPI.searchPlace = async (t) => { for (const [k, x, y] of G) if (String(t).includes(k)) return [{ x, y }]; return []; };
    KakaoAPI.geocode = async () => null;
    if (window.TmapAPI) TmapAPI.searchPlace = async () => [];
    const est = (o, d, date, t) => hqStore._estimateTravelDuration(o, d, 45, date, t).then(r => r.minutes);
    const r = {
      busan: await est('서울 용산구 독서당로 111', '부산 해운대구 APEC로 55', '2027-01-08', '13:50'),   // 금요일 낮
      daejeon: await est('서울 용산구 독서당로 111', '대전 서구 둔산로 100', '2027-01-05', '09:50'),
      city: await est('서울 용산구 독서당로 111', '서울 강남구 테헤란로 152', '2027-01-05', '09:50'),
      mbc: await est('서울 강남구 테헤란로 152', '서울 마포구 성암로 267', '2027-01-08', '18:50'),
    };
    // 동선: 부산 14:00 리허설 → 휴게소가 들어가고 출발이 전날로 넘어가지 않음
    await hqStore.saveSchedule({ id: 'q0101', title: '부산 리허설', artistId: 'art_1', category: 'event', date: '2027-01-08', startTime: '14:00', endTime: '16:00', location: '벡스코', locationAddress: '부산 해운대구 APEC로 55', managerId: 'mgr_2', status: '확정', departure: { place: '루나스 숙소', address: '서울 용산구 독서당로 111' }, shop: { needed: false } });
    r.tl = (hqStore.getSchedules().find(s => s.id === 'q0101').timeline || []).map(t => t.time + ' ' + t.label + ' ' + (t.desc || '')).join(' | ');
    return r;
  }, G);
  R.busan = out.busan >= 240 && out.busan <= 420;          // 4~7시간 (예전 891)
  R.daejeon = out.daejeon >= 100 && out.daejeon <= 200;
  R.city = out.city === 28;                                 // 시내는 예전 값 그대로 ((16km/55·60=18)×1.6+5)
  R.mbc = out.mbc === 70;                                   // 강남 ↔ 상암 금요일 퇴근 ((27)×2.4+5) 그대로
  const dep = (out.tl.match(/(\d\d:\d\d) \[현장 이동\]/) || [])[1] || '';
  R.depSameDay = dep >= '06:00' && dep <= '09:30';
  R.rest = /휴게소/.test(out.tl);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  if (!Object.values(R).every(Boolean)) console.log(JSON.stringify(out));
  await b.close();
})();
