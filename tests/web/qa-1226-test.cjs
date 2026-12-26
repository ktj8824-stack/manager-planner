// 12/26 정밀 점검: ① [출발]만 누르고 [도착]을 안 누른 채 메인 끝·다음 출발 시각이 지나면 이동 카드를 붙잡지 않음
//  ② 오늘 밤 기상·출발(내일 새벽 장거리)은 출발 30분 전부터·출발 시각 뒤에 출발 카드([출발] 버튼)로
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => { }));
  await p.clock.install({ time: new Date('2027-03-10T08:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const at = async (t) => { await p.clock.setSystemTime(new Date(t + ':00+09:00')); await p.evaluate(() => { Home.selectedDate = Home._todayOrOvernight(); Home.render(); }); await p.waitForTimeout(300); };
  const text = (s) => p.evaluate(q => (document.querySelector(q)?.innerText || '').replace(/\s+/g, ' ').trim(), s);
  await p.evaluate(async () => {
    const st = hqStore, base = { artistId: 'art_1', managerId: 'mgr_ceo', managerName: '대표', status: '확정', shop: { needed: false } };
    const dep = { place: '한남 숙소', address: '서울 용산구 독서당로 111' };
    const add = [];
    add.push({ ...base, id: 'a1', date: '2027-03-10', title: '연기대상', category: 'event', startTime: '19:00', endTime: '22:30', location: 'KBS', locationAddress: '서울 영등포구 여의공원로 13', departure: dep,
      timeline: [{ time: '18:06', label: '[현장 이동] 한남 숙소 출발 및 이동', desc: '이동 약 34분 + 버퍼 10분 배정' }, { time: '19:00', label: '[메인 일정] 연기대상', desc: '10분 전(18:50) 현장 도착' }, { time: '22:30', label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '' }] });
    add.push({ ...base, id: 'a2', date: '2027-03-10', title: '심야 라디오', category: 'broadcast', startTime: '23:30', endTime: '23:59', location: 'MBC', locationAddress: '서울 마포구 성암로 267', departure: { place: 'KBS', address: '서울 영등포구 여의공원로 13', chained: true },
      timeline: [{ time: '22:49', label: '[현장 이동] KBS 출발 및 이동', desc: '이동 약 21분 + 버퍼 10분 배정' }, { time: '23:30', label: '[메인 일정] 심야 라디오', desc: '' }, { time: '23:59', label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '' }] });
    add.push({ ...base, id: 'b1', date: '2027-03-12', title: '부산 리허설', category: 'event', startTime: '06:00', endTime: '09:00', location: '벡스코', locationAddress: '부산 해운대구 APEC로 55', departure: dep,
      timeline: [{ time: '22:38', label: '[기상·준비] 기상 및 외출 준비', desc: '' }, { time: '23:38', label: '[현장 이동] 한남 숙소 출발 및 이동', desc: '이동 약 332분 + 버퍼 10분 + 휴게소 30분 배정' }, { time: '06:00', label: '[메인 일정] 부산 리허설', desc: '' }, { time: '09:00', label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '' }] });
    st.saveSchedules([...st.getSchedules().filter(s => !['2027-03-10', '2027-03-11', '2027-03-12'].includes(s.date)), ...add]);
  });
  const press = async (re) => { for (const x of await p.$$('.now-card button')) { if (re.test((await x.innerText()).trim())) { await x.tap(); await p.waitForTimeout(500); return true; } } return false; };
  // ① 18:31 출발만 누르고 도착은 안 누름
  await at('2027-03-10T18:31'); await press(/^출발$/);
  await at('2027-03-10T19:05'); R.stillMoving = /이동중/.test(await text('.now-card')) && /도착 예상/.test(await text('.now-card'));
  await at('2027-03-10T22:40'); const c1 = await text('.now-card'); R.at2240 = /현장 철수/.test(c1) && !/도착 예상/.test(c1);
  await at('2027-03-10T23:05'); const c2 = await text('.now-card'); R.at2305 = /KBS 출발 및 이동/.test(c2) && /출발/.test(c2) && !/18:06/.test(c2);
  // ② 오늘 밤 장거리 출발
  await at('2027-03-11T21:00'); R.wake = /오늘 밤 · 22:38 기상/.test(await text('.now-card'));
  await at('2027-03-11T23:15'); const d1 = await text('.now-card'); R.go15 = /23:38/.test(d1) && /출발 및 이동/.test(d1);
  await at('2027-03-11T23:40'); const d2 = await text('.now-card');
  R.go40 = /출발 및 이동/.test(d2) && await p.evaluate(() => [...document.querySelectorAll('.now-card button')].some(x => x.innerText.trim() === '출발'));
  const ok = R.stillMoving && R.at2240 && R.at2305 && R.wake && R.go15 && R.go40 && !errs.length;
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  if (!ok) { console.log('FAIL', c1, '|', c2, '|', d1, '|', d2); process.exit(1); }
  await b.close();
})();
