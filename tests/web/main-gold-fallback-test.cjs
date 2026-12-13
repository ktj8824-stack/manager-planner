// 메인 일정 카드 금색 외곽선 + 임시 동선(실시간 계산 실패 시) 서울→부산 35분 버그 (12-08)
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-03-10T08:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  const R = await p.evaluate(async () => {
    const mk = (dep, loc) => hqStore.generateAutoTimeline({ title: 't', date: '2027-03-10', startTime: '13:00', location: loc, departure: { place: '숙소', address: dep }, shop: { needed: false } });
    const mins = tl => Number((String(tl.find(x => /\[현장 이동\]/.test(x.label)).desc).match(/이동 약 (\d+)분/) || [])[1]);
    const busan = mk('서울 용산구 독서당로 111', '벡스코 오디토리움 (부산 해운대구 APEC로 55)');
    const seoul = mk('서울 용산구 독서당로 111', 'KBS 신관 (서울 영등포구 여의공원로 13)');
    const a = hqStore.getArtists()[0];
    for (const s of (hqStore.getSchedulesSync ? hqStore.getSchedulesSync() : hqStore.getSchedules())) if (s.date === '2027-03-10') await hqStore.deleteSchedule?.(s.id);
    await hqStore.saveSchedule({ title: '메인 녹화', date: '2027-03-10', startTime: '13:00', endTime: '15:00', artistId: a.id, location: 'KBS', shop: { needed: false } });
    Home.selectDate(2027, 2, 10); await new Promise(r => setTimeout(r, 400));
    const card = document.querySelector('.rs.main .rs-body');
    const cs = card ? getComputedStyle(card) : null;
    // 10초 안에 실제 계산이 안 끝나면 임시 동선 → 끝나는 대로 자동으로 실제 동선이 들어감
    const sv = (hqStore.getSchedulesSync ? hqStore.getSchedulesSync() : hqStore.getSchedules()).find(s => s.date === '2027-03-10');
    const orig = hqStore.generateSmartTimelineAsync.bind(hqStore);
    hqStore.generateSmartTimelineAsync = async (x) => { await new Promise(r => setTimeout(r, 400)); const t = hqStore.generateAutoTimeline(x); t.forEach(st => { if (/\[현장 이동\]/.test(st.label)) st.desc = '이동 약 292분 + 버퍼 10분 배정 (예상 소요 약 302분 · 도착 기준 교통 예측)'; }); return t; };
    const capped = await hqStore.buildTimelineCapped(JSON.parse(JSON.stringify(sv)), 50);
    const roughFirst = /임시 추정/.test(capped.find(x => /\[현장 이동\]/.test(x.label)).desc);
    const late = await hqStore._lateTimeline;
    hqStore.generateSmartTimelineAsync = orig;
    const after = (hqStore.getSchedulesSync ? hqStore.getSchedulesSync() : hqStore.getSchedules()).find(s => s.id === sv.id);
    const lateOk = late === true && /도착 기준 교통 예측/.test(after.timeline.find(x => /\[현장 이동\]/.test(x.label)).desc);
    Home.selectDate(2027, 2, 10); await new Promise(r => setTimeout(r, 400));
    const card2 = document.querySelector('.rs.main .rs-body'); const cs2 = card2 ? getComputedStyle(card2) : null;
    const hm = /이동 약 4시간 52분/.test(document.getElementById('timeline-area')?.innerText || '');
    const rests = [restStopMin(120), restStopMin(150), restStopMin(292)].join(',');
    const busanRest = /휴게소 30분/.test(busan.find(x => /\[현장 이동\]/.test(x.label)).desc);
    return { rests, busanRest, roughFirst, lateOk, hm, busan: mins(busan), seoul: mins(seoul), note: /임시 추정/.test(busan.find(x => /\[현장 이동\]/.test(x.label)).desc), border: cs2 && cs2.borderTopColor, width: cs2 && cs2.borderTopWidth };
  });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
