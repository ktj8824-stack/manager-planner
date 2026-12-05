// 12/04 점검 3번: 로그아웃하면 이 폰의 회사 일정 사본(HQ_…)도 지움 · 못 보낸 일정 변경이 있으면 먼저 물어봄
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'] })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.addInitScript(() => sessionStorage.setItem('rp_splash_shown', '1'));
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(900);
  await p.tap('text=1초 둘러보기'); await p.waitForTimeout(1200);
  const hqKeys = () => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('HQ_')).length);
  const seed = await p.evaluate(() => {
    const key = hqStore.getUserStorageKey('HQ_SCHEDULES_V8');
    const row = { id: 'sch_prev', title: '앞 회사 일정', date: '2026-12-05' };
    localStorage.setItem(key, JSON.stringify([row]));
    localStorage.setItem('HQ_SCHEDULES_V8_ceo_kjm_ent_com', JSON.stringify([row]));
    localStorage.setItem('HQ_ARTISTS_V6_ceo_kjm_ent_com', JSON.stringify([{ id: 'a1', name: '앞 회사 아티스트' }]));
    localStorage.setItem('HQ_LOCAL_ONLY_BACKUP_V1', JSON.stringify([row]));
    localStorage.setItem(key + '_SYNC_V1', JSON.stringify({ sch_prev: { pending: true } }));   // 못 보낸 변경 1건
    App.navigate('profile');
    return hqStore.getScheduleSyncState().pending;
  });
  const before = await hqKeys();
  await p.waitForTimeout(300);
  // 1) 못 보낸 변경이 있으면 한 번 더 묻고, [취소]하면 로그아웃 안 하고 사본도 그대로
  await p.tap('.me-logout'); await p.tap('#ask-back .ask-ok'); await p.waitForTimeout(600);
  const warnText = await p.evaluate(() => (document.querySelector('#ask-back')?.innerText || '').replace(/\s+/g, ' '));
  await p.tap('#ask-back .ask-x'); await p.waitForTimeout(500);
  const cancel = await p.evaluate(() => ({
    stillIn: !document.getElementById('screen-login').classList.contains('active'),
    loggedIn: localStorage.getItem('bp_logged_in') !== null
  }));
  cancel.kept = (await hqKeys()) === before;
  // 2) [그래도 로그아웃] → HQ_ 사본이 모두 지워지고 잠시 뒤에도 다시 생기지 않음
  await p.tap('.me-logout'); await p.tap('#ask-back .ask-ok'); await p.waitForTimeout(600);
  await p.tap('#ask-back .ask-ok'); await p.waitForTimeout(2500);
  const after = await p.evaluate(() => ({
    loggedOut: document.getElementById('screen-login').classList.contains('active'),
    hqLeft: Object.keys(localStorage).filter(k => k.startsWith('HQ_')),
    bpSchedules: localStorage.getItem('bp_schedules_v2')
  }));
  console.log(JSON.stringify({ seedPending: seed, before: before > 0, warn: /못 보낸 일정 변경이 1건/.test(warnText), cancel, after }), 'errs', errs.slice(0, 3));
  await b.close();
})();
