// 1/1 실사용 점검: 05:15에 이미 공항으로 출발한 매니저 — 본사가 비행기 지연으로 출국을 08:40→10:10으로 늦춤
//   '본사 변경' 띠에 '출발 04:31→06:01'(없던 시각)이 나오던 것 → 이미 누른 출발은 거꾸로 계산하지 않음
//   아직 안 나간 매니저는 예전처럼 '출발 07:10→08:40'
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' })).newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
  await p.clock.install({ time: new Date('2027-01-08T05:45:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(1000);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1500);
  const band = async (moving) => {
    await p.evaluate((moving) => {
      const st = window.hqStore;
      const base = { date: '2027-01-08', artistId: 'art_1', category: 'overseas', flight: true, status: '확정', shop: { needed: false }, managerId: 'mgr_ceo', startTime: '10:10', endTime: '10:40', location: '인천국제공항 제2여객터미널', locationAddress: '인천 중구 제2터미널대로 446', departure: { place: '숙소', address: '서울 용산구 독서당로 46' } };
      const tl = [
        { time: '05:01', label: '[기상·준비] 기상 및 외출 준비', done: true },
        { time: '06:01', label: '[현장 이동] 숙소 출발 및 이동', desc: '이동 약 89분 + 버퍼 10분 배정', ...(moving ? { moving: true, movingAtIso: '2027-01-08T05:15:00+09:00' } : {}) },
        { time: '10:10', label: '[메인 일정] 골든디스크 출국', desc: '장소: 인천국제공항 제2여객터미널 / 150분 전(07:40) 공항 도착 (국제선 수속 여유) 후 정시 시작' },
        { time: '10:40', label: '[현장 철수] 출국 배웅 후 복귀' }];
      const logs = [{ id: 'log_q' + (moving ? 1 : 2), time: '05:30', date: '2027-01-08', label: '[일정 수정] 시작 08:40→10:10 · 종료 09:10→10:40', managerName: '스케줄 실장 (본사)' }];
      st.saveSchedules(st.getSchedules().filter(s => s.date !== '2027-01-08').concat([{ ...base, id: 'q0101', title: '골든디스크 출국', timeline: tl, statusLogs: logs }]));
      Home.selectedDate = new Date(); Home.render();
    }, moving);
    await p.waitForTimeout(600);
    return p.evaluate(() => (document.querySelector('.chg-band')?.innerText || '').replace(/\s+/g, ' ').trim());
  };
  const a = await band(true), c = await band(false);
  const R = {
    movingNoFakeDep: /시작 08:40→10:10/.test(a) && !/출발 \d/.test(a),
    notLeftBackCalc: /시작 08:40→10:10/.test(c) && /출발 04:31→06:01/.test(c),
  };
  if (process.env.DBG) console.log(a, '||', c);
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
