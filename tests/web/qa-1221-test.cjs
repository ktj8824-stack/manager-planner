// 12/21 정밀 점검: 김포공항 국내선 '도착 마중'은 비행기를 안 타니 보통 일정(10분 전 도착) — 국내선 탑승은 그대로 50분, 국제선 출국 150분
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-21T19:00:00+09:00') });
  await p.addInitScript(() => sessionStorage.setItem('rp_splash_shown', '1'));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.tap('text=1초 둘러보기'); await p.waitForTimeout(1500);
  const R = {};
  R.buf = await p.evaluate(() => {
    const k = (o) => arriveBufferFor(o);
    return [
      k({ category: 'meeting', title: '제주 촬영 마치고 김포 도착 마중', location: '김포공항 국내선' }),
      k({ category: 'meeting', title: '김포 국내선 마중', location: '김포공항' }),
      k({ category: 'meeting', title: '제주 팬미팅 이동 (김포 국내선)', location: '김포공항 국내선' }),
      k({ category: 'meeting', title: '제주행 국내선 탑승 (마중 나온 팬 인사)', location: '김포공항' }),
      k({ category: 'overseas', title: '도쿄 출국', location: '인천국제공항 제1여객터미널' }),
      k({ category: 'meeting', title: '인천공항 입국 마중', location: '인천국제공항' }),
    ].join(',');
  });
  // 앱 등록 창으로 국내선 마중 일정을 등록하면 [메인 일정] 설명이 '10분 전 … 현장 도착'
  await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(600);
  await p.fill('#m-sch-title', '제주 촬영 마치고 김포 도착 마중'); await p.selectOption('#m-sch-category', 'meeting');
  await p.fill('#m-sch-date', '2026-12-23'); await p.fill('#m-sch-start', '15:00'); await p.fill('#m-sch-end', '15:30');
  await p.fill('#m-sch-loc', '김포공항 국내선'); await p.fill('#m-sch-addr', '서울 강서구 하늘길 38');
  await p.evaluate(() => Home.submitScheduleFromModal(null)); await p.waitForTimeout(2500);
  R.dbg = await p.evaluate(() => { const s = hqStore.getSchedules().filter(x => x.title === '제주 촬영 마치고 김포 도착 마중').pop(); return s ? JSON.stringify((s.timeline||[]).map(t => t.time + ' ' + t.label + ' :: ' + (t.desc||''))) : (document.querySelector('#ask-back')||{}).innerText; });
  R.desc = await p.evaluate(() => { const s = hqStore.getSchedules().filter(x => x.title === '제주 촬영 마치고 김포 도착 마중').pop(); const m = s && (s.timeline || []).find(t => /\[메인 일정\]/.test(t.label)); return m ? /10분 전\(14:50\)/.test(m.desc || '') + '|' + !/국내선 수속/.test(m.desc || '') : 'none'; });
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
