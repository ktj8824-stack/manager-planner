// 12/24 저녁 실사용 점검: 내 정보 버전이 'v1.0.0' 고정 · 누르면 '최신 버전' (스토어 버전과 다름) → 화면 버전 번호 + 스토어 안내
//  경비 화면: 끊김·체험 모드에서 열 때마다 12초 뒤 숨은 오류 'timeout' → 타이머를 만들지 않음
const { chromium, devices } = require('playwright');
const BASE = process.argv[2];
const block = (p) => p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|0\.0\.0\.0)/, r => r.request().url().endsWith('.js') ? r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }) : r.abort());
(async () => {
  const b = await chromium.launch(); const errs = []; const R = {};
  const ctx = await b.newContext({ ...devices['iPhone 14'], timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-25T19:40:00+09:00') });
  await p.addInitScript(() => { sessionStorage.setItem('rp_splash_shown', '1'); window.__noAds = 1; });
  await block(p); await p.goto(BASE + '/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => Login.demoLogin('ceo')); await p.waitForTimeout(1200);
  // ① 내 정보 맨 아래 버전
  await p.evaluate(() => App.navigate('profile')); await p.waitForTimeout(500);
  const maxV = await p.evaluate(() => String(Math.max(...[...document.scripts].map(s => +((s.src.match(/[?&]v=(\d+)/) || [])[1] || 0)))));
  const btn = p.locator('.me-foot button').first();
  R.label = (await btn.innerText()) === '화면 v' + maxV;
  R.oldLabel = (await p.locator('.me-foot').innerText()).includes('v1.0.0');
  await btn.tap(); await p.waitForTimeout(400);
  const ask = await p.evaluate(() => document.querySelector('#ask-back')?.innerText.replace(/\s+/g, ' ') || '');
  R.ask = [ask.includes('화면 버전 v' + maxV), /앱스토어·플레이스토어/.test(ask), /최신 버전을 사용 중/.test(ask)];
  await p.evaluate(() => document.querySelector('#ask-back .ask-ok')?.click());
  // ② 끊김(체험 모드)에서 경비 화면 열고 13초 기다리기 → 숨은 오류 없음
  await p.evaluate(() => { localStorage.setItem('bp_account', 'indie'); App.renderNav(); });
  const e0 = errs.length;
  await p.evaluate(() => Expenses.open ? Expenses.open() : App.navigate('expenses')); await p.waitForTimeout(300);
  R.expShown = await p.evaluate(() => !!document.getElementById('exp-body'));
  await p.clock.runFor(13000); await p.waitForTimeout(200);
  R.timeoutErr = errs.slice(e0).some(m => /timeout/.test(m));
  console.log(JSON.stringify(R), 'errs', JSON.stringify(errs));
  await b.close();
})();
