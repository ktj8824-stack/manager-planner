// 12/27 대표 결정 "추천대로" (12/27 정밀 점검 실무자 의견 5개)
//  ① 기상이 자정 넘어(01:23)인 새벽 일정 → 오늘 일정 없는 밤 22:30부터 '오늘 밤 · 기상' 카드, 3시간 전 전엔 안 뜸, [완료]도 눌림
//  ② 등록 창 안내 '국제선 2시간 30분 · 국내선 50분 전'  ③ 이어서 안내 조사 '(11:00 끝)에서'
//  ④ 끊긴 채 저장하면 '이동 시간은 대충 계산했어요'  ⑤ 본사가 이동 중 일정 시작을 당기면 확인 창에 '도착 예상 · N분 늦음'
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-27T21:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const body = () => p.evaluate(() => document.getElementById('screen-home').innerText.replace(/\s+/g, ' '));
  const card = () => p.evaluate(() => (document.querySelector('#screen-home .now-card, #screen-home .nc')?.innerText || '').replace(/\s+/g, ' '));
  await p.evaluate(() => {
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => !/^2026-12-2[789]/.test(s.date)).concat([{
      id: 'n1', title: '방콕 출국', artistId: 'art_1', category: 'overseas', flight: true, date: '2026-12-28', startTime: '06:30', endTime: '07:30',
      location: '인천공항 T1', locationAddress: '인천 중구 공항로 272', managerId: 'mgr_ceo', managerName: '대표', status: '확정', shop: { needed: false },
      departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' },
      timeline: [{ time: '01:23', label: '[기상·준비] 기상 및 외출 준비' }, { time: '02:23', label: '[현장 이동] 압구정 숙소 출발 및 이동', desc: '이동 약 67분 + 버퍼 10분 배정' },
        { time: '06:30', label: '[메인 일정] 방콕 출국', desc: '150분 전(04:00) 공항 도착' }, { time: '07:30', label: '[현장 철수] 출국 배웅 후 복귀' }],
    }]));
    State.loadSchedules(); Home.selectedDate = new Date(2026, 11, 27); Home.render();
  });
  await p.waitForTimeout(300);
  const t21 = await body();
  R.before3h = [/오늘은 일정이 없어요/.test(t21), !/지금 할 일[^]*오늘 밤 · /.test(t21)];
  await p.clock.setFixedTime(new Date('2026-12-27T22:30:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(2026, 11, 27); Home.render(); }); await p.waitForTimeout(300);
  const t22 = await body();
  R.night = [/오늘 밤 · /.test(t22), /기상/.test(t22), /내일 06:30 방콕 출국 · 출발까지 3시간 53분/.test(t22), !/일정이 없어요/.test(t22)];
  await p.evaluate(() => Home.setHQRouteStatus('n1', 0, '완료')); await p.waitForTimeout(300);
  R.press = await p.evaluate(() => !!hqStore.getSchedules().find(s => s.id === 'n1').timeline[0].done);
  // ② 등록 창 안내 문구 · ③ 이어서 안내 조사
  await p.evaluate(() => {
    hqStore.saveSchedules(hqStore.getSchedules().concat([{ id: 'g1', artistId: 'art_1', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', shop: { needed: false }, departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' }, date: '2026-12-29', title: '성수 화보', category: 'shooting', startTime: '09:00', endTime: '11:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 113' }]));
    Home.openScheduleRegisterModal();
  });
  await p.waitForTimeout(400);
  R.hint = await p.evaluate(() => /국제선 2시간 30분 · 국내선 50분 전 공항 도착/.test(document.getElementById('app-modal')?.innerText || ''));
  await p.selectOption('#m-sch-mgr', 'mgr_2');
  await p.fill('#m-sch-date', '2026-12-29'); await p.dispatchEvent('#m-sch-date', 'change');
  await p.fill('#m-sch-start', '16:00'); await p.dispatchEvent('#m-sch-start', 'change'); await p.waitForTimeout(150);
  await p.evaluate(() => Home._chainFill()); await p.waitForTimeout(150);
  R.josa = await p.evaluate(() => /'성수 화보'\(11:00 끝\)에서 5시간 떨어져 있어요/.test(document.getElementById('m-sch-chain-hint')?.innerText || ''));
  await p.evaluate(() => App.closeModal()); await p.waitForTimeout(200);
  // ④ 끊긴 채 저장 → 대충 계산 안내
  await ctx.setOffline(true);
  await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(400);
  await p.fill('#m-sch-title', '지하 주차장 등록');
  await p.selectOption('#m-sch-mgr', 'mgr_2');
  await p.fill('#m-sch-date', '2026-12-30'); await p.dispatchEvent('#m-sch-date', 'change');
  await p.fill('#m-sch-start', '15:00'); await p.dispatchEvent('#m-sch-start', 'change');
  await p.evaluate(() => { const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } };
    set('m-sch-loc', '코엑스'); set('m-sch-dep', '압구정 숙소'); });
  await p.evaluate(() => document.getElementById('m-sch-submit').click());
  let off = '';
  for (let i = 0; i < 60 && !/기기에 저장했어요/.test(off); i++) { await p.waitForTimeout(300); off = await p.evaluate(() => (document.querySelector('#ask-back')?.innerText || '').replace(/\s+/g, ' ')); }
  R.offline = [/기기에 저장했어요/.test(off), /이동 시간은 대충 계산했어요/.test(off)];
  await ctx.setOffline(false);
  await ctx.close();
  // ⑤ 본사: 매니저가 16:12 출발(이동 약 100분)한 18:00 일정을 17:30으로 당김 → 도착 예상 17:52 · 32분 늦음
  const hq = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const h = await hq.newPage(); h.on('pageerror', e => errs.push('hq: ' + e.message));
  await h.clock.install({ time: new Date('2026-12-27T16:30:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  await h.goto(BASE + '/admin-login.html'); await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4500);
  const mvTl = [{ time: '15:40', label: '[기상·준비] 출발 준비', done: true }, { time: '16:10', label: '[현장 이동] 압구정 숙소 출발 및 이동', desc: '이동 약 100분 + 버퍼 10분 배정 (예상 소요 약 110분 · 그날 교통 예측)', moving: true, movingAtIso: '2026-12-27T16:12:00+09:00' }, { time: '18:00', label: '[메인 일정] KBS 라디오', desc: '장소: KBS / 10분 전(17:50) 현장 도착 완료 후 정시 시작' }, { time: '20:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }];
  await h.evaluate(async (mvTl) => {
    await hqStore.saveSchedule({ id: 'qa_mv', title: 'KBS 라디오', artistId: 'art_1', category: 'broadcast', date: '2026-12-27', startTime: '18:00', endTime: '20:00', location: 'KBS', locationAddress: '서울 영등포구 여의공원로 13', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' }, shop: { needed: false }, timeline: mvTl });
    hqStore.saveSchedules(hqStore.getSchedules().map(s => s.id !== 'qa_mv' ? s : { ...s, timeline: mvTl }));
    Admin.openScheduleFormModal(null, hqStore.getSchedules().find(s => s.id === 'qa_mv'));
  }, mvTl);
  await h.waitForTimeout(800);
  await h.evaluate(() => { const e = document.getElementById('form-start-time'); e.value = '17:30'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await h.waitForTimeout(200);
  await h.locator('#modal-schedule-form button:visible', { hasText: /저장/ }).last().click();
  let mAsk = '';
  for (let i = 0; i < 20 && !/전화/.test(mAsk); i++) { await h.waitForTimeout(250); mAsk = await h.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || ''); }
  R.eta = [/이미 현장 이동 중이에요/.test(mAsk), /도착 예상 약 17:52 · 32분 늦음 \(새 도착 목표 17:20\)/.test(mAsk)];
  await h.evaluate(() => document.querySelector('#ask-back .ask-x')?.click()); await h.waitForTimeout(400);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
