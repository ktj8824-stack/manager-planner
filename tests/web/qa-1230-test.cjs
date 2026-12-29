// 12/30 정밀 점검: 본사 일정 상세 '헤메 샵'
//  ① 서버 글자 '샵이름 (09:25)'이 아침 교통 재계산 뒤(샵 도착 09:51)에도 예전 시각으로 남던 것 → 지금 동선 시각
//  ② 시각 없이 저장된 '샵이름 ()' → 이름만(동선 시각이 있으면 같이)
//  ③ 서버로 보낼 때 '샵이름 ()' 대신 동선의 [헤어·메이크업] 시각 · 없으면 이름만
const { chromium } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const h = await (await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage();
  h.on('pageerror', e => errs.push(e.message));
  await h.clock.install({ time: new Date('2026-12-30T10:00:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  await h.goto(BASE + '/admin-login.html'); await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4000);
  await h.evaluate(() => {
    const base = { artistId: 'art_1', artistName: '루나스 (LUNAS)', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', category: 'event', date: '2026-12-30', startTime: '12:00', endTime: '14:00', location: 'YES24 라이브홀', locationAddress: '서울 광진구 구천면로 20', departure: { place: '루나스 숙소 (한남더힐)', address: '서울 용산구 독서당로 111' } };
    const tl = [{ time: '08:21', label: '[기상·준비] 기상 및 외출 준비' }, { time: '09:21', label: '[픽업 출발] 루나스 숙소 (한남더힐) 픽업 및 출발' }, { time: '09:51', label: '[헤어·메이크업] 루체 헤어&메이크업 청담 도착 및 스타일링' }, { time: '11:21', label: '[현장 이동] 현장(YES24 라이브홀)으로 출발' }, { time: '12:00', label: '[메인 일정] 쇼케이스 무대 리허설' }, { time: '14:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }];
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => s.date !== '2026-12-30').concat([
      { ...base, id: 'q1', title: '쇼케이스 무대 리허설', timeline: tl, shopLocation: '루체 헤어&메이크업 청담 (09:25)', shop: { needed: true, name: '루체 헤어&메이크업 청담', address: '서울 강남구 압구정로 343', durationMin: 90 } },
      { ...base, id: 'q2', title: '라디오', startTime: '16:00', endTime: '17:00', timeline: tl.filter(t => !/헤어/.test(t.label)), shopLocation: '정샘물뷰티 ()', shop: {} },
      { ...base, id: 'q3', title: '샵 없음', startTime: '18:00', endTime: '19:00', timeline: [], shopLocation: '', shop: { needed: false } },
    ]));
  });
  const shopText = async (id) => {
    await h.evaluate((id) => Admin.openScheduleDetailModal(id), id); await h.waitForTimeout(500);
    const t = await h.evaluate(() => (document.getElementById('modal-schedule-detail').innerText.replace(/\s+/g, ' ').match(/헤메 샵: (.*?) 출발 장소/) || [])[1] || '');
    await h.evaluate(() => document.getElementById('modal-schedule-detail').classList.remove('active'));
    return t;
  };
  R.retimed = await shopText('q1');
  R.empty = await shopText('q2');
  R.none = await shopText('q3');
  R.payload = await h.evaluate(() => {
    const s = hqStore.getSchedules().find(x => x.id === 'q1'), s2 = hqStore.getSchedules().find(x => x.id === 'q2');
    return [hqStore._schedulePayload(s).shop_location, hqStore._schedulePayload({ ...s2, shop: { needed: true, name: '정샘물뷰티' } }).shop_location, hqStore._schedulePayload({ ...s, shop: { ...s.shop, time: '11:30' } }).shop_location];
  });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
