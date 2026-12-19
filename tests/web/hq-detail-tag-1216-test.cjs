// 12/16 정밀 점검: 본사 일정 상세 '자동 동선 시간표' 꼬리표 — '[기상·준비] 출발 준비'가 '현장 이동', '[현장 철수] … 복귀 이동'이 '현장 이동'으로 붙던 것
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.dismiss().catch(() => {}));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/admin-login.html'); await p.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '공진문'); });
  await p.goto(process.argv[2] + '/admin.html'); await p.waitForTimeout(1200);
  await p.evaluate(async () => {
    const st = hqStore; const d = new Date(); const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await st.saveSchedule({ id: 'tag1', date: ymd, artistId: st.getArtists()[0].id, category: 'music_show', status: '확정', title: '태그 시험 생방송', startTime: '16:00', endTime: '18:00', location: 'MBC 상암 신사옥', shop: { needed: false }, departure: { place: '청담 숙소' }, managerId: st.getManagers()[2].id,
      timeline: [{ time: '14:00', label: '[기상·준비] 출발 준비' }, { time: '15:00', label: '[현장 이동] 청담 숙소 출발 및 이동' }, { time: '16:00', label: '[메인 일정] 태그 시험 생방송' }, { time: '18:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }] });
    await Admin.openScheduleDetail('tag1');
  });
  await p.waitForTimeout(800);
  const rows = await p.evaluate(() => [...document.querySelectorAll('#modal-schedule-detail span[style*="monospace"]')].map(t => { const row = t.parentElement; const sp = row.querySelectorAll(':scope > span'); return t.textContent.trim() + ' ' + (sp[1]?.innerText || '').trim() + ' | ' + (sp[2]?.innerText || '').trim(); }));
  const R = { rows, wake: rows.some(r => / 기상·준비 \| 출발 준비$/.test(r)), move: rows.some(r => / 현장 이동 \| 청담 숙소 출발 및 이동$/.test(r)), wrap: rows.some(r => / 현장 철수 \| 일정 종료 및 복귀 이동$/.test(r)) };
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
