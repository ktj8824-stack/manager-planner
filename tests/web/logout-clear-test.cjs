// 같은 폰으로 다른 매니저가 로그인할 때: 로그아웃하면 앞사람 집·회사·숙소·샵 주소와 오늘 퇴근 기록이 남지 않음 (12/04 점검 R24)
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await (await b.newContext({ ...devices['iPhone 14'] })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
  await p.addInitScript(() => sessionStorage.setItem('rp_splash_shown', '1'));
  await p.goto(process.argv[2] + '/index.html'); await p.waitForTimeout(900);
  await p.tap('text=1초 둘러보기'); await p.waitForTimeout(1200);
  await p.evaluate(() => {
    const home = { name: '앞사람 집', address: '서울 성동구 성수이로 113', lat: 37.54, lng: 127.05 };
    localStorage.setItem('bp_home', JSON.stringify(home)); localStorage.setItem('bp_office', JSON.stringify(home));
    localStorage.setItem('bp_artist', JSON.stringify(home)); localStorage.setItem('bp_shop', JSON.stringify(home));
    localStorage.setItem('rp_workend', JSON.stringify({ day: '2026-12-04', at: Date.now(), kind: 'home' }));
    State.userAddresses = { home, office: home, artist: home, shop: home };
    App.navigate('profile');
  });
  await p.waitForTimeout(400);
  await p.tap('.me-logout'); await p.tap('#ask-back .ask-ok'); await p.waitForTimeout(800);
  const R = await p.evaluate(() => ({
    loggedOut: document.getElementById('screen-login').classList.contains('active'),
    left: ['bp_home', 'bp_office', 'bp_artist', 'bp_shop', 'rp_workend'].filter(k => localStorage.getItem(k) !== null),
    homeInState: !!(State.userAddresses && State.userAddresses.home && State.userAddresses.home.name)
  }));
  console.log(JSON.stringify(R), 'errs', errs.slice(0, 3));
  await b.close();
})();
