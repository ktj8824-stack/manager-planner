// 12/25 정밀 점검: ① 오늘 일정이 있는 날에도 내일 새벽 일정의 '오늘 밤 기상'이 오늘 목록·지금 할 일에 남고, 내일 첫 출발 줄은 '오늘 밤 기상'
//  ② 마지막 [현장 철수]를 누르면 안 누른 앞 단계로 내려가지 않고 맨 위로 ③ 본사 매니저 비밀번호 안내 8자 ④ 켜 둔 하루 막대 '지금' 선이 1분마다 갱신
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => { }));
  await p.clock.install({ time: new Date('2027-03-10T18:30:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const at = async (t) => { await p.clock.setSystemTime(new Date(t + ':00+09:00')); await p.evaluate(() => { Home.selectedDate = Home._todayOrOvernight(); Home.render(); }); await p.waitForTimeout(300); };
  const text = (s) => p.evaluate(q => (document.querySelector(q)?.innerText || '').replace(/\s+/g, ' ').trim(), s);
  await p.evaluate(async () => {
    const st = hqStore, base = { artistId: 'art_1', managerId: 'mgr_ceo', managerName: '대표', status: '확정', shop: { needed: false } };
    const dep = { place: '압구정 숙소', address: '서울 강남구 압구정로 201' };
    st.saveSchedules(st.getSchedules().filter(s => !['2027-03-10', '2027-03-11'].includes(s.date)));
    await st.saveSchedule({ ...base, id: 'q1', date: '2027-03-10', title: '콘서트', category: 'event', startTime: '19:00', endTime: '21:30', location: 'KSPO DOME', locationAddress: '서울 송파구 올림픽로 424', departure: dep,
      timeline: [{ time: '18:00', label: '[현장 이동] 압구정 숙소 출발 및 이동', desc: '이동 약 40분' }, { time: '19:00', label: '[메인 일정] 콘서트', desc: '' }, { time: '21:30', label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '' }] });
    await st.saveSchedule({ ...base, id: 'q2', date: '2027-03-11', title: '심야 뮤비', category: 'shooting', startTime: '01:30', endTime: '05:00', location: '용산 스튜디오', locationAddress: '서울 용산구 한강대로 23', departure: dep,
      timeline: [{ time: '23:54', label: '[기상·준비] 기상 및 외출 준비', desc: '' }, { time: '00:54', label: '[현장 이동] 압구정 숙소 출발 및 이동', desc: '' }, { time: '01:30', label: '[메인 일정] 심야 뮤비', desc: '' }, { time: '05:00', label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '' }] });
  });
  R.listed = await p.evaluate(() => State.calculateDailyEvents(2027, 2, 10).some(e => e.forNextDay && /^\[기상/.test(e.title)));
  // ② 출발 → 도착 → (메인 [완료]는 안 누름) → 21:40 철수 [도착]
  const press = async (re) => { for (const x of await p.$$('.now-card button')) { if (re.test((await x.innerText()).trim())) { await x.tap(); await p.waitForTimeout(500); return true; } } return false; };
  await at('2027-03-10T18:00'); await press(/^출발$/); await at('2027-03-10T18:45'); await press(/^도착$/);
  await at('2027-03-10T21:40'); R.lastCard = /현장 철수/.test(await text('.now-card'));
  await press(/^도착$/); await p.waitForTimeout(900);
  R.scrollTop = await p.evaluate(() => Math.round(document.querySelector('.split-right').scrollTop));
  // ① 오늘 밤 기상
  await at('2027-03-10T22:30'); R.now2230 = /오늘 밤 · \d\d:\d\d 기상/.test(await text('.now-card')); R.tmr = await p.evaluate(() => Home._tomorrowLine().replace(/<[^>]+>/g, ''));
  await at('2027-03-10T23:50'); R.now = /오늘 밤 · \d\d:\d\d 기상.*출발까지/.test(await text('.now-card'));
  // ③·④ 본사
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.setViewportSize({ width: 1440, height: 900 });
  await q.clock.install({ time: new Date('2027-03-10T15:00:00+09:00') }); await block(q);
  await q.goto(BASE + '/admin-login.html'); await q.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '실장'); });
  await q.goto(BASE + '/admin.html'); await q.waitForTimeout(1500);
  R.pwLabel = await q.evaluate(() => [...document.querySelectorAll('label, span')].filter(l => /자 이상/.test(l.textContent) && l.children.length <= 1).map(l => (l.textContent.match(/\d자 이상/) || [''])[0]).join(','));
  const leg = () => q.evaluate(() => (document.querySelector('.gv2-legend')?.innerText.match(/지금 \d\d:\d\d/) || [''])[0]);
  R.leg0 = await leg(); await q.clock.fastForward('02:05'); await q.waitForTimeout(800); R.leg1 = await leg();
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
