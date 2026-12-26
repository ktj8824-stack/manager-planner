// 12/26 대표 결정 "추천대로": 국내선 탑승 다음 일정은 출발지를 비우고 현지 출발지 안내 · 4시간 넘게 떨어진 앞 일정은 버튼으로 물어봄
//  잠잘 시간 경고(5시간 미만) · 로그인 '비밀번호를 잊었어요'(앱·본사) · 본사 거점 주소를 고치면 앞으로 일정도 바꿀지 묻기
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 763 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-26T19:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  // ① 로그인 화면 '비밀번호를 잊었어요'
  await p.getByText('회사에서 계정을 받았어요').tap(); await p.waitForTimeout(300);
  await p.getByText('비밀번호를 잊었어요').tap(); await p.waitForTimeout(300);
  const fp = await p.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || '');
  R.forgot = [/본사 담당자에게/.test(fp), /support@roadplanner\.kr/.test(fp)];
  await p.evaluate(() => document.querySelector('#ask-back .ask-x')?.click());
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const base = { artistId: 'art_1', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', shop: { needed: false }, departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' } };
  await p.evaluate((base) => {
    const st = hqStore;
    st.saveSchedules(st.getSchedules().filter(s => !/^2026-12-2[78]/.test(s.date)).concat([
      { ...base, id: 'f1', date: '2026-12-27', title: '제주행 국내선 탑승', category: 'overseas', startTime: '07:00', endTime: '08:00', location: '김포공항 국내선', locationAddress: '서울 강서구 하늘길 111', flight: true },
      { ...base, id: 'g1', date: '2026-12-28', title: '성수 화보', category: 'shooting', startTime: '09:00', endTime: '11:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 113' },
    ]));
  }, base);
  const form = async (date, start) => {
    await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(400);
    await p.selectOption('#m-sch-mgr', 'mgr_2');
    await p.fill('#m-sch-date', date); await p.dispatchEvent('#m-sch-date', 'change');
    await p.fill('#m-sch-start', start); await p.dispatchEvent('#m-sch-start', 'change'); await p.waitForTimeout(150);
    await p.evaluate(() => Home._chainFill()); await p.waitForTimeout(150);
    return p.evaluate(() => ({ dep: document.getElementById('m-sch-dep').value, hint: (document.getElementById('m-sch-chain-hint')?.innerText || '').replace(/\s+/g, ' '), btn: !!document.querySelector('#m-sch-chain-hint button') }));
  };
  // ② 국내선 탑승 다음 13:00 제주 일정 → 출발지 비움 + 안내
  const f = await form('2026-12-27', '13:00');
  R.flight = [f.dep, /국내선 탑승이라 이어서 출발하지 않아요/.test(f.hint)];
  await p.evaluate(() => App.closeModal()); await p.waitForTimeout(200);
  // ③ 앞 일정(11:00 끝)과 5시간 → 자동으로 안 채우고 버튼, 누르면 이어서 / 2시간 → 바로 이어서
  const g = await form('2026-12-28', '16:00');
  R.long = [g.dep !== '성수 스튜디오', /5시간 떨어져 있어요/.test(g.hint), g.btn];
  await p.locator('#m-sch-chain-hint button').tap(); await p.waitForTimeout(200);
  R.longApply = await p.evaluate(() => [document.getElementById('m-sch-dep').value, /이어서 출발해요/.test(document.getElementById('m-sch-chain-hint').innerText)]);
  await p.evaluate(() => App.closeModal()); await p.waitForTimeout(200);
  const s2 = await form('2026-12-28', '13:00');
  R.short = [s2.dep, /이어서 출발해요/.test(s2.hint)];
  await p.evaluate(() => App.closeModal()); await p.waitForTimeout(200);
  // ④ 잠잘 시간: 앞 일정 23:00 끝 → 다음날 기상 02:30 (3시간 30분) / 넉넉하면 없음
  R.sleep = await p.evaluate(() => {
    const P = { id: 'p', managerId: 'm', title: '연말 시상식', date: '2026-12-30', startTime: '19:00', endTime: '23:00', timeline: [{ time: '16:00', label: '[기상·준비] 출발 준비' }] };
    const S = { id: 's', managerId: 'm', title: '아침 생방송', date: '2026-12-31', startTime: '06:00', endTime: '08:00', timeline: [{ time: '02:30', label: '[기상·준비] 기상 및 외출 준비' }, { time: '03:30', label: '[현장 이동] 출발' }] };
    const late = { ...S, startTime: '11:00', timeline: [{ time: '07:30', label: '[기상·준비] 기상' }] };
    const other = { ...P, managerId: 'x' };
    return [sleepGapNote(S, [P, S]), sleepGapNote(P, [P, S]), sleepGapNote(late, [P, late]), sleepGapNote(S, [other, S]), sleepGapNote({ ...S, departure: { chained: true } }, [P, S])];
  });
  R.sleepOk = [/잠잘 시간이 짧아요 · 앞 일정 '연말 시상식' 12\/30 23:00 끝 → 기상 12\/31 02:30 \(3시간 30분\)/.test(R.sleep[0]), /다음 일정 '아침 생방송' 기상 12\/31 02:30 \(3시간 30분\)/.test(R.sleep[1]), R.sleep[2] === '', R.sleep[3] === '', R.sleep[4] === ''];
  delete R.sleep;
  await ctx.close();
  // ── 본사 ──
  const hq = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const h = await hq.newPage(); h.on('pageerror', e => errs.push('hq: ' + e.message));
  await h.clock.install({ time: new Date('2026-12-26T19:00:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  // ⑤ 본사 로그인 '비밀번호를 잊었어요'
  await h.goto(BASE + '/admin-login.html'); await h.waitForTimeout(600);
  await h.click('#forgot-pw-btn'); await h.waitForTimeout(200);
  R.hqForgot = await h.evaluate(() => { const e = document.getElementById('forgot-pw-hint'); return !e.hidden && /\[매니저\]/.test(e.innerText) && /support@roadplanner\.kr/.test(e.innerText); });
  await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4500);
  // ⑥ 본사 등록 창: 국내선 다음 · 긴 대기
  R.hqChain = await h.evaluate(async (base) => {
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => !/^2026-12-2[78]/.test(s.date)).concat([
      { ...base, id: 'f1', date: '2026-12-27', title: '제주행 국내선 탑승', category: 'overseas', startTime: '07:00', endTime: '08:00', location: '김포공항 국내선', locationAddress: '서울 강서구 하늘길 111', flight: true },
      { ...base, id: 'g1', date: '2026-12-28', title: '성수 화보', category: 'shooting', startTime: '09:00', endTime: '11:00', location: '성수 스튜디오', locationAddress: '서울 성동구 성수이로 113' }]));
    Admin.openScheduleFormModal('2026-12-27'); await new Promise(r => setTimeout(r, 500));
    const set = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); };
    const dep = document.getElementById('form-departure-place');
    set('form-manager', 'mgr_2'); set('form-date', '2026-12-27'); set('form-start-time', '13:00'); dep.value = ''; HQChain.fill();
    const hint = () => (document.getElementById('form-chain-hint')?.innerText || '').replace(/\s+/g, ' ');
    const a = [dep.value, /국내선 탑승이라/.test(hint())];
    set('form-date', '2026-12-28'); set('form-start-time', '16:00'); HQChain.fill();
    const c = [dep.value !== '성수 스튜디오', /5시간 떨어져 있어요/.test(hint()), !!document.querySelector('#form-chain-hint button')];
    document.querySelector('#form-chain-hint button').click();
    const d = [dep.value, /이어서 출발해요/.test(hint())];
    document.getElementById('modal-schedule-form').classList.remove('active');
    return { flight: a, long: c, apply: d };
  }, base);
  // ⑦ 거점 주소 고치기 → 앞으로 일정 N건 바꿀지 → 바꾸기
  const placeId = await h.evaluate(async () => {
    await hqStore.savePlace({ type: 'dorm', name: '압구정 숙소', address: '서울 강남구 압구정로 201', contact: '' });
    return (hqStore.getPlaces() || []).find(x => x.name === '압구정 숙소')?.id;
  });
  await h.evaluate((id) => {
    document.getElementById('edit-place-id').value = id; document.getElementById('new-place-type').value = 'dorm';
    document.getElementById('new-place-name').value = '압구정 숙소'; document.getElementById('new-place-address').value = '서울 강남구 압구정로 300';
    Admin.handleSavePlace({ preventDefault() { } });
  }, placeId);
  let pAsk = '';
  for (let i = 0; i < 20 && !pAsk; i++) { await h.waitForTimeout(200); pAsk = await h.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || ''); }
  R.placeAsk = /앞으로 일정 2건도 새 주소로/.test(pAsk);
  await h.evaluate(() => document.querySelector('#ask-back .ask-ok')?.click());
  let done = '';
  for (let i = 0; i < 60 && !/2건도 새 주소로 바꿨어요/.test(done); i++) { await h.waitForTimeout(300); done = await h.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || ''); }
  R.placeDone = /2건도 새 주소로 바꿨어요/.test(done);
  R.placeSch = await h.evaluate(() => hqStore.getSchedules().filter(s => ['f1', 'g1'].includes(s.id)).map(s => s.departure?.address + '|' + (Array.isArray(s.timeline) && s.timeline.length > 0)));
  await h.evaluate(() => document.querySelector('#ask-back .ask-ok')?.click());
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
