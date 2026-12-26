// 12/25 대표 결정: 회사 매니저가 '본인이 등록한 일정'만 앱에서 고침 → 본사에 알림. 가짜 서버가 서버 규칙(security_guard_schedule)을 그대로 흉내 냄
//  · 본사가 등록한 일정엔 수정 버튼 없음 · 담당/비공개 칸 잠김 · 상태만 누르면 옛 내용이 본사가 고친 장소를 덮지 않음
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE_PROD;   // 운영과 같은 모드 (예시 자료 없이 서버 자료만)
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-03-10T09:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(async () => {
    const M = '0276e6a7-8868-4d07-b1ea-ffaf3c599815', HQ = '1276e6a7-8868-4d07-b1ea-ffaf3c599815';
    const T = window.__t = { M, HQ, rows: [], sent: [], notices: [] };
    const base = { category: 'event', artist_id: 'art_1', vehicle_id: null, date: '2027-03-10', end_time: '20:00', shop_location: null, status: 'scheduled', is_secret: false, secret_level: 'public', notes: '', status_logs: [], departure_info: { place: '숙소', address: '서울 강남구 압구정로 201' }, outfit: null, supplies: null, shop_info: { needed: false }, contact_info: {}, series: null, manager_id: M };
    const tl = (s) => [{ time: '12:00', label: '[기상·준비] 출발 준비' }, { time: '13:00', label: '[현장 이동] 숙소 출발 및 이동', done: true, doneAt: '08:50', doneAtIso: '2027-03-09T23:50:00.000Z' }, { time: s, label: '[메인 일정] 행사' }, { time: '20:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }];
    T.rows.push({ ...base, id: '20000000-0000-4000-8000-000000000001', title: '내가 넣은 행사', location: 'KSPO DOME', start_time: '15:00', timeline_items: tl('15:00'), created_by: M });
    T.rows.push({ ...base, id: '20000000-0000-4000-8000-000000000002', title: '본사가 넣은 방송', location: 'KBS', start_time: '18:00', timeline_items: tl('18:00'), created_by: HQ });
    const FREE = ['status', 'timeline_items', 'status_logs', 'updated_at'], LOCK = ['manager_id', 'created_by', 'is_secret', 'secret_level', 'series', 'id'];
    Object.assign(SupabaseClient, { isConfigured: true, client: null, currentUser: { id: M }, currentProfile: { role: 'manager', company_id: 'c1', name: '박진우' },
      async getArtists() { return [{ id: 'art_1', name: '루나스' }]; }, async getVehicles() { return []; }, async getManagers() { return [{ id: M, name: '박진우 팀장', role: 'manager', phone: '' }]; }, async getAnnouncements() { return []; },
      async getSchedules() { return JSON.parse(JSON.stringify(T.rows)); },
      async updateSchedule(id, row) {
        const s = T.rows.find(x => x.id === id), ch = Object.keys(row).filter(k => !FREE.includes(k) && JSON.stringify(row[k]) !== JSON.stringify(s[k]));
        T.sent.push(Object.keys(row).filter(k => !FREE.includes(k)).sort());
        if (ch.length && (s.created_by !== M || s.manager_id !== M || ch.some(k => LOCK.includes(k)))) { const e = new Error('denied'); e.code = '42501'; throw e; }
        Object.assign(s, row); return JSON.parse(JSON.stringify(s));
      } });
    window.Chat.sendNotice = async (n) => { T.notices.push(n); };
    localStorage.setItem('bp_logged_in', 'true'); localStorage.setItem('bp_user_email', 'jw@kjm.kr'); localStorage.setItem('bp_user_role', 'manager'); localStorage.setItem('bp_manager_id', M); localStorage.setItem('bp_assigned_artists', '["art_1"]');
    await hqStore.syncFromSupabase(); App.renderNav(); App.navigate('home');
  });
  await p.waitForTimeout(800);
  await p.locator('button:has-text("동의 안 함")').tap({ timeout: 5000 }).catch(() => { }); await p.waitForTimeout(400);   // 처음 뜨는 위치 동의 창
  const open = async (t) => { await p.evaluate(() => { document.querySelector('#ask-back')?.remove(); Home.currentTab = 'schedule'; Home.render(); }); await p.waitForTimeout(400); { const c = p.locator('#screen-home').getByText(t).last(); await c.scrollIntoViewIfNeeded(); await c.tap(); } await p.waitForTimeout(400); return p.evaluate(() => ({ edit: [...document.querySelectorAll('#screen-home button')].some(x => x.offsetParent && /^수정 \(내가 등록한 일정\)$/.test(x.innerText.trim())), ask: /일정 수정·삭제는 본사에 요청해 주세요/.test(document.querySelector('#screen-home').innerText) })); };
  R.hq = await open('본사가 넣은 방송');
  R.own = await open('내가 넣은 행사');
  await p.tap('button:has-text("수정 (내가 등록한 일정)")'); await p.waitForTimeout(500);
  R.lock = await p.evaluate(() => [document.getElementById('m-sch-mgr').disabled, document.getElementById('m-sch-secret').disabled]);
  await p.fill('#m-sch-start', '14:00'); await p.fill('#m-sch-end', '20:00'); await p.tap('#m-sch-submit');
  await p.waitForSelector('#ask-back', { timeout: 5000 }).catch(() => { }); R.overlapAsk = await p.evaluate(() => /같은 시간에 겹치는 일정/.test(document.querySelector('#ask-back')?.innerText || '')); await p.tap('#ask-back .ask-ok').catch(() => { });
  await p.waitForFunction(() => __t.notices.length, null, { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(500);
  R.edit = await p.evaluate(() => { const T = __t, s = T.rows[0]; return { start: s.start_time, mgr: s.manager_id === T.M, kept: s.timeline_items.filter(x => x.done && x.doneAt === '08:50').length, dep: s.departure_info.place, sent: T.sent[0], left: T.sent.slice(1).every(x => !x.length), log: /^\[일정 수정\]/.test(s.status_logs[0]?.label || ''), notice: T.notices.map(n => n.title + '|' + n.content.replace(/\n/g, '|')), pending: hqStore.getScheduleSyncState().pending }; });
  // 본사가 그 사이 장소를 바꿈 → 매니저는 옛 화면에서 상태만 누름 → 장소는 본사 것 그대로
  R.stale = await p.evaluate(async () => { const T = __t; T.rows[0].location = '고척돔'; await hqStore.updateSchedule(T.rows[0].id, { status: '이동중' }); return [T.rows[0].location, T.rows[0].status]; });
  R.deny = await p.evaluate(async () => { const out = []; for (const [i, u] of [[1, { startTime: '10:00' }], [0, { managerId: __t.HQ }], [0, { isSecret: true }]]) { try { await hqStore.updateSchedule(__t.rows[i].id, u); out.push('ok'); } catch (e) { out.push('막힘'); } } return out; });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
