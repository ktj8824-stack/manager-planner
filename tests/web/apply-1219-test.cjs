// 12/19 (12/18 실사용 점검 적용): 휴식 칸 취소선 없음 · '(30분)' · 이동 카드 '도착 목표' · 본사가 시각을 바꿔도 '실제 출발' ·
//   하루 끝 화면 내일 첫 출발 · 문자 초안 '차량 문제로 늦어요' · 변경 알림 첫 줄 '🚗 출발 →' · ?late=1 지연 알리기 창
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await p.clock.install({ time: new Date('2027-03-11T21:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  const D = '2027-03-12', D2 = '2027-03-13';
  await p.evaluate(async ({ D, D2 }) => {
    const st = window.hqStore;
    st.saveSchedules(st.getSchedules().filter(s => s.date !== D && s.date !== D2));
    const base = { date: D, artistId: 'art_1', status: '확정', managerId: 'mgr_ceo', contactName: '김PD', contactPhone: '01012345678' };
    const KX = { location: '킨텍스 제2전시장', locationAddress: '경기 고양시 일산서구 킨텍스로 217-59' };
    await st.saveSchedule({ ...base, id: 'a1', category: 'radio', title: 'SBS 라디오 출연', startTime: '11:00', endTime: '12:00', location: 'SBS 목동 사옥', locationAddress: '서울 양천구 목동서로 161', shop: { needed: false }, departure: { place: '숙소', address: '서울 성동구 성수동2가 280' } });
    await st.saveSchedule({ ...base, ...KX, id: 'a2', category: 'music_show', title: '가요대전 리허설', startTime: '14:00', endTime: '16:00', shop: { needed: false }, departure: { place: 'SBS 목동 사옥', address: '서울 양천구 목동서로 161', chained: true, fromScheduleId: 'a1' } });
    await st.saveSchedule({ ...base, ...KX, id: 'a3', category: 'music_show', title: '가요대전 생방송', startTime: '16:30', endTime: '23:00', shop: { needed: false }, departure: { place: '킨텍스 제2전시장', address: KX.locationAddress, chained: true, fromScheduleId: 'a2' } });
    await st.saveSchedule({ ...base, ...KX, date: D2, id: 'a4', category: 'music_show', title: '가요대전 2일차 리허설', startTime: '13:00', endTime: '15:00', shop: { needed: true, name: '청담 샵', address: '서울 강남구 청담동 92-3', durationMin: 120 }, departure: { place: '숙소', address: '서울 성동구 성수동2가 280' } });
  }, { D, D2 });
  const at = async (t) => { await p.clock.setSystemTime(new Date(`${D}T${t}:00+09:00`)); await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(700); };
  const card = () => p.evaluate(() => (document.querySelector('.now-card')?.innerText || '').replace(/\s+/g, ' ').trim());
  const R = {};
  // 휴식 칸: 취소선 없음 · '(30분)'
  await at('06:50');
  R.rest = await p.evaluate(() => { const r = [...document.querySelectorAll('.rs')].find(e => /같은 장소에서 대기/.test(e.innerText)); return r ? { struck: getComputedStyle(r.querySelector('.rs-title')).textDecorationLine.includes('line-through'), text: r.querySelector('.rs-title').textContent.trim() } : null; });
  // 리허설로 이동 중 (12:33 출발 누름) → 13:30 카드 '도착 목표'
  await p.evaluate(({ D }) => { const l = hqStore.getSchedules(); const s = l.find(x => x.id === 'a2'); const i = s.timeline.findIndex(t => /^\[현장 이동/.test(t.label)); s.timeline[i].moving = true; s.timeline[i].movingAtIso = new Date(D + 'T12:33:00+09:00').toISOString(); l.find(x => x.id === 'a1').timeline.forEach(t => { t.done = true; }); hqStore.saveSchedules(l); }, { D });
  await at('13:30');
  R.target = /도착 목표 13:50 · 가요대전 리허설 14:00/.test(await card());
  R.actual = /실제 12:33 출발/.test(await card());
  // 본사가 리허설을 13:30으로 당김 → 이동 단계 시각은 바뀌어도 '실제 12:33 출발' 그대로
  await p.evaluate(async () => { const s = JSON.parse(JSON.stringify(hqStore.getSchedules().find(x => x.id === 'a2'))); s.startTime = '13:30'; await hqStore.saveSchedule(s); });
  await at('13:31');
  const c2 = await card();
  R.keptActual = /실제 12:33 출발/.test(c2) && /도착 목표 13:20/.test(c2);
  // 문자 초안 칩
  R.chip = await p.evaluate(() => { const o = []; const keep = DraftSheet.open; DraftSheet.open = (x) => o.push(...x.options.map(y => y.label + '|' + y.text)); DraftSheet.forSchedule('a2', 15); DraftSheet.open = keep; return o.find(x => /^차량 문제로 늦어요\|/.test(x)) || ''; });
  // 변경 알림 첫 줄
  R.dep = await p.evaluate(async () => {
    if (!window.ScheduleNotify) (0, eval)(await (await fetch('./js/schedule-notify.js')).text());   // 본사 웹에서만 불러오는 파일
    const prev = { id: 'x', date: '2027-03-12', timeline: [{ time: '09:20', label: '[현장 이동] 현장(SBS 목동 사옥)으로 출발', done: false }] };
    const next = { id: 'x', date: '2027-03-12', timeline: [{ time: '08:50', label: '[현장 이동] 현장(SBS 목동 사옥)으로 출발', done: false }] };
    const pressed = { id: 'x', date: '2027-03-12', timeline: [{ time: '07:00', label: '[픽업 출발] 숙소 픽업 및 출발', done: true }, { time: '09:20', label: '[현장 이동] 현장으로 출발' }] };
    return [ScheduleNotify.departChange(prev, next), ScheduleNotify.departChange(pressed, pressed)].join('|');
  });
  // ?late=1 → 계산 안 되면 10·20·30분 창 → 20분 누르면 본사에 '지연 예상 약 20분'
  R.late = await p.evaluate(async () => {
    const sent = []; window.Chat = Object.assign(window.Chat || {}, { available: () => true, sendNotice: async (m) => sent.push(m.title + ' ' + m.content) });
    AutoNav.lateSheet(); const box = (document.getElementById('an-box')?.innerText || '').replace(/\s+/g, ' ');
    await AutoNav.reportDelayMin(20);
    const log = (hqStore.getSchedules().find(x => x.id === 'a2').statusLogs || []).map(l => l.label).find(l => /^\[지연 예상\]/.test(l)) || '';
    return { box: /도착 목표 13:20 · 아직 이동 중/.test(box) && /20분/.test(box), sent: sent[0] || '', log };
  });
  // 하루 끝 화면: 내일 첫 출발
  await p.evaluate(({ D }) => { const l = hqStore.getSchedules(); ['a1', 'a2', 'a3'].forEach(id => l.find(x => x.id === id).timeline.forEach(t => { t.done = true; t.moving = false; t.doneAtIso = new Date(D + 'T23:10:00+09:00').toISOString(); })); hqStore.saveSchedules(l); }, { D });
  await at('23:12');
  R.tmr = await p.evaluate(() => (document.querySelector('.home-note.ok .home-tmr')?.innerText || '').replace(/\s+/g, ' ').trim());
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
