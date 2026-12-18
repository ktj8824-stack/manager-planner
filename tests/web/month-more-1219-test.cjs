// 12/19 정밀 점검: 본사 웹 월간 칸의 '+3개 더'를 누르면 신규 일정 등록 창이 아니라 그 날 하루 막대로 (나머지 일정이 다 보이게)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2];
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'Asia/Seoul' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(base + '/admin-login.html'); await p.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '공진문'); });
  await p.goto(base + '/admin.html'); await p.waitForTimeout(1200);
  const D = await p.evaluate(async () => {
    const t = new Date(); t.setDate(t.getDate() + 3);
    const D = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    const base = { date: D, artistId: 'ALL', artistName: '전체', category: 'music_show', status: '확정', shop: { needed: false }, location: 'KBS 신관', locationAddress: '서울 영등포구 여의공원로 13', timeline: [] };
    for (let i = 0; i < 6; i++) await hqStore.saveSchedule({ ...base, id: 'mm' + i, title: '월간 시험 ' + (i + 1), startTime: String(9 + i).padStart(2, '0') + ':00', endTime: String(10 + i).padStart(2, '0') + ':00' });
    return D;
  });
  await p.reload(); await p.waitForTimeout(1200);
  await p.click('#btn-view-month'); await p.waitForTimeout(700);
  // 월이 넘어가는 날이면 다음 달로
  if (!(await p.$(`.mv2-cell[data-date="${D}"]`))) { await p.click('#btn-nav-next'); await p.waitForTimeout(600); }
  const more = p.locator(`.mv2-cell[data-date="${D}"] .mv2-more`);
  const moreText = (await more.innerText()).trim();
  await more.click(); await p.waitForTimeout(900);
  const R = await p.evaluate((D) => ({
    noForm: !document.querySelector('#modal-schedule-form.active'),
    dayView: document.querySelector('.view-tab-btn.active')?.dataset.view === 'gantt',
    all6: (document.getElementById('schedule-viewport')?.innerText.match(/월간 시험 \d/g) || []).length >= 6 || (document.getElementById('schedule-viewport')?.innerHTML.match(/월간 시험 \d/g) || []).length >= 6,
  }), D);
  // 칸의 빈 곳을 누르면 예전처럼 그 날 신규 등록
  await p.click('#btn-view-month'); await p.waitForTimeout(600);
  if (!(await p.$(`.mv2-cell[data-date="${D}"]`))) { await p.click('#btn-nav-next'); await p.waitForTimeout(600); }
  await p.locator(`.mv2-cell[data-date="${D}"] .mv2-num`).click(); await p.waitForTimeout(600);
  R.cellStillAdds = await p.evaluate(() => !!document.querySelector('#modal-schedule-form.active'));
  console.log(JSON.stringify({ more: moreText === '+3개 더', ...R }), 'errs', JSON.stringify(errs));
  await b.close();
})();
