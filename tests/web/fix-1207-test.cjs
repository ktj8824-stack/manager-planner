// 12/07 실사용 점검 S1: 아티스트를 태우고 샵으로 가는 중(픽업 출발 누름)에 본사가 촬영을 10:00 → 09:30 으로 당김
//  · 본사 저장 전 확인 창과 매니저 앱 '본사 변경' 띠(변경 기록)에 이미 지난 픽업(07:25→06:55)이 아니라
//    아직 남은 출발(샵 → 현장 이동 09:20→08:50)이 적혀야 함
const { chromium } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1440, height: 940 }, timezoneId: 'Asia/Seoul' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  p.on('dialog', d => d.accept().catch(() => { }));
  await p.clock.install({ time: new Date('2026-12-08T07:40:00+09:00') });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/admin-login.html'); await p.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '김실장'); });
  await p.goto(BASE + '/admin.html'); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    hqStore.buildTimelineCapped = async s => hqStore.generateAutoTimeline(s);
    await hqStore.saveSchedule({ id: 'sch_1207', date: '2026-12-08', artistId: 'ALL', managerId: '', status: '예정', category: 'drama', title: '드라마 촬영', startTime: '10:00', endTime: '18:00',
      location: 'SBS 탄현제작센터', locationAddress: '경기 고양시 일산서구 탄현동', departure: { place: '한남동 숙소', address: '서울 용산구 한남동' },
      shop: { needed: true, name: '청담 샵', address: '서울 강남구 청담동', durationMin: 90 } });
    const s = hqStore.getSchedules().find(x => x.id === 'sch_1207');
    s.timeline.forEach(x => { if (/^\[기상/.test(x.label)) { x.done = true; x.doneAt = '06:30'; } if (/^\[픽업/.test(x.label)) x.moving = true; });
    hqStore.saveSchedules(hqStore.getSchedules().map(x => x.id === s.id ? s : x));
  });
  const before = await p.evaluate(() => hqStore.getSchedules().find(x => x.id === 'sch_1207').timeline.map(x => x.time + ' ' + x.label.split(']')[0] + ']').join(','));
  await p.evaluate(async () => { window.__asks = []; Ask.confirm = async (m) => { window.__asks.push(m); return true; }; await Admin.openScheduleDetailModal('sch_1207'); });
  await p.waitForTimeout(500);
  await p.click('#btn-edit-schedule'); await p.waitForTimeout(700);
  await p.evaluate(() => { const e = document.getElementById('form-start-time'); e.value = '09:30'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { const f = document.getElementById('form-schedule') || document.querySelector('#modal-schedule-form form'); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true })); });
  await p.waitForTimeout(2000);
  const R = await p.evaluate(() => {
    const s = hqStore.getSchedules().find(x => x.id === 'sch_1207');
    const chg = (s.statusLogs || []).find(l => /^\[일정 수정\]/.test(l.label || ''));
    return { ask: (window.__asks || []).find(m => /매니저가 이미/.test(m)) || '', start: s.startTime, log: chg ? chg.label : '' };
  });
  console.log(JSON.stringify({ before, ...R }));
  console.log('errs', JSON.stringify(errs));
  await b.close();
})();
