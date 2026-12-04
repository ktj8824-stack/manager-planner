// 12-02 점검 R22: 제목에 '헤어·메이크업·샵·스타일링'이 들어간 일정도 매니저 동선에 [메인 일정] 단계가 보여야 함
//  (예전: 샵 단계를 지우는 검사가 [메인 일정] 단계까지 지워서 '루나스 헤어·메이크업' 일정이 동선에서 통째로 사라졌음)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('rp_splash_shown', '1'));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.env.BASE_PROD + '/index.html'); await p.waitForTimeout(600);
  const out = await p.evaluate(() => {
    const mk = (id, title, st, en, loc, shop) => { const s = { id, title, artistId: 'ALL', category: 'filming', date: '2030-03-04', startTime: st, endTime: en, location: loc, ...(shop ? { shop: { needed: true, name: '청담 샵', address: '서울 강남구' } } : {}) }; s.timeline = window.hqStore.generateAutoTimeline(s); return s; };
    const list = [mk('a', '루나스 헤어·메이크업', '08:00', '09:30', '청담 샵 라뷰티'), mk('b', '화보 스타일링 미팅', '11:00', '12:00', '성수 스튜디오'), mk('c', '드라마 촬영', '15:00', '18:00', 'SBS 탄현', false)];
    State.getHQSchedulesForDate = (y, m, d) => (y === 2030 && m === 2 && d === 4) ? list.map(x => ({ ...x, timeline: x.timeline.map(t => ({ ...t })) })) : [];
    const ev = State.calculateDailyEvents(2030, 2, 4);
    const mains = ev.filter(e => /^\[메인 일정\]/.test(e.title || '')).map(e => e.title.replace('[메인 일정] ', ''));
    return { mains: mains.join(','), shopSteps: ev.filter(e => /\[샵|헤어\/메이크업|스타일링\]/.test(e.title || '') && !/^\[메인 일정\]/.test(e.title)).length };
  });
  console.log(JSON.stringify(out), 'errs', errs.slice(0, 3));
  await b.close();
})();
