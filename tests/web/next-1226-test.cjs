// 12/26 '다음' 묶음: 본사가 고른 행사장 상세 주소·좌표가 서버에 가고 다른 기기에서 다시 받아짐 · 화면 높이 720 이하면 떠 있는 [+] 대신 위 '+ 일정'
//  등록 창에 쓰다가 [취소] → 한 번 묻기 · 본사 분석 '전원' 일정만 있을 때 활동 아티스트 · 이미 출발한 일정 담당 바꾸면 저장 전 확인
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  // ── 앱 ──
  const ctx = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 763 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-26T18:30:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  // ① 행사장 상세 주소 → departure_info, 다시 받으면 locationAddress·좌표
  R.venue = await p.evaluate(() => {
    const s = { id: 'v1', title: '라디오', date: '2026-12-27', startTime: '15:00', endTime: '17:00', location: 'KBS', locationAddress: '서울 영등포구 여의공원로 13', lat: 37.5247, lng: 126.9171, departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' } };
    const di = hqStore._schedulePayload(s).departure_info;
    const same = hqStore._schedulePayload({ ...s, locationAddress: 'KBS', lat: undefined, lng: undefined }).departure_info;
    const key = 'qa_next_1226';
    localStorage.setItem(key, '[]');
    hqStore._mergeRemoteSchedules(key, [{ id: '11111111-1111-4111-8111-111111111111', title: '라디오', date: '2026-12-27', start_time: '15:00:00', end_time: '17:00:00', location: 'KBS', status: 'scheduled', departure_info: di }]);
    const got = JSON.parse(localStorage.getItem(key) || '[]')[0] || {};
    return { sent: [di.venueAddress, di.venueLat, di.venueLng, di.place], sameName: 'venueAddress' in same, back: [got.locationAddress, got.lat, got.lng, got.departure?.place] };
  });
  // ② 높이 763: 떠 있는 [+] / 700: 위 '+ 일정'
  const fab = () => p.evaluate(() => [getComputedStyle(document.querySelector('.home-fab')).display !== 'none', getComputedStyle(document.querySelector('.hf-new')).display !== 'none']);
  R.fab763 = await fab();
  await p.setViewportSize({ width: 390, height: 700 }); await p.waitForTimeout(200);
  R.fab700 = await fab();
  // ③ 등록 창: 안 쓰고 [취소] → 바로 닫힘 / 쓰고 [취소] → 묻기 → '계속 쓰기'면 남음 → '지우고 닫기'면 닫힘
  const open = () => p.evaluate(() => document.getElementById('app-modal')?.classList.contains('open'));
  const cancelBtn = () => p.locator('#app-modal button', { hasText: /^취소$/ }).first();
  await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(400);
  await cancelBtn().tap(); await p.waitForTimeout(300);
  R.cancelEmpty = [!!(await open()), await p.evaluate(() => !!document.getElementById('ask-back'))];
  await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(400);
  await p.tap('#m-sch-title'); await p.keyboard.type('연말 시상식');
  await cancelBtn().tap(); await p.waitForTimeout(300);
  const ask = await p.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || '');
  R.askText = /쓰던 내용이 있어요/.test(ask);
  await p.evaluate(() => document.querySelector('#ask-back .ask-x')?.click()); await p.waitForTimeout(200);
  R.keep = [await open(), await p.inputValue('#m-sch-title')];
  await cancelBtn().tap(); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#ask-back .ask-ok')?.click()); await p.waitForTimeout(300);
  R.closed = !!(await open());
  await ctx.close();
  // ── 본사 ──
  const hq = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const h = await hq.newPage(); h.on('pageerror', e => errs.push('hq: ' + e.message));
  await h.clock.install({ time: new Date('2026-12-26T16:30:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  await h.goto(BASE + '/admin-login.html'); await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4500);
  // ④ 이번 달 '전원' 일정만 → 활동 아티스트 = 전체 팀 수, '전원 일정 1건'
  R.an = await h.evaluate(async () => {
    const all = hqStore.getSchedules().filter(s => !/^2026-12/.test(s.date));
    hqStore.saveSchedules(all.concat([{ id: 'qa_all', title: '연말 단체 사진', artistId: 'ALL', category: 'shooting', date: '2026-12-28', startTime: '10:00', endTime: '12:00', location: '성수', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정' }]));
    const btn = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === '분석' && x.offsetParent); btn && btn.click();
    await new Promise(r => setTimeout(r, 800));
    const k = [...document.querySelectorAll('.an2-kpi')].find(x => /활동 아티스트/.test(x.innerText));
    return k ? [k.querySelector('b').innerText, k.querySelector('small').innerText, hqStore.getArtists().length + '팀'] : 'none';
  });
  // ⑤ 이미 출발한 오늘 일정의 담당 바꾸기 → 저장 전 확인, 취소하면 그대로
  await h.evaluate(async () => {
    await hqStore.saveSchedule({ id: 'qa_mv', title: 'KBS 라디오', artistId: 'art_1', category: 'broadcast', date: '2026-12-26', startTime: '18:00', endTime: '20:00', location: 'KBS', locationAddress: '서울 영등포구 여의공원로 13', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' }, shop: { needed: false },
      timeline: [{ time: '15:40', label: '[기상·준비] 출발 준비', done: true }, { time: '16:10', label: '[현장 이동] 압구정 숙소 출발 및 이동', moving: true, movingAtIso: '2026-12-26T16:12:00+09:00' }, { time: '18:00', label: '[메인 일정] KBS 라디오' }, { time: '20:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }] });
    // 매니저가 [출발]을 누른 상태로 (저장하면 동선을 다시 계산하므로 저장 뒤에 표시)
    hqStore.saveSchedules(hqStore.getSchedules().map(s => s.id !== 'qa_mv' ? s : { ...s, timeline: s.timeline.map(t => /^\[기상/.test(t.label) ? { ...t, done: true } : /^\[현장 이동/.test(t.label) ? { ...t, moving: true, movingAtIso: '2026-12-26T16:12:00+09:00' } : t) }));
    Admin.openScheduleFormModal(null, hqStore.getSchedules().find(s => s.id === 'qa_mv'));
  });
  await h.waitForTimeout(800);
  const other = await h.evaluate(() => [...document.getElementById('form-manager').options].map(o => o.value).find(v => v && v !== 'mgr_2'));
  await h.selectOption('#form-manager', other);
  await h.locator('#modal-schedule-form button:visible', { hasText: /저장/ }).last().click();
  let mAsk = '';
  for (let i = 0; i < 20 && !mAsk; i++) { await h.waitForTimeout(250); mAsk = await h.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || ''); }
  R.mgrAsk = [/박진우 팀장님이 16:12에 이미 출발했어요/.test(mAsk), /담당 박진우 팀장 →/.test(mAsk)];
  await h.evaluate(() => document.querySelector('#ask-back .ask-x')?.click()); await h.waitForTimeout(500);
  R.mgrKept = await h.evaluate(() => hqStore.getSchedules().find(s => s.id === 'qa_mv')?.managerId);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
