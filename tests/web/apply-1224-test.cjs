// 12/24 대표 결정·점검 적용: 출국 뒤 이어서 출발 안 함 · 남의 일정은 담당 이름만 · 지난 출발 안내 · 늦음 표시 · 끝난 밤샘 문구 · 캘린더 다음 달 · 출발지 전체 선택 · 경비 종류 고르기 · 본사 확인 창 3개
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-03-10T09:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const at = async (t) => { await p.clock.setSystemTime(new Date(t + ':00+09:00')); await p.evaluate(() => { Home.selectedDate = Home._todayOrOvernight(); Home.render(); }); await p.waitForTimeout(300); };
  const text = (s) => p.evaluate(q => (document.querySelector(q)?.innerText || '').replace(/\s+/g, ' ').trim(), s);
  await p.evaluate(async () => {
    const st = hqStore, base = { artistId: 'art_1', managerId: 'mgr_ceo', managerName: '대표', status: '확정', shop: { needed: false } };
    const dep = { place: '숙소', address: '서울 강남구 압구정로 1' };
    await st.saveSchedule({ ...base, id: 'f1', date: '2027-03-12', title: '방콕 출국', category: 'overseas', flight: true, startTime: '07:00', endTime: '08:00', location: '인천공항 T1', locationAddress: '인천 중구 공항로 272', departure: dep });
    await st.saveSchedule({ ...base, id: 'f2', date: '2027-03-13', title: '라디오', category: 'broadcast', startTime: '07:00', endTime: '08:00', location: 'MBC 상암', locationAddress: '서울 마포구 성암로 267', departure: dep });
    await st.saveSchedule({ ...base, id: 'n1', date: '2027-03-14', title: '밤샘 촬영', category: 'shooting', startTime: '23:00', endTime: '01:00', location: '홍대', locationAddress: '서울 마포구 어울마당로 65', departure: dep });
    await st.saveSchedule({ ...base, id: 'o1', date: '2027-03-10', title: '남의 화보', category: 'shooting', startTime: '15:00', endTime: '17:00', managerId: 'mgr_1', managerName: '김태현 본부장', location: '성수', locationAddress: '서울 성동구 성수이로 113', departure: dep });
  });
  // ① 출국 뒤엔 이어서 아님, 보통 일정 뒤엔 그대로 이어서
  R.chain = await p.evaluate(() => { const f = (date) => Home._chainPrevFor({ date, start: '20:00', managerId: 'mgr_ceo', artistId: 'art_1' })?.id || null; return { depart: f('2027-03-12'), normal: f('2027-03-13') }; });
  // ② 남의 일정: 소속 매니저(본사 전체)는 이름만, 본사 계정은 버튼 그대로
  await at('2027-03-10T14:00');
  const others = () => p.evaluate(() => ({ press: document.querySelectorAll('#screen-home [onclick*="setHQRouteStatus"], #screen-home [onclick*="arriveStep"]').length, name: /김태현 본부장 담당/.test(document.querySelector('#screen-home').innerText), nav: !!document.querySelector('.now-card .nc-nav') }));
  const hq = await others();
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2'); localStorage.setItem('bp_assigned_artists', '["art_1"]'); Home.setScope('all'); Home.render(); }); await p.waitForTimeout(300);
  const all = await others();
  await p.evaluate(() => { Home.setScope('mine'); Home.render(); }); await p.waitForTimeout(300);
  R.others = { hqPress: hq.press > 0, mgrPress: all.press, name: all.name, nav: all.nav, empty: /김태현 본부장 담당이에요/.test(await text('#screen-home')) };
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'ceo'); localStorage.setItem('bp_manager_id', 'mgr_ceo'); hqStore.saveSchedules(hqStore.getSchedules().filter(s => s.id !== 'o1')); });
  // ③ 이미 지난 첫 출발
  await at('2027-03-10T15:30');
  // 12/26: 화면 높이 720 이하(이 흉내 664)는 떠 있는 [+] 대신 위 '+ 일정'
  await p.tap((await p.locator('.home-fab').isVisible()) ? '.home-fab' : '.hf-new'); await p.waitForTimeout(400);
  await p.fill('#m-sch-title', '급한 화보'); await p.selectOption('#m-sch-artist', { index: 1 }); await p.fill('#m-sch-start', '16:00'); await p.fill('#m-sch-end', '18:00');
  await p.fill('#m-sch-loc', '성수 스튜디오'); await p.fill('#m-sch-dep', '용산 숙소');
  await p.tap('#m-sch-title'); await p.tap('#m-sch-dep'); await p.waitForTimeout(150); await p.keyboard.type('청담 사옥'); R.depTyped = await p.inputValue('#m-sch-dep');
  await p.evaluate(() => document.querySelector('#app-schedule-form').requestSubmit(document.querySelector('#m-sch-submit')));
  await p.waitForFunction(() => /이미 지났어요/.test(document.querySelector('#ask-back')?.innerText || ''), null, { timeout: 15000 }).catch(() => { });
  R.gone = /첫 출발 \d\d:\d\d이 이미 지났어요/.test(await text('#ask-back')); await p.evaluate(() => document.querySelector('#ask-back .ask-ok')?.click());
  // ④ 이동 중 늦음: 목표 전이라도 이동 시간이 모자라면 / 넉넉하면 표시 없음
  const drive = async (min) => { await p.evaluate((mv) => { const l = hqStore.getSchedules(), s = l.find(x => x.title === '급한 화보'); s.timeline = [{ time: '15:00', label: '[현장 이동] 숙소 출발 및 이동', desc: `이동 약 ${mv}분 + 버퍼 10분 배정`, moving: true, movingAtIso: new Date('2027-03-10T15:20:00+09:00').toISOString() }, { time: '16:00', label: '[메인 일정] 급한 화보', desc: '장소 / 10분 전(15:50) 현장 도착 완료' }]; hqStore.saveSchedules(l); }, min); await at('2027-03-10T15:30'); return text('.nc-latearr'); };
  R.late = await drive(50); R.onTime = await drive(20);
  // ⑤ 밤샘: 끝나기 전 / 끝난 뒤
  await at('2027-03-15T00:30'); R.night1 = /아직 진행 중/.test(await text('.home-note'));
  await at('2027-03-15T02:30'); R.night2 = /01:00에 끝난 3\/14 일정을 보여 드려요/.test(await text('.home-note'));
  // ⑥ 캘린더 다음 달
  await p.evaluate(() => App.navigate('calendar')); await p.waitForTimeout(300); await p.tap('.cv-arrows [aria-label="다음 달"]');
  const nextMonth = await text('.cv-list-h b'); await p.tap('.cv-arrows [aria-label="이전 달"]'); R.cal = [nextMonth.slice(0, 5), (await text('.cv-list-h b')).slice(0, 6)];
  // ⑦ 경비 종류
  await p.evaluate(() => Expenses.openForm()); await p.waitForTimeout(300); await p.fill('#exp-amount', '5000');
  const n0 = await p.evaluate(() => Expenses._local().length); await p.evaluate(() => Expenses.save(null)); await p.waitForTimeout(200);
  R.exp = await p.evaluate((n) => ({ none: !document.querySelector('.exp-cat-pick .on'), blocked: Expenses._local().length === n && !!document.querySelector('#exp-form') }), n0);
  // ⑧ 본사: 지난 날짜·자정 넘김·이동 중 장소 변경
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.setViewportSize({ width: 1440, height: 900 });
  await q.clock.install({ time: new Date('2027-03-10T15:30:00+09:00') }); await block(q);
  await q.goto(BASE + '/admin-login.html'); await q.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '실장'); });
  await q.goto(BASE + '/admin.html'); await q.waitForTimeout(1500);
  const submit = async (o) => {
    await q.evaluate((o) => { const s = (i, v) => { const e = document.getElementById(i); if (e) e.value = v; }; for (const k in o) s(k, o[k]); document.getElementById('form-schedule').requestSubmit(); }, o);
    await q.waitForSelector('#ask-back', { timeout: 4000 }).catch(() => { });
    const t = await q.evaluate(() => (document.querySelector('#ask-back')?.innerText || '').replace(/\s+/g, ' ')); await q.evaluate(() => [...document.querySelectorAll('#ask-back button')].find(x => !x.classList.contains('ask-ok'))?.click()); await q.waitForTimeout(400); return t;
  };
  const n1 = await q.evaluate(() => hqStore.getSchedules().length);
  await q.click('#btn-open-add-schedule'); await q.waitForTimeout(400);
  const f = { 'form-title': '시험', 'form-location': '홍대', 'form-start-time': '14:00', 'form-end-time': '16:00', 'form-date': '2027-03-01' };
  R.hqPast = /지난 날짜\(2027-03-01\)/.test(await submit(f));
  R.hqNight = /다음날 01:00에 끝나는/.test(await submit({ ...f, 'form-date': '2027-03-20', 'form-start-time': '23:00', 'form-end-time': '01:00' }));
  R.hqChain = await q.evaluate(() => { const g = (i, v) => { document.getElementById(i).value = v; }; g('form-date', '2027-03-12'); g('form-start-time', '20:00'); g('form-manager', 'mgr_ceo'); const a = HQChain.prev()?.id || null; g('form-date', '2027-03-13'); return [a, HQChain.prev()?.id || null]; });
  const id = await q.evaluate(() => hqStore.getSchedules().find(s => s.title === '급한 화보').id);
  await q.evaluate((i) => Admin.openScheduleDetail(i), id); await q.waitForTimeout(400); await q.click('#btn-edit-schedule'); await q.waitForTimeout(600);
  R.hqMoving = /15:20에 이미 출발했어요.*장소 성수 스튜디오 → 고척/.test(await submit({ 'form-location': '고척' }));
  R.hqSaved = await q.evaluate(() => hqStore.getSchedules().length) - n1;
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
