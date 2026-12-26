// 12/25 대표 결정 적용: 밤 기상 카드는 3시간 전부터 · 샵 단계 길안내는 샵 · 끊긴 채 저장하면 '기기에 저장했어요'(전송 실패에도 두 번 등록 안 됨) · 개인 매니저 번호 창
//  본사: 담당 기본값 비움 · 담당/주소 빈 채 저장 전 확인 · 긴급 공지 받는 사람 수
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2027-03-10T14:00:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  const at = async (t) => { await p.clock.setSystemTime(new Date(t + ':00+09:00')); await p.evaluate(() => { Home.selectedDate = Home._todayOrOvernight(); Home.render(); }); await p.waitForTimeout(300); };
  const text = (s) => p.evaluate(q => (document.querySelector(q)?.innerText || '').replace(/\s+/g, ' ').trim(), s);
  await p.evaluate(() => {
    const st = hqStore, base = { artistId: 'art_1', managerId: 'mgr_ceo', managerName: '대표', status: '확정', shop: { needed: false }, departure: { place: '압구정 숙소', address: '서울 강남구 압구정로 201' } };
    st.saveSchedules(st.getSchedules().filter(s => !/^2027-03-1/.test(s.date)).concat([
      { ...base, id: 'a1', date: '2027-03-10', title: '낮 행사', category: 'event', startTime: '16:00', endTime: '18:00', location: '코엑스', locationAddress: '서울 강남구 영동대로 513', shop: { needed: true, name: '청담 헤어샵', address: '서울 강남구 압구정로79길 19', durationMin: 90 },
        timeline: [{ time: '13:00', label: '[픽업 출발] 압구정 숙소 픽업 및 출발', done: true }, { time: '13:30', label: '[헤어·메이크업] 청담 헤어샵 도착 및 스타일링' }, { time: '15:10', label: '[현장 이동] 현장(코엑스)으로 출발' }, { time: '16:00', label: '[메인 일정] 낮 행사' }, { time: '18:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }] },
      ...['2027-03-11', '2027-03-14'].map((date, i) => ({ ...base, id: 'n' + i, date, title: '심야 뮤비', category: 'shooting', startTime: '01:30', endTime: '05:00', location: '용산 스튜디오', locationAddress: '서울 용산구 한강대로 23',
        timeline: [{ time: '23:54', label: '[기상·준비] 기상 및 외출 준비' }, { time: '00:54', label: '[현장 이동] 압구정 숙소 출발 및 이동' }, { time: '01:30', label: '[메인 일정] 심야 뮤비' }, { time: '05:00', label: '[현장 철수] 일정 종료 및 복귀 이동' }] })),
    ]));
  });
  // ① 샵 단계: 주소·티맵·카카오 모두 샵
  await at('2027-03-10T14:00');
  R.shop = await p.evaluate(() => { const c = document.querySelector('.now-card'); return { stage: /헤어·메이크업/.test(c.innerText), dest: c.querySelector('.nc-dest')?.innerText, nav: [...c.querySelectorAll('.nc-nav')].every(x => /압구정로79길 19/.test(x.getAttribute('onclick'))) }; });
  // ② 밤 기상: 18:05에 끝남 → 20:53까지 '끝났어요' + 오늘 밤 기상, 20:55부터 카드
  await at('2027-03-10T18:05'); for (const x of await p.$$('.now-card button')) if ((await x.innerText()).trim() === '도착') { await x.tap(); break; }
  await p.waitForTimeout(600);
  const eve = async (t) => { await at(t); const h = await text('#screen-home'); return [!!(await text('.now-card')), /모두 끝났어요/.test(h), /오늘은 일정이 없어요/.test(h), /오늘 밤 기상 23:54/.test(h)].map(Number).join(''); };
  R.eve = [await eve('2027-03-10T18:10'), await eve('2027-03-10T20:53'), await eve('2027-03-10T20:55')];
  R.restDay = [await eve('2027-03-13T12:00'), await eve('2027-03-13T21:00')];
  // ③ 끊긴 채 수정 / 전송 실패한 새 등록
  await at('2027-03-10T14:00'); await ctx.setOffline(true);
  await p.evaluate(() => Home.openScheduleRegisterModal('a1')); await p.waitForTimeout(300); await p.fill('#m-sch-start', '15:00'); await p.tap('#m-sch-submit');
  const askText = async () => { await p.waitForFunction(() => /저장했어요|수정했어요|등록됐어요/.test((document.querySelector('#ask-back')?.innerText || '') + document.body.innerText), null, { timeout: 20000 }).catch(() => { }); const t = (await text('#ask-back')) || await p.evaluate(() => document.body.innerText); await p.evaluate(() => document.querySelector('#ask-back .ask-ok')?.click()); return t; };
  R.offEdit = /기기에 저장했어요 · 인터넷이 연결되면 본사에 보내요/.test(await askText()); await ctx.setOffline(false);
  const n0 = await p.evaluate(() => hqStore.getSchedules().length);
  await p.evaluate(() => { const o = hqStore.saveSchedule.bind(hqStore); hqStore.saveSchedule = async (s) => { await o(s); const e = new Error('서버 전송은 대기 중이에요.'); e.localSaved = true; throw e; }; });
  await p.evaluate(() => Home.openScheduleRegisterModal()); await p.waitForTimeout(300);
  await p.fill('#m-sch-title', '전송 실패'); await p.fill('#m-sch-date', '2027-03-20'); await p.fill('#m-sch-loc', 'KBS'); await p.fill('#m-sch-dep', '숙소'); await p.tap('#m-sch-submit');
  await p.waitForFunction(() => !document.querySelector('#app-modal.open'), null, { timeout: 20000 }).catch(() => { });
  R.failNew = { closed: await p.evaluate(() => !document.querySelector('#app-modal.open')), added: await p.evaluate(() => hqStore.getSchedules().length) - n0 };
  // ④ 개인 매니저 번호 창
  const phone = async () => { await p.evaluate(() => { document.querySelector('#ask-back')?.remove(); Profile.editContact(); }); await p.waitForTimeout(250); const t = await text('#ask-back'); await p.evaluate(() => document.querySelector('#ask-back .ask-x')?.click()); return /본사/.test(t); };
  R.phone = [await phone()]; await p.evaluate(() => localStorage.setItem('bp_account', 'indie')); R.phone.push(await phone());
  // ⑤ 본사
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.setViewportSize({ width: 1440, height: 900 });
  await q.clock.install({ time: new Date('2027-03-10T15:00:00+09:00') }); await block(q);
  await q.goto(BASE + '/admin-login.html'); await q.evaluate(() => { localStorage.setItem('admin_bp_logged_in', 'true'); localStorage.setItem('admin_bp_user_role', 'ceo'); localStorage.setItem('admin_bp_user_name', '실장'); });
  await q.goto(BASE + '/admin.html'); await q.waitForTimeout(1500);
  const ask = () => q.waitForSelector('#ask-back', { timeout: 6000 }).then(() => q.evaluate(() => document.querySelector('#ask-back').innerText.replace(/\s+/g, ' '))).catch(() => '');
  const hit = async (ok) => { await q.evaluate(ok => (ok ? document.querySelector('#ask-back .ask-ok') : document.querySelector('#ask-back .ask-x'))?.click(), ok); await q.waitForTimeout(400); };
  const submit = (o) => q.evaluate(o => { for (const k in o) document.getElementById(k).value = o[k]; document.getElementById('form-schedule').requestSubmit(); }, o);
  const cnt = () => q.evaluate(() => hqStore.getSchedules().length), n1 = await cnt();
  await q.click('#btn-open-add-schedule'); await q.waitForTimeout(400);
  R.mgr0 = await q.evaluate(() => document.getElementById('form-manager').selectedOptions[0].text);
  await submit({ 'form-title': '빈칸', 'form-date': '2027-03-22', 'form-start-time': '14:00', 'form-end-time': '16:00', 'form-location': 'KBS' });
  const a1 = await ask(); await hit(false); const kept = await cnt() - n1;
  await submit({ 'form-manager': 'mgr_2' }); const a2 = await ask(); await hit(false); const kept2 = await cnt() - n1;
  await submit({ 'form-location-address': '서울 영등포구 여의공원로 13' }); await q.waitForFunction(n => hqStore.getSchedules().length > n, n1, { timeout: 20000 }).catch(() => { });
  R.hq = { mgrAsk: /담당 매니저를 아직/.test(a1), addrAsk: /'KBS'의 주소가 비어/.test(a2), kept: kept + kept2, saved: await cnt() - n1 };
  await q.waitForTimeout(500); await q.click('#btn-open-send-message'); await q.waitForTimeout(400);
  R.notice = await q.evaluate(() => { const s = document.getElementById('msg-target-manager'); return [s.options[0].text, s.querySelectorAll('optgroup')[0].children.length, document.querySelector('#form-send-message button[type="submit"]').innerText]; });
  R.brand = await q.evaluate(() => /정샘물|순수|빗앤붓|제니하우스/.test([...document.querySelectorAll('input')].map(i => i.placeholder).join()));
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
