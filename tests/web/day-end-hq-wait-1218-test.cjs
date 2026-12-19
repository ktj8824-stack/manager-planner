// 12/18 실사용 점검 (가요대전 날: 숙소→청담 샵→목동 라디오→킨텍스 리허설→같은 곳 생방송)
//  ① 매니저 앱: 밤 11시 마지막 '현장 철수'를 누르면, 안 누른 앞 단계(생방송·리허설·라디오·샵·기상)로 되돌아가지 않고 '오늘 일정이 모두 끝났어요'
//  ② 본사: 샵 스타일링·메인 일정 진행 중, 매니저 앱이 넘긴 앞 단계는 '응답 없음'이 아님 · 진짜로 출발을 안 누르면 여전히 '응답 없음'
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
  const D = '2027-03-12';
  await p.evaluate(async (D) => {
    const st = window.hqStore;
    st.saveSchedules(st.getSchedules().filter(s => s.date !== D));
    const base = { date: D, artistId: 'art_1', status: '확정', managerId: 'mgr_ceo' };
    const KX = { location: '킨텍스 제2전시장', locationAddress: '경기 고양시 일산서구 킨텍스로 217-59' };
    await st.saveSchedule({ ...base, id: 'k1', category: 'radio', title: 'SBS 라디오 출연', startTime: '11:00', endTime: '12:00', location: 'SBS 목동 사옥', locationAddress: '서울 양천구 목동서로 161', shop: { needed: true, name: '청담 샵', address: '서울 강남구 청담동 92-3', durationMin: 120 }, departure: { place: '숙소', address: '서울 성동구 성수동2가 280' } });
    await st.saveSchedule({ ...base, ...KX, id: 'k2', category: 'music_show', title: '가요대전 리허설', startTime: '14:00', endTime: '16:00', shop: { needed: false }, departure: { place: 'SBS 목동 사옥', address: '서울 양천구 목동서로 161', chained: true, fromScheduleId: 'k1' } });
    await st.saveSchedule({ ...base, ...KX, id: 'k3', category: 'music_show', title: '가요대전 생방송', startTime: '16:30', endTime: '23:00', shop: { needed: false }, departure: { place: '킨텍스 제2전시장', address: KX.locationAddress, chained: true, fromScheduleId: 'k2' } });
    // 매니저가 실제로 누른 것: 출발·도착만 (샵·라디오·리허설·생방송 '완료'는 안 누름) + 밤 11시 마지막 '현장 철수'
    const list = st.getSchedules();
    const mark = (id, fn) => { const s = list.find(x => x.id === id); s.timeline.forEach((t, i) => fn(t, i, s.timeline)); };
    mark('k1', (t) => { t.done = /^\[(픽업|현장 이동)/.test(t.label); t.moving = false; });
    mark('k2', (t) => { t.done = /^\[현장 이동/.test(t.label); t.moving = false; });
    mark('k3', (t) => { t.done = /^\[현장 철수/.test(t.label); t.moving = false; if (t.done) t.doneAtIso = new Date(D + 'T23:10:00+09:00').toISOString(); });
    st.saveSchedules(list);
  }, D);
  await p.clock.setSystemTime(new Date(D + 'T23:12:00+09:00'));
  await p.evaluate(() => { Home.selectedDate = new Date(); Home.render(); }); await p.waitForTimeout(900);
  const app = await p.evaluate(() => {
    const t = (document.getElementById('screen-home')?.innerText || '').replace(/\s+/g, ' ');
    return { noCard: !document.querySelector('.now-card'), ended: /오늘 일정이 모두 끝났어요/.test(t), workEndTop: t.indexOf('퇴근합시다') >= 0 && t.indexOf('퇴근합시다') < t.indexOf('오늘 일정이 모두 끝났어요') };
  });
  // 본사 판단 (같은 매니저 · 같은 날)
  const hq = { ...app };
  const src = await (await p.request.get(BASE + '/js/admin.js')).text();
  hq.hasHelper = /function openStep\(s, list\)/.test(src);
  const now = await p.evaluate(async ({ D }) => {
    // 본사 화면 코드의 판단 함수만 따로 불러 씀
    const r = await fetch('./js/admin.js'); const code = await r.text();
    const i = code.indexOf('function openStep(s, list)'); const j = code.indexOf('function movingLate(');
    const openStep = new Function('return ' + code.slice(i, j).trim())();
    const all = JSON.parse(JSON.stringify(hqStore.getSchedules().filter(s => s.date === D)));
    const set = (id, fn) => { const s = all.find(x => x.id === id); s.timeline.forEach((t, k) => fn(t, k)); return s; };
    const lab = (s) => { const o = openStep(s, all); return o ? o.label.replace(/^\[([^\]]+)\].*$/, '$1') : null; };
    const out = {};
    // 08:30 샵 도착(픽업 '도착')만 누르고 스타일링 중 → 기다리는 건 샵 스타일링이 아니라 다음 '현장 이동'
    ['k2', 'k3'].forEach(id => set(id, t => { t.done = false; t.moving = false; }));
    set('k1', (t, k) => { t.done = k <= 1 && !/^\[기상/.test(t.label) ? /^\[픽업/.test(t.label) : false; t.moving = false; });
    out.shop = lab(all.find(s => s.id === 'k1'));
    // 11:15 라디오 진행 중 (목동 도착만 누름)
    set('k1', (t) => { t.done = /^\[(픽업|헤어|현장 이동)/.test(t.label); });
    out.radio = lab(all.find(s => s.id === 'k1'));
    // 12:40 리허설로 출발 (k2 이동 중) → 라디오 일정은 기다리지 않음
    set('k2', (t) => { t.moving = /^\[현장 이동/.test(t.label); });
    out.afterNext = lab(all.find(s => s.id === 'k1'));
    // 16:40 같은 곳 생방송 (앞 현장에서 이어서 옴) → 생방송 진행 중
    set('k2', (t) => { t.moving = false; t.done = /^\[현장 이동/.test(t.label); });
    out.live = lab(all.find(s => s.id === 'k3'));
    // 지키는 것: 아침 픽업 출발을 아예 안 누르면 여전히 픽업을 기다림
    ['k1', 'k2', 'k3'].forEach(id => set(id, t => { t.done = false; t.moving = false; }));
    out.noStart = lab(all.find(s => s.id === 'k1'));
    return out;
  }, { D });
  Object.assign(hq, now);
  console.log(JSON.stringify(hq), 'errs', JSON.stringify(errs));
  await b.close();
})();
