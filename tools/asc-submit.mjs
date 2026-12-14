// App Store Connect 심사 제출 (맥 없이, API 키로) — 새 버전 만들기 → 최신 빌드 붙이기 → 새로운 기능 문구 → 심사 제출
// 환경: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_PATH, BUNDLE_ID, VERSION, WHATS_NEW, (선택) BUILD_NUMBER, DRY_RUN=1
import crypto from 'node:crypto';
import fs from 'node:fs';
const E = process.env;
const key = crypto.createPrivateKey(fs.readFileSync(E.ASC_KEY_PATH));
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
function token() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: E.ASC_KEY_ID.trim(), typ: 'JWT' });
  const p = b64({ iss: E.ASC_ISSUER_ID.trim(), iat: now, exp: now + 900, aud: 'appstoreconnect-v1' });
  const s = crypto.sign('sha256', Buffer.from(h + '.' + p), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${h}.${p}.${s}`;
}
async function api(method, path, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, {
    method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); const j = t ? JSON.parse(t) : {};
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${JSON.stringify(j.errors || j).slice(0, 600)}`);
  return j;
}
const dry = E.DRY_RUN === '1';
const log = (...a) => console.log(...a);

const app = (await api('GET', `/v1/apps?filter[bundleId]=${encodeURIComponent(E.BUNDLE_ID)}`)).data[0];
if (!app) throw new Error('앱을 못 찾았어요: ' + E.BUNDLE_ID);
log('앱:', app.attributes.name, app.id);

// 1) 버전
const vers = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&limit=20`)).data;
log('버전들:', vers.map(v => `${v.attributes.versionString}(${v.attributes.appStoreState})`).join(', '));
let ver = vers.find(v => v.attributes.versionString === E.VERSION);
const editable = ['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY'];
if (ver && !editable.includes(ver.attributes.appStoreState)) { log(`버전 ${E.VERSION} 은 이미 ${ver.attributes.appStoreState} 상태라 그대로 둬요`); process.exit(0); }
if (!ver) {
  const open = vers.find(v => editable.includes(v.attributes.appStoreState));
  if (open) {
    log(`준비 중인 버전 ${open.attributes.versionString} 을 ${E.VERSION} 으로 바꿔 써요`);
    if (!dry) ver = (await api('PATCH', `/v1/appStoreVersions/${open.id}`, { data: { type: 'appStoreVersions', id: open.id, attributes: { versionString: E.VERSION } } })).data; else ver = open;
  } else {
    log(`새 버전 ${E.VERSION} 만들기`);
    if (!dry) ver = (await api('POST', '/v1/appStoreVersions', { data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: E.VERSION, releaseType: 'AFTER_APPROVAL' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
  }
}

// 2) 빌드 (이 버전 번호로 올린 것 중 처리 완료된 최신)
const builds = (await api('GET', `/v1/builds?filter[app]=${app.id}&filter[preReleaseVersion.version]=${encodeURIComponent(E.VERSION)}&filter[processingState]=VALID&sort=-uploadedDate&limit=10`)).data;
const build = E.BUILD_NUMBER ? builds.find(b => b.attributes.version === E.BUILD_NUMBER) : builds[0];
if (!build) throw new Error(`버전 ${E.VERSION} 로 처리 완료된 빌드가 없어요 (있는 빌드: ${builds.map(b => b.attributes.version).join(', ') || '없음'})`);
log('붙일 빌드:', build.attributes.version, build.attributes.uploadedDate);
if (dry && !ver) { log('DRY_RUN — 새 버전은 아직 안 만들어서 여기까지 확인'); process.exit(0); }
if (!dry) await api('PATCH', `/v1/appStoreVersions/${ver.id}/relationships/build`, { data: { type: 'builds', id: build.id } });

// 3) 새로운 기능 문구 (모든 언어 칸)
if (E.WHATS_NEW) {
  const locs = (await api('GET', `/v1/appStoreVersions/${ver.id}/appStoreVersionLocalizations`)).data;
  for (const l of locs) {
    log('새로운 기능 문구:', l.attributes.locale);
    if (!dry) await api('PATCH', `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: 'appStoreVersionLocalizations', id: l.id, attributes: { whatsNew: E.WHATS_NEW } } });
  }
}

// 4) 심사 제출
if (dry) { log('DRY_RUN — 제출은 안 했어요'); process.exit(0); }
const subs = (await api('GET', `/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=5`)).data;
let sub = subs[0];
if (!sub) sub = (await api('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
try {
  await api('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.id } }, appStoreVersion: { data: { type: 'appStoreVersions', id: ver.id } } } } });
} catch (e) { if (!/already|ENTITY_ERROR.RELATIONSHIP.INVALID|409/.test(e.message)) throw e; log('이미 제출 목록에 있어요'); }
await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { submitted: true } } });
log(`✅ ${app.attributes.name} ${E.VERSION} (빌드 ${build.attributes.version}) 심사 제출 완료`);
