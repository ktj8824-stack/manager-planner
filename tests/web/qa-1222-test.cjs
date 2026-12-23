// 12/22 정밀 점검: 샵을 거쳐 '이어서 출발'하는 일정도 앞 일정이 끝나기 전에는 출발하지 않음 (샵 미경유와 같은 규칙)
//  예전: 라디오(10~11시) → 화보 13시(이어서 + 청담 샵) 면 라디오 중인 10:01 출발·10:57 샵 도착, 경고 없음
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-10T07:30:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  const R = await p.evaluate(async () => {
    const st = window.hqStore; const D = '2027-03-10';
    st.saveSchedules(st.getSchedules().filter(s => s.date !== D));
    const base = { date: D, artistId: 'art_1', status: '확정', managerId: 'mgr_ceo' };
    await st.saveSchedule({ ...base, id: 'c1', title: '라디오', category: 'variety', startTime: '10:00', endTime: '11:00', shop: { needed: false }, location: 'MBC 상암', locationAddress: '서울 마포구 성암로 267', departure: { place: '압구정 숙소', address: '서울 강남구 압구정로79길 19' } });
    const two = { ...base, id: 'c2', title: '화보', category: 'shooting', startTime: '13:00', endTime: '16:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 113', shop: { needed: true, name: '청담 샵', address: '서울 강남구 압구정로 461', durationMin: 90 }, departure: { place: 'MBC 상암', address: '서울 마포구 성암로 267', chained: true, fromScheduleId: 'c1' } };
    const hm = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
    const pick = tl => ({ dep: tl.find(s => /^\[픽업 출발\]/.test(s.label))?.time, shop: tl.find(s => /^\[헤어/.test(s.label))?.time, go: tl.find(s => /^\[현장 이동\]/.test(s.label)) });
    const a = pick(await st.generateSmartTimelineAsync({ ...two }));   // 교통 계산 실패 → 기본값
    const s = pick(st.generateAutoTimeline({ ...two }));
    // 앞 일정 없는(이어서 아님) 샵 경유는 예전 그대로 역산
    const solo = pick(st.generateAutoTimeline({ ...two, departure: { place: '압구정 숙소', address: '서울 강남구 압구정로79길 19' } }));
    return {
      asyncDep: a.dep, asyncAfterPrev: hm(a.dep) >= 660, asyncShopAfter: hm(a.shop) > hm(a.dep), asyncLate: /앞 일정 끝\(11:00\) 바로 출발.*늦음/.test(a.go?.desc || ''),
      syncDep: s.dep, syncLate: /앞 일정 끝\(11:00\) 바로 출발.*늦음/.test(s.go?.desc || ''),
      soloBefore: hm(solo.dep) < 660, soloNoNote: !/앞 일정/.test(solo.go?.desc || ''),
    };
  });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
