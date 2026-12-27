// 12/27 정밀 점검: ① 서버에서 받은 일정(id 가 UUID)이 그날 모두 취소됐거나, 소속 매니저에게 남의 일정만 있는 날
//   '매니저 기상 및 출근 준비 · 숙소 픽업…' 임시 동선으로 되살아나지 않음 (남의 비공개 일정 이름도 안 보임)
//  ② 본사 거점 주소를 고치면 매니저 앱에서 '이름 (주소)' 한 덩어리로 저장된 출발지 일정도 '앞으로 일정 N건'에 들어감
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
const U1 = '8a1f0c2e-1111-4a2b-9c3d-000000000001', U2 = '8a1f0c2e-1111-4a2b-9c3d-000000000002', U3 = '8a1f0c2e-1111-4a2b-9c3d-000000000003';
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-27T13:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const body = () => p.evaluate(() => document.getElementById('screen-home').innerText.replace(/\s+/g, ' '));
  await p.evaluate(([U1, U2, U3]) => {
    const dep = { place: '압구정 숙소', address: '서울 강남구 압구정로 201' };
    const tl = (t) => [{ time: '17:13', label: '[기상·준비] 출발 준비' }, { time: '18:13', label: '[현장 이동] 압구정 숙소 출발 및 이동' }, { time: '19:00', label: '[메인 일정] ' + t }, { time: '23:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }];
    const base = { artistId: 'art_1', status: '확정', shop: { needed: false }, departure: dep, category: 'event', startTime: '19:00', endTime: '23:00', location: '잠실', locationAddress: '서울 송파구 올림픽로 25' };
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => !/^2026-12-2[789]/.test(s.date)).concat([
      { ...base, id: U1, remoteId: U1, managerId: 'mgr_ceo', managerName: '대표', date: '2026-12-27', title: '연말 시상식', timeline: tl('연말 시상식') },
      { ...base, id: U2, remoteId: U2, artistId: 'art_2', managerId: 'mgr_3', managerName: '김태현 본부장', isSecret: true, date: '2026-12-28', title: '에이펙스 비공개 미팅', timeline: tl('에이펙스 비공개 미팅') },
      { ...base, id: U3, remoteId: U3, managerId: 'mgr_2', managerName: '박진우 팀장', date: '2026-12-29', title: '루나스 라디오', timeline: tl('루나스 라디오') },
    ]));
    Home.selectedDate = Home._todayOrOvernight(); Home.render();
  }, [U1, U2, U3]);
  R.before = /연말 시상식/.test(await body());
  // 본사가 취소 (같은 기기 스토어)
  await p.evaluate(async (U1) => { const s = hqStore.getSchedules().find(x => x.id === U1); hqStore.saveSchedules(hqStore.getSchedules().map(x => x.id === U1 ? { ...s, status: '취소' } : x)); State.loadSchedules(); Home.render(); }, U1);
  await p.waitForTimeout(300);
  const t1 = await body();
  R.cancel = [!/출근 준비/.test(t1), /오늘 일정이 취소됐어요/.test(t1)];
  // 소속 매니저(박진우)로: 12/28 은 남의 비공개 일정만, 12/29 은 내 일정
  await p.evaluate(() => { localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', 'mgr_2'); localStorage.setItem('bp_assigned_artists', JSON.stringify(['art_1'])); State.loadSchedules(); Home.selectedDate = new Date(2026, 11, 28); Home.render(); });
  await p.waitForTimeout(300);
  const t2 = await body();
  R.other = [!/에이펙스 비공개 미팅/.test(t2), !/출근 준비/.test(t2)];
  await p.evaluate(() => { Home.selectedDate = new Date(2026, 11, 29); Home.render(); }); await p.waitForTimeout(300);
  R.mine = /루나스 라디오/.test(await body());
  await ctx.close();
  // ② 본사 거점 주소 변경 → '이름 (주소)' 출발지 일정도
  const hq = await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const h = await hq.newPage(); h.on('pageerror', e => errs.push('hq: ' + e.message));
  await h.clock.install({ time: new Date('2026-12-27T16:30:00+09:00') });
  await h.addInitScript(() => { try { sessionStorage.setItem('rp_splash_shown', '1'); sessionStorage.setItem('hq_splash_shown', '1'); } catch (e) { } });
  await block(h);
  await h.goto(BASE + '/admin-login.html'); await h.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '대표'); });
  await h.goto(BASE + '/admin.html'); await h.waitForTimeout(4500);
  const placeId = await h.evaluate(async () => {
    const one = { artistId: 'art_1', managerId: 'mgr_2', managerName: '박진우 팀장', status: '확정', shop: { needed: false }, category: 'broadcast', startTime: '15:00', endTime: '16:00', location: 'KBS', locationAddress: '서울 영등포구 여의공원로 13' };
    hqStore.saveSchedules(hqStore.getSchedules().filter(s => !/^2026-12-2[89]/.test(s.date)).concat([
      { ...one, id: 'pa', date: '2026-12-28', title: '본사 등록', departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' } },
      { ...one, id: 'pb', date: '2026-12-29', title: '앱 등록', departure: { place: '압구정 숙소 (서울 강남구 압구정로 201)', address: '압구정 숙소 (서울 강남구 압구정로 201)' } },
      { ...one, id: 'pc', date: '2026-12-29', title: '다른 숙소', startTime: '18:00', endTime: '19:00', departure: { place: '한남 숙소 (서울 용산구 독서당로 111)', address: '한남 숙소 (서울 용산구 독서당로 111)' } }]));
    await hqStore.savePlace({ type: 'dorm', name: '압구정 숙소', address: '서울 강남구 압구정로 201', contact: '' });
    return (hqStore.getPlaces() || []).find(x => x.name === '압구정 숙소')?.id;
  });
  R.users = await h.evaluate((id) => Admin.placeUsers((Admin.getPlaces() || []).find(x => x.id === id)).map(s => s.id).sort(), placeId);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
