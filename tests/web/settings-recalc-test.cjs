// 12-10: 본사 설정 저장 → 오늘 이후 일정 동선 다시 계산 (진행 표시 · 일정마다 updateSchedule · 메이크업 시간 유지 · 기본값 90분)
const { chromium } = require('playwright');
const base = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errors = [];
  page.on('pageerror', (e) => { if (!/stop-before-reload/.test(e.message)) errors.push(String(e.message).slice(0, 140)); });
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.request().url().endsWith('.js') || r.request().url().includes('supabase-js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await page.goto(base + '/admin-login.html', { waitUntil: 'load' });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '테스트'); });
  await page.goto(base + '/admin.html', { waitUntil: 'load' }); await page.waitForTimeout(1500);
  const R = await page.evaluate(async () => {
    const d = new Date(); d.setDate(d.getDate() + 3); const fut = d.toISOString().slice(0, 10);
    const past = '2020-01-01';
    const mk = (id, date, dur) => ({ id, title: '테스트 ' + id, date, startTime: '14:00', endTime: '16:00', category: 'event', location: 'KBS (서울 영등포구 여의공원로 13)', status: 'scheduled', departure: { place: '숙소', address: '서울 용산구 독서당로 111' }, shop: { needed: true, name: '샵', address: '서울 강남구 압구정로 343', durationMin: dur }, timeline: [] });
    const L = [mk('a1', fut, 150), mk('a2', fut, 0), mk('a3', past, 60)];
    hqStore.getSchedules = () => L;
    const calls = [];
    hqStore.buildTimelineCapped = async (s) => { await new Promise(r => setTimeout(r, 150)); return [{ time: '12:00', label: '[메인 일정] x', desc: 'd' }]; };
    hqStore.updateSchedule = async (id, u) => { calls.push({ id, dur: u.shop && u.shop.durationMin }); };
    window.location.reload = () => { }; window.alert = () => { };
    Admin.closeAdminSettingsModal = () => { throw new Error('stop-before-reload'); };
    const input = document.getElementById('setting-buffer-shop');
    const defaultVal = input && input.value;
    const btn = document.querySelector('button[onclick="Admin.saveAdminSettings()"]');
    const p = Admin.saveAdminSettings();
    await new Promise(r => setTimeout(r, 60));
    const midText = btn ? btn.textContent : '';
    const midDisabled = btn ? btn.disabled : null;
    // 끝의 확인 창 닫기
    for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 100)); const ok = document.querySelector('.ask-ok'); if (ok) { ok.click(); break; } }
    const fin = await Promise.race([p.then(() => 'done', e => /stop-before-reload/.test(e.message) ? 'done' : 'err:' + e.message), new Promise(r => setTimeout(() => r('timeout'), 5000))]);
    return { fin, askOpen: !!document.querySelector('.ask-ok'), defaultVal, midText, midDisabled, calls: calls.map(c => c.id + ':' + c.dur).sort().join(','), afterDisabled: btn ? btn.disabled : null };
  });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errors));
  await browser.close();
})();
