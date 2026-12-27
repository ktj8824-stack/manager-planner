/* ===================================================
   HQ Master Schedule — Data Store & Sync Manager
   (Supabase Cloud + Local Storage 100% Synchronous Compatible Store)
   =================================================== */

// ── HTML 이스케이프 (XSS 방지) ──
// 사용자가 입력한 글자를 innerHTML 템플릿에 넣을 때는 반드시 esc()로 감쌉니다.
function esc(value) {
  return String(value ?? '').replace(/[&<>"'`]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
}
// onclick="fn(${escJs(x)})" 처럼 속성 안의 JS 문자열 인자로 넣을 때 사용합니다.
function escJs(value) { return esc(JSON.stringify(String(value ?? ''))); }

// 예시(데모) 자료는 내 컴퓨터의 개발용 서버에서만 사용합니다. 실제 배포 주소에서는 절대 만들지 않습니다.
const DEMO_ALLOWED = (typeof location !== 'undefined') &&
  (['localhost', '127.0.0.1', ''].includes(location.hostname) || location.protocol === 'file:');

const HQ_STORAGE_KEYS = {
  SCHEDULES: 'HQ_SCHEDULES_V8',
  ARTISTS: 'HQ_ARTISTS_V6',
  MANAGERS: 'HQ_MANAGERS_V6',
  VEHICLES: 'HQ_VEHICLES_V6',
  PLACES: 'HQ_PLACES_V2',
  SUBSCRIPTION: 'HQ_SUBSCRIPTION_V6'
};

// 현장에 몇 분 전에 도착할지 (기본: 설정값, 보통 10분)
//  출국(해외 투어/출국, 또는 공항 + 출국·국제선)은 국제선 수속 때문에 최소 150분(2시간 30분) 전 공항 도착
const AIRPORT_ARRIVE_MIN = 150;
function isDepartureSchedule(s) {
  if (!s) return false;
  // 등록 창 칩(✈️ 비행기 탑승 / 🎤 현지 일정)으로 고른 값이 있으면 그게 먼저 (11-18)
  //  서버에는 열이 없어 departure_info(JSON) 안에 같이 넣어 둠 → 다시 받아와도 남음
  // 12/20 정밀 점검: 제목·장소에 '국내선'이라고 쓴 일정은 분류·칩과 상관없이 국내선(50분) — '해외 투어' 분류로 고르면 150분이 되던 것
  if (/국내선/.test(`${s.title || ''} ${s.location || ''} ${s.locationAddress || ''}`) && !/국제선/.test(`${s.title || ''} ${s.location || ''} ${s.locationAddress || ''}`)) return false;
  const fl = typeof s.flight === 'boolean' ? s.flight : (s.departure && typeof s.departure === 'object' && typeof s.departure.flight === 'boolean' ? s.departure.flight : null);
  if (fl === true) return true;
  if (fl === false) return false;
  const cat = String(s.category || '');
  const txt = `${s.title || ''} ${s.location || ''} ${s.locationAddress || ''}`;
  const airport = /공항|airport/i.test(txt);
  // 공항 마중(입국·귀국 마중)은 보통 여유. 단 '귀국편·탑승'처럼 내가 비행기를 타는 일정은 출국과 같음
  if (/입국|귀국|도착\s*마중|마중/.test(txt) && !/출국|탑승|귀국\s*편|출발\s*편/.test(txt)) return false;
  // '해외 투어 / 출국' 분류라도 현지 공연장·호텔(도쿄돔 리허설 등)은 공항이 아니므로 보통 일정처럼 (11-18 점검)
  if (cat === 'overseas' || /해외|출국/.test(cat)) return airport || /출국/.test(String(s.title || ''));
  if (domesticText(txt)) return false;   // 국내선(제주·김해 등)은 50분 여유 — arriveBufferFor 에서
  return airport && /출국|국제선|비행|항공|탑승|출발\s*편|귀국\s*편/.test(txt);
}
// 국내선 비행기 탑승 글자 (국제선·출국·인천이 같이 있으면 아님)
function domesticText(txt) {
  if (/국제선|출국|인천/.test(txt)) return false;
  if (/국내선/.test(txt)) return true;
  return /공항/.test(txt) && /제주|김해|김포|청주|대구|광주|여수|양양|사천|포항|울산|원주|군산|무안/.test(txt) && /비행|탑승|항공|편/.test(txt);
}
// 국내선(제주·김해 등) 비행기 탑승: 공항 50분 전 도착 (11-18)
const DOMESTIC_ARRIVE_MIN = 50;
function isDomesticFlight(s) {
  if (!s || isDepartureSchedule(s)) return false;
  const txt = `${s.title || ''} ${s.location || ''} ${s.locationAddress || ''}`;
  // 12/21 정밀 점검: 김포 '도착 마중'처럼 공항에 아티스트를 마중 가는 일정은 비행기를 타지 않으니 보통 일정(10분 전)
  //  국제선 마중(isDepartureSchedule)과 같은 규칙 — 전에는 국내선 글자만 보고 50분 전 도착으로 잡았음
  if (/입국|귀국|도착\s*마중|마중/.test(txt) && !/출국|탑승|귀국\s*편|출발\s*편/.test(txt)) return false;
  return domesticText(txt);
}
function arriveBufferFor(s) {
  const base = Number(localStorage.getItem('bp_buffer_wait') !== null ? localStorage.getItem('bp_buffer_wait') : 10);
  const b = Number.isFinite(base) ? base : 10;
  if (isDepartureSchedule(s)) return Math.max(b, AIRPORT_ARRIVE_MIN);
  return isDomesticFlight(s) ? Math.max(b, DOMESTIC_ARRIVE_MIN) : b;
}
// 동선 [메인 일정] 설명의 도착 문구
function arriveDescFor(s) {
  return isDepartureSchedule(s) ? '공항 도착 (국제선 수속 여유)' : isDomesticFlight(s) ? '공항 도착 (국내선 수속 여유)' : '현장 도착 완료';
}
window.arriveBufferFor = arriveBufferFor;
// 대표 결정(12-26): 잠잘 시간 경고 — 같은 매니저의 앞 일정 끝 → 이 일정 기상, 이 일정 끝 → 다음 일정 기상이 5시간 안이면 한 줄
//  (이어서 출발이라 기상이 없는 일정은 뺌. 앞 일정은 끝난 시각 기준이라 복귀 이동 시간은 안 셈)
const SLEEP_SHORT_MIN = 300;
function sleepGapNote(s, list) {
  try {
    if (!s || !s.date || !s.startTime) return '';
    const hm = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
    const at = (date, min) => { const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || '')); return d ? new Date(+d[1], +d[2] - 1, +d[3], 0, min).getTime() : NaN; };
    const endAt = (x) => { const st = hm(x.startTime), en = hm(x.endTime); return Number.isFinite(en) ? at(x.date, en + (en < st ? 1440 : 0)) : NaN; };
    const wakeAt = (x) => {
      if (x.departure && typeof x.departure === 'object' && x.departure.chained) return NaN;
      const w = (Array.isArray(x.timeline) ? x.timeline : []).find(t => t && t.time && /^\[기상/.test(String(t.label || '')));
      if (!w) return NaN;
      const wm = hm(w.time), st = hm(x.startTime);
      return at(x.date, wm - (wm > st ? 1440 : 0));
    };
    const fmt = (min) => `${Math.floor(min / 60)}시간${min % 60 ? ' ' + (min % 60) + '분' : ''}`;
    const clock = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
    const day = (ms) => { const d = new Date(ms); return `${d.getMonth() + 1}/${d.getDate()}`; };
    const mine = (Array.isArray(list) ? list : []).filter(x => x && x.id !== s.id && s.managerId && x.managerId === s.managerId && !['취소', 'cancelled'].includes(x.status) && x.date && x.startTime);
    const out = [];
    const w = wakeAt(s);
    if (Number.isFinite(w)) {
      const prev = mine.map(x => ({ x, e: endAt(x) })).filter(o => Number.isFinite(o.e) && o.e <= w && w - o.e < 24 * 60 * 60000).sort((a, b) => b.e - a.e)[0];
      if (prev) { const g = Math.round((w - prev.e) / 60000); if (g < SLEEP_SHORT_MIN) out.push(`😴 잠잘 시간이 짧아요 · 앞 일정 '${prev.x.title}' ${day(prev.e)} ${clock(prev.e)} 끝 → 기상 ${day(w)} ${clock(w)} (${fmt(g)})`); }
    }
    const e = endAt(s);
    if (Number.isFinite(e)) {
      const next = mine.map(x => ({ x, w: wakeAt(x) })).filter(o => Number.isFinite(o.w) && o.w >= e && o.w - e < 24 * 60 * 60000).sort((a, b) => a.w - b.w)[0];
      if (next) { const g = Math.round((next.w - e) / 60000); if (g < SLEEP_SHORT_MIN) out.push(`😴 잠잘 시간이 짧아요 · 이 일정 ${day(e)} ${clock(e)} 끝 → 다음 일정 '${next.x.title}' 기상 ${day(next.w)} ${clock(next.w)} (${fmt(g)})`); }
    }
    return out.join('\n');
  } catch (err) { return ''; }
}
window.sleepGapNote = sleepGapNote;
window.isDepartureSchedule = isDepartureSchedule;
window.isDomesticFlight = isDomesticFlight;
window.arriveDescFor = arriveDescFor;

// 같은 날 앞 일정 현장에서 이어서 출발하는 일정(11-18): 앞 일정이 끝나기 전에는 나갈 수 없음 (11-19 점검 R6b)
//  출발 = max(계산 출발, 앞 일정 끝). 그래서 늦으면 [현장 이동] 설명에 '몇 분 늦음'을 붙이고 schedule.chainLateMin 에 남김
function chainPrevEndMin(schedule, list) {
  const dep = schedule && schedule.departure;
  if (!dep || typeof dep !== 'object' || !dep.chained || !dep.fromScheduleId) return null;
  const prev = (Array.isArray(list) ? list : []).find(x => x && x.id === dep.fromScheduleId);
  if (!prev || ['취소', 'cancelled'].includes(prev.status)) return null;
  const m = /^(\d{1,2}):(\d{2})/.exec(String(prev.endTime || ''));
  if (!m) return null;
  let v = (+m[1]) * 60 + (+m[2]);
  if (prev.startTime && String(prev.endTime) < String(prev.startTime)) v += 1440;   // 자정 넘겨 끝남
  return v;
}
function holdChainDepart(departMinutes, schedule, list, targetArriveMinutes, fmt) {
  const pe = chainPrevEndMin(schedule, list);
  if (schedule && typeof schedule === 'object') delete schedule.chainLateMin;
  if (pe == null || departMinutes >= pe) return { departMinutes, note: '' };
  const late = pe - departMinutes;
  if (schedule && typeof schedule === 'object') schedule.chainLateMin = late;
  return { departMinutes: pe, note: ` · 앞 일정 끝(${fmt(pe)}) 바로 출발 → 현장 도착 약 ${fmt(targetArriveMinutes + late)} (도착 목표 ${fmt(targetArriveMinutes)}보다 ${late}분 늦음)` };
}
window.holdChainDepart = holdChainDepart;

// 동선 '임시 계산'(실시간 교통 계산이 늦거나 실패했을 때)의 이동 시간 (12-08)
//  예전엔 무조건 35분 → 서울→부산도 35분으로 나옴. 주소에 적힌 시·도가 다르면 거리로 대략 잡음
const RP_REGION_CENTER = [
  [/서울/, 37.566, 126.978], [/인천공항|영종/, 37.460, 126.440], [/인천/, 37.456, 126.705],
  [/경기|수원|성남|분당|판교|용인|고양|일산|파주|김포|부천|안양|화성|평택|남양주|하남|의정부|광명|안산|시흥/, 37.40, 127.10],
  [/부산|해운대|벡스코/, 35.180, 129.075], [/대구/, 35.871, 128.601], [/광주/, 35.160, 126.851], [/대전/, 36.350, 127.385],
  [/울산/, 35.539, 129.311], [/세종/, 36.480, 127.289], [/강원|춘천|강릉|원주|속초|평창/, 37.70, 128.30],
  [/충북|충청북도|청주|충주/, 36.64, 127.49], [/충남|충청남도|천안|아산|공주|보령/, 36.66, 126.67],
  [/전북|전라북도|전주|군산|익산/, 35.82, 127.15], [/전남|전라남도|여수|순천|목포/, 34.82, 126.90],
  [/경북|경상북도|포항|경주|안동|구미/, 36.20, 128.90], [/경남|경상남도|창원|김해|진주|거제|통영/, 35.23, 128.68],
];
function roughRegionOf(text) {
  const t = String(text || '');
  for (const [re, lat, lng] of RP_REGION_CENTER) if (re.test(t)) return { lat, lng };
  return null;
}
function roughTravelMin(fromText, toText, fallback) {
  const a = roughRegionOf(fromText), b = roughRegionOf(toText);
  if (!a || !b || (a.lat === b.lat && a.lng === b.lng)) return { minutes: fallback, rough: !(a && b) };
  const rad = Math.PI / 180, h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  const km = 2 * 6371 * Math.asin(Math.sqrt(h)) * 1.3;
  if (km < 60) return { minutes: fallback, rough: true };   // 수도권 안(서울↔경기 등)은 그대로
  return { minutes: Math.max(fallback, Math.round(km / 80 * 60) + 15), rough: true };
}
window.roughTravelMin = roughTravelMin;

// 장거리 휴게소 (12-08): 운전 2시간마다 15분 (버스·화물차 '2시간 운전 뒤 15분 휴식' 기준)
//  2시간 딱 맞으면 0번, 2시간 1분~4시간이면 1번, 4시간 1분~6시간이면 2번 (서버 아침 재계산 reminders/logic.ts 와 같은 규칙)
function restStopMin(travelMin) {
  const unit = 15;
  const n = Math.floor((Math.round(Number(travelMin) || 0) - 1) / 120);
  return n > 0 ? n * unit : 0;
}
window.restStopMin = restStopMin;

// 분 → '4시간 52분' (60분 미만은 '35분') · 동선 설명의 '약 N분'을 화면에서만 바꿔 보여 줌 (12-08)
function fmtMinKo(n) {
  n = Math.round(Number(n) || 0);
  if (n < 60) return n + '분';
  const h = Math.floor(n / 60), m = n % 60;
  return m ? `${h}시간 ${m}분` : `${h}시간`;
}
function fmtTravelDesc(t) {
  return String(t || '').replace(/(약\s*)(\d+)분(?!\s*전)/g, (all, pre, n) => Number(n) >= 60 ? pre + fmtMinKo(n) : all)
    .replace(/·\s*[^·]*?도착 기준 교통 예측/g, '· 그날 교통 예측');   // 예전 긴 문구 '12/12(토) 12:20 도착 기준 교통 예측' → 짧게 (12-08)
}
window.fmtMinKo = fmtMinKo;
window.fmtTravelDesc = fmtTravelDesc;

// 같은 장소인지 (도로명 + 번지로 비교: '테헤란로 152', 'APEC로 55') — 12-09
function placeKeyOf(t) {
  const m = /([가-힣A-Za-z0-9]+(?:로|길))\s*(\d+(?:-\d+)?)/.exec(String(t || ''));
  return m ? m[1] + m[2] : '';
}
function samePlace(a, b) { const x = placeKeyOf(a), y = placeKeyOf(b); return !!x && x === y; }
window.samePlace = samePlace;

// 일정 끝 단계 — 일정 종류에 맞는 문구 (예전엔 모든 일정이 '협찬 의상 수거…') — 12-09
function wrapStepFor(schedule, all) {
  const t = `${schedule.title || ''} ${schedule.location || ''}`;
  const cat = String(schedule.category || '');
  // 12/27 실무 일정 점검: '출국 전 공연 회의'(사옥)까지 '출국 배웅 후 복귀'가 되던 것 → 실제 출국(공항) 일정만
  if ((typeof isDepartureSchedule === 'function' && isDepartureSchedule(schedule)) || (/출국/.test(t) && !/출국\s*(전|준비|앞)/.test(t) && /공항|터미널|airport/i.test(t))) return { label: '[현장 철수] 출국 배웅 후 복귀', desc: '수속·출국 확인 후 사옥/숙소로 복귀' };
  if (/입국|귀국|마중/.test(t)) return { label: '[현장 철수] 아티스트 픽업 후 이동', desc: '입국장에서 만나 숙소로 이동' };
  if (/국내선|탑승/.test(t)) return { label: '[현장 철수] 탑승 완료', desc: '도착 공항에서 다음 일정으로 이동' };
  // 같은 아티스트가 그날 뒤에 일정이 더 있으면 '복귀'가 아니라 다음 일정 준비 (12-10: 리허설 → 공연, 공연 → 호텔)
  const aid = schedule.artistId;
  const next = (aid && aid !== 'ALL' && Array.isArray(all)) ? all.filter(o => o && o.id !== schedule.id && o.date === schedule.date && o.artistId === aid
    && !['취소', 'cancelled'].includes(o.status) && String(o.startTime || '') > String(schedule.startTime || ''))
    .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)))[0] : null;
  if (next) {
    const nt = String(next.startTime || '').slice(0, 5);
    const nn = String(next.title || '').slice(0, 24);
    const same = samePlace(`${schedule.locationAddress || ''} ${schedule.location || ''}`, `${next.locationAddress || ''} ${next.location || ''}`);
    return same ? { label: '[현장 철수] 같은 장소에서 다음 일정 대기', desc: `다음: ${nt} ${nn}` }
      : { label: '[현장 철수] 다음 일정으로 이동 준비', desc: `다음: ${nt} ${nn} · 의상·준비물 챙기기` };
  }
  if (/체크인|귀경|숙소 도착/.test(t)) return { label: '[현장 철수] 숙소 도착 · 휴식', desc: '다음 일정 전까지 휴식' };
  if ((cat === 'meeting' && !/팬미팅/.test(t)) || /회의|(^|[^팬])미팅|송년회/.test(t)) return { label: '[현장 철수] 일정 종료', desc: '종료 후 다음 일정 또는 복귀' };
  // 12/27 실무 일정 점검: 연습·녹음·팬사인회·라디오에 '협찬 의상 수거'가 붙던 것 → 종류에 맞게
  if (cat === 'recording' || /연습|레슨|녹음|런스루|합주/.test(t)) return { label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '연습복·개인 짐 챙겨 숙소/사옥 복귀' };
  if (cat === 'fansign' || /팬사인|팬싸|팬미팅/.test(t)) return { label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '팬 선물·편지 수거, 준비물 점검 후 숙소/사옥 복귀' };
  if (/라디오|인터뷰/.test(t)) return { label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '준비물 점검 후 숙소/사옥 복귀' };
  return { label: '[현장 철수] 일정 종료 및 복귀 이동', desc: '협찬 의상 수거, 준비물 점검 후 숙소/사옥 복귀' };
}
window.wrapStepFor = wrapStepFor;

// 동선 맨 앞에 '기상·준비' 단계 (첫 출발 시각 - 준비 시간, 기본 60분 · 0이면 넣지 않음)
function addWakeStep(timeline, schedule, all) {
  try {
    // 같은 날 앞 일정 현장에서 이어서 출발하는 일정은 이미 깨어 있으니 기상 단계 없음 (11-18)
    if (schedule && schedule.departure && typeof schedule.departure === 'object' && schedule.departure.chained) return timeline;
    // 같은 아티스트가 그날 더 이른 일정이 있으면 이미 움직이는 중 → 기상 단계 없음 (12-09: 비행기 안에서 '기상' 나오던 것)
    const aid = schedule && schedule.artistId;
    if (aid && aid !== 'ALL' && Array.isArray(all) && all.some(o => o && o.id !== schedule.id && o.date === schedule.date && o.artistId === aid
      && !['취소', 'cancelled'].includes(o.status) && String(o.startTime || '') < String(schedule.startTime || ''))) return timeline;
    // 출발지가 곧 현장이면 (사옥에서 사옥 회의) 준비 단계도 없음
    if (Array.isArray(timeline) && timeline.length && /^\[메인/.test(timeline[0].label || '')) return timeline;
    if (!Array.isArray(timeline) || !timeline.length || timeline.some(s => /^\[기상/.test(s.label || ''))) return timeline;
    const prep = Number(localStorage.getItem('bp_buffer_prep') ?? 60);
    if (!(prep > 0)) return timeline;
    const first = timeline[0];
    const m = /^(\d{1,2}):(\d{2})/.exec(first.time || '');
    if (!m) return timeline;
    const min = (+m[1]) * 60 + (+m[2]) + (Number(first.dayOffset) || 0) * 1440 - prep;
    const v = ((min % 1440) + 1440) % 1440;
    timeline.unshift({
      time: `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`, dayOffset: Math.floor(min / 1440),
      label: (v >= 660 && v < 1320) ? '[기상·준비] 출발 준비' : '[기상·준비] 기상 및 외출 준비',   // 오전 11시~밤 10시는 '기상'이 어색해서 (12-09)
      desc: `첫 출발(${first.time}) ${prep}분 전 · 준비 시간은 내 정보에서 바꿀 수 있어요`, done: false,
    });
  } catch (e) { }
  return timeline;
}

// 기본 회사 구독 정보 (월 10만 / 기본 2인 포함 + 1인당 월 2만 추가)
const DEFAULT_SUBSCRIPTION = {
  get companyName() { return localStorage.getItem('bp_company_name') || '우리 회사'; },
  get ceoName() { return localStorage.getItem('bp_user_name') || '대표자'; },
  bizNumber: '-',
  planName: '기업 기본',
  baseFee: 100000,          // 기본 월 10만 원
  baseSlots: 2,             // 기본 2명 포함
  additionalSlotFee: 20000, // 추가 1인당 월 2만 원
  additionalSlots: 0,       // 추가 슬롯 수
  paymentDate: '매월 25일',
  paymentMethod: '카드 자동결제',
  status: 'active'
};

// CEO 브리핑용 초기 아티스트 데이터 세팅
const DEFAULT_ARTISTS = [
  {
    id: 'art_1', name: '루나스 (LUNAS)', type: '아이돌/걸그룹', members: 4, memberList: ['아린', '지수', '민아', '수연'], icon: 'star', color: '#ec4899', emoji: '🌟', status: '활동중',
    care: "멤버 '아린' 복숭아/생갑각류 알러지 주의 · 아아 4잔(얼음많이) · 카니발 1호차 암막커튼",
    careInfo: "멤버 '아린' 복숭아/생갑각류 알러지 주의 · 아아 4잔(얼음많이) · 카니발 1호차 암막커튼",
    care_info: {
      allergies: "멤버 '아린' 복숭아, 생갑각류 알러지 (절대 주의), 대기실 24도 유지",
      beverages: "아이스 아메리카노 4잔(얼음 많이), 샐러드 팩(드레싱 따로), 도라지배즙",
      vehicle_pref: "카니발 하이리무진 1호차, 전 좌석 암막 커튼, 방향제 제거",
      emergency: "응급처치 키트 2호차 트렁크 보관, 공항 출입국 사설 경호팀 밀착",
      contacts: "헤어(제니): 010-1234-5678, 메이크업(수진): 010-2345-6789"
    }
  },
  {
    id: 'art_2', name: '에이펙스 (APEX)', type: '보이그룹', members: 7, memberList: ['도윤', '준혁', '태민', '시우', '하진', '진우', '민혁'], icon: 'zap', color: '#3b82f6', emoji: '🔥', status: '활동중',
    care: "다이어트/일반 분리 배식 · 제로콜라 상시 비치 · 무릎 테이핑 파스 및 얼음주머니",
    careInfo: "다이어트/일반 분리 배식 · 제로콜라 상시 비치 · 무릎 테이핑 파스 및 얼음주머니",
    care_info: {
      allergies: "식사 시 멤버별 다이어트/일반 식단 분리 배식, 인이어 장비 파손 주의",
      beverages: "제로 콜라 1박스 상시 비치, 에너지 드링크, 닭가슴살 고단백 도시락",
      vehicle_pref: "1호차(보컬), 2호차(퍼포먼스) 분산 탑승. 에어컨 강하게(20도)",
      emergency: "무릎 테이핑용 파스, 근육 이완제, 얼음주머니 준비",
      contacts: "경호팀장(최강철): 010-9999-8888"
    }
  },
  {
    id: 'art_3', name: '차은호', type: '배우', members: 1, memberList: ['차은호'], icon: 'film', color: '#8b5cf6', emoji: '🎬', status: '활동중',
    care: "햇빛 알레르기 미세(암막 우산 필수) · 따뜻한 디카페인 커피 · G90 VIP 핀조명",
    careInfo: "햇빛 알레르기 미세(암막 우산 필수) · 따뜻한 디카페인 커피 · G90 VIP 핀조명",
    care_info: {
      allergies: "햇빛 알레르기 미세 있음(야외 촬영 시 암막 우산 필수), 향수 금지",
      beverages: "따뜻한 디카페인 커피, 페리에 탄산수, 과일 도시락",
      vehicle_pref: "제네시스 G90 (조수석 뒤 VIP석), 대본 암기용 핀조명 세팅",
      emergency: "인공눈물 상시 구비, 야외 촬영용 핫팩/미니 선풍기(계절별)",
      contacts: "스타일리스트(이유미): 010-7777-6666"
    }
  },
  {
    id: 'art_4', name: '유나 (YUNA)', type: '솔로가수', members: 1, memberList: ['유나'], icon: 'mic', color: '#f59e0b', emoji: '🎤', status: '활동중',
    care: "에어컨 직바람 금지 (목 보호) · 미온수 및 프로폴리스 캔디 · 차량/대기실 가습기",
    careInfo: "에어컨 직바람 금지 (목 보호) · 미온수 및 프로폴리스 캔디 · 차량/대기실 가습기",
    care_info: {
      allergies: "에어컨 직바람 금지 (목 보호), 대기실 가습기 필수 세팅",
      beverages: "미온수, 프로폴리스 캔디, 샌드위치 (에그마요 선호)",
      vehicle_pref: "조수석 선호, 차량 내 가습기 가동",
      emergency: "목 보호용 스프레이, 소화제 상시 구비",
      contacts: "안무팀장(박제이): 010-1111-2222"
    }
  },
  {
    id: 'art_5', name: '사운드웨이브 (SOUNDWAVE)', type: '밴드/라이브', members: 4, memberList: ['로이', '찬', '민서', '현우'], icon: 'music', color: '#10b981', emoji: '🎸', status: '활동중',
    care: "견과류 알러지(현우) · 모니터 스피커 볼륨 체크 · 이온음료 2박스 · 악기 수납 트레이",
    careInfo: "견과류 알러지(현우) · 모니터 스피커 볼륨 체크 · 이온음료 2박스 · 악기 수납 트레이",
    care_info: {
      allergies: "견과류 알러지(현우), 무대 위 모니터 스피커 볼륨 체크 필수",
      beverages: "이온음료 2박스, 바나나 및 에너지바, 생수 30병",
      vehicle_pref: "스타리아 라운지 (악기/앰프/이펙터 수납 전용 트레이 장착)",
      emergency: "기타 스트링 여분, 드럼 스틱 여분, 파스 및 테이핑",
      contacts: "음향 엔지니어(강동원): 010-3333-7777"
    }
  }
];

// 초기 매니저 및 임직원/스태프 풀
const DEFAULT_MANAGERS = [
  { id: 'mgr_ceo', name: '홍길동 대표이사', email: 'ceo@entplanner.com', phone: '010-1234-0001', role: 'hq_admin', title: '대표이사 / 총괄 CEO', color: '#4C57D6', assignedArtists: ['art_1', 'art_2', 'art_3', 'art_4', 'art_5'] },
  { id: 'mgr_1', name: '김태현 본부장', email: 'th.kim@entplanner.com', phone: '010-5555-1111', role: 'hq_admin', title: '매니지먼트 1본부장', color: '#3b82f6', assignedArtists: ['art_1', 'art_2'] },
  { id: 'mgr_2', name: '박진우 팀장', email: 'jw.park@entplanner.com', phone: '010-3333-2222', role: 'manager', title: '걸그룹 전담 치프 매니저', color: '#ec4899', assignedArtists: ['art_1'] },
  { id: 'mgr_3', name: '최현석 매니저', email: 'hs.choi@entplanner.com', phone: '010-7777-3333', role: 'manager', title: '보이그룹 2팀 로드 매니저', color: '#f59e0b', assignedArtists: ['art_2'] },
  { id: 'mgr_4', name: '이지은 실장', email: 'je.lee@entplanner.com', phone: '010-8888-4444', role: 'manager', title: '배우/드라마 전담 실장', color: '#8b5cf6', assignedArtists: ['art_3'] },
  { id: 'mgr_5', name: '정다원 매니저', email: 'dw.jung@entplanner.com', phone: '010-9999-5555', role: 'manager', title: '솔로/라이브 전담 매니저', color: '#10b981', assignedArtists: ['art_4', 'art_5'] }
];

// 초기 지원 차량 풀
const DEFAULT_VEHICLES = [
  { id: 'veh_1', name: '카니발 하이리무진 1호차', number: '12가 3456', type: '밴/리무진', seats: 7, driver: '박진우 팀장', defaultArtist: '루나스 (LUNAS)', status: '운행가능', notes: '전 좌석 암막 커튼, 공기청정기 완비' },
  { id: 'veh_2', name: '스타리아 라운지 2호차', number: '34나 7890', type: '밴', seats: 9, driver: '최현석 매니저', defaultArtist: '에이펙스 (APEX)', status: '운행가능', notes: '대형 트렁크, 인이어 랙 및 무대의상 수납' },
  { id: 'veh_3', name: '제네시스 G90 VIP 3호차', number: '56다 1234', type: '세단', seats: 4, driver: '이지은 실장', defaultArtist: '차은호', status: '운행가능', notes: 'VIP 전용 핀조명, 프라이버시 글라스' },
  { id: 'veh_4', name: '카니발 하이리무진 4호차', number: '78라 5678', type: '밴/리무진', seats: 7, driver: '정다원 매니저', defaultArtist: '유나 (YUNA)', status: '운행가능', notes: '차량 내 보컬용 가습 시스템 완비' },
  { id: 'veh_5', name: '벤츠 스프린터 투어 5호차', number: '90마 9999', type: '대형 밴', seats: 13, driver: '김태현 본부장', defaultArtist: '공용 (투어/행사)', status: '운행가능', notes: '전국 투어/대형 행사 스태프 전용 버스' }
];

// 일정 표준 카테고리 (8대 분류)
const SCHEDULE_CATEGORIES = {
  MUSIC_SHOW: { id: 'music_show', name: '음악방송 / 생방송', color: '#4C57D6', icon: '📺' },
  BROADCAST: { id: 'broadcast', name: '예능 / 라디오 / 인터뷰', color: '#3b82f6', icon: '🎙️' },
  SHOOTING: { id: 'shooting', name: '화보 / 촬영 / 광고', color: '#ec4899', icon: '📸' },
  EVENT: { id: 'event', name: '행사 / 콘서트 / 페스티벌', color: '#f59e0b', icon: '🎪' },
  FANSIGN: { id: 'fansign', name: '팬미팅 / 팬사인회', color: '#10b981', icon: '💌' },
  RECORDING: { id: 'recording', name: '녹음 / 안무레슨 / 연습', color: '#8b5cf6', icon: '🎵' },
  OVERSEAS: { id: 'overseas', name: '해외 투어 / 출국', color: '#0ea5e9', icon: '✈️' },
  MEETING: { id: 'meeting', name: '미팅 / 기획회의 / 기타', color: '#5B616E', icon: '💼' }
};

// 기본 데모 일정 생성 (2026년 10월 당월 오늘 일정 + 11월 메인 캘린더 기준 총 14건 완벽 동기화)
function getInitialMockSchedules() {
  const schedules = [
    // [10월 당월 일정 - 오늘 및 이번 주 현장 일정]
    // 0-1. 10월 25일 (일) - 오늘: 루나스 SBS 인기가요 생방송 & 팬미팅 (오늘 KPI 및 가동현황 즉시 연동)
    {
      id: 'sch_today_1',
      title: 'SBS 인기가요 생방송 & 컴백 기념 팬미팅',
      artistId: 'art_1',
      artistName: '루나스 (LUNAS)',
      category: 'music_show',
      date: '2026-10-25',
      startTime: '14:00',
      endTime: '18:30',
      managerId: 'mgr_2',
      managerName: '박진우 팀장',
      vehicleId: 'veh_1',
      vehicleName: '카니발 하이리무진 1호차 (12가 3456)',
      status: '진행중',
      location: '상암 SBS 프리즘타워 (서울 마포구 상암산로 82)',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '11:30',
        durationMin: 90,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '청담동 아티스트 숙소', time: '11:00' },
      outfit: '스페셜 핑크/실버 글리터 무대의상 + 인이어 4세트',
      supplies: '응원봉 배터리, 생수 30병, 대기실 비상 구급키트',
      notes: '오늘 생방송 15:50 ON-AIR. 사전녹화 모니터링 완료 및 본방 대기.'
    },
    // 0-2. 10월 26일 (월) - 차은호 드라마 스튜디오 촬영
    {
      id: 'sch_oct_26',
      title: 'tvN 드라마 <하늘의 별> 세트장 메인 촬영',
      artistId: 'art_3',
      artistName: '차은호',
      category: 'shooting',
      date: '2026-10-26',
      startTime: '09:00',
      endTime: '18:00',
      managerId: 'mgr_4',
      managerName: '이지은 실장',
      vehicleId: 'veh_3',
      vehicleName: '제네시스 G90 VIP 3호차 (56다 1234)',
      status: '예정',
      location: '일산 CJ ENM 스튜디오 (경기 고양시 일산동구)',
      shop: {
        needed: true,
        name: '청담 알루(ALUU) 본점',
        time: '07:30',
        durationMin: 60,
        address: '서울 강남구 도산대로75길 17'
      },
      departure: { place: '자택 픽업', time: '07:00' },
      outfit: '극중 수트 및 캐주얼 코트 2벌',
      supplies: '대본집 3~4권, 디카페인 온커피 텀블러',
      notes: '스튜디오 실내 세트 촬영 10:00부터 슛 들어가요.'
    },
    // [11월 메인 일정 - 12건 컴백 및 활동 풀 캘린더]
    // 1. 11월 2일 (월) - 유나 신곡 녹음 및 믹싱
    {
      id: 'sch_109',
      title: '정규 2집 타이틀곡 보컬 메인 레코딩',
      artistId: 'art_4',
      artistName: '유나 (YUNA)',
      category: 'recording',
      date: '2026-11-02',
      startTime: '13:00',
      endTime: '19:00',
      managerId: 'mgr_5',
      managerName: '정다원 매니저',
      vehicleId: 'veh_4',
      vehicleName: '카니발 하이리무진 4호차 (78라 5678)',
      status: '예정',
      location: '청담 엔터 사옥 B1 메인 레코딩 스튜디오',
      shop: { needed: false },
      departure: { place: '자택 픽업', time: '12:15' },
      outfit: '편안한 트레이닝복',
      supplies: '악보 5부, 도라지배즙, 가습기 2대, 보컬 마이크 소독제',
      notes: '해외 유명 프로듀서 화상 미팅 및 보컬 디렉팅 동시 진행.'
    },
    // 2. 11월 3일 (화) - 사옥 전체 아티스트 & 매니지먼트 정기 기획회의
    {
      id: 'sch_110',
      title: '2026 Q4 아티스트 활동 계획 및 컴백 로드맵 총괄회의',
      artistId: 'ALL',
      artistIds: ['art_1', 'art_2', 'art_3', 'art_4', 'art_5'],
      artistName: '전체 아티스트 (전원)',
      category: 'meeting',
      date: '2026-11-03',
      startTime: '15:00',
      endTime: '18:00',
      managerId: 'mgr_ceo',
      managerName: '공진문 대표이사',
      vehicleId: 'veh_5',
      vehicleName: '벤츠 스프린터 투어 5호차 (90마 9999)',
      status: '예정',
      location: '청담 사옥 9층 대회의실 & 임원실',
      shop: { needed: false },
      departure: { place: '사옥 집결', time: '14:30' },
      outfit: '자율 비즈니스 캐주얼',
      supplies: '각 팀별 분기 실적 보고서, 빔프로젝터, 다과 세트',
      notes: '전체 매니지먼트 본부 및 프로덕션 팀 필수 참석.'
    },
    // 3. 11월 5일 (목) - 에이펙스 대면 팬사인회
    {
      id: 'sch_105',
      title: '2026 Q4 아티스트 활동 팬미팅 및 100인 대면 팬사인회',
      artistId: 'art_2',
      artistName: '에이펙스 (APEX)',
      category: 'fansign',
      date: '2026-11-05',
      startTime: '14:00',
      endTime: '18:00',
      managerId: 'mgr_3',
      managerName: '최현석 매니저',
      vehicleId: 'veh_2',
      vehicleName: '스타리아 라운지 2호차 (34나 7890)',
      status: '예정',
      location: '코엑스 D홀 3층 오디토리움 (서울 강남구 영동대로 513)',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '11:45',
        durationMin: 90,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '논현동 숙소 픽업', time: '11:15' },
      outfit: '스쿨룩 콘셉트 셔츠 & 타이 착장',
      supplies: '사인용 유성 네임펜 100자루, 포스트잇, 경호팀 무전기 6대, 팬레터 수거함 5개',
      notes: '사전 팬 100명 명단 대조 및 선물 검수 필수. 경호팀 4인 현장 배치.'
    },
    // 4. 11월 8일 (일) - 루나스 KBS 뮤직뱅크 생방송 & 컴백 인터뷰
    {
      id: 'sch_100',
      title: 'KBS 뮤직뱅크 생방송 & 컴백 인터뷰',
      artistId: 'art_1',
      artistName: '루나스 (LUNAS)',
      category: 'music_show',
      date: '2026-11-08',
      startTime: '09:00',
      endTime: '18:30',
      managerId: 'mgr_2',
      managerName: '박진우 팀장',
      vehicleId: 'veh_1',
      vehicleName: '카니발 하이리무진 1호차 (12가 3456)',
      status: '완료',
      location: '여의도 KBS 신관공개홀 (서울 영등포구 여의서로 43)',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '06:30',
        durationMin: 90,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '청담동 숙소', time: '06:00' },
      outfit: '뮤직뱅크 스페셜 블루 실크 무대의상',
      supplies: '사인 앨범, 대기실 간식 30인분, 비상약품',
      notes: '1위 수상 인터뷰 진행 완료. 앙코르 무대 성료.',
      timeline: [
        { time: '06:00', label: '숙소 픽업 출발', done: true },
        { time: '06:30', label: '정샘물 청담 샵 도착 & 스타일링', done: true },
        { time: '08:30', label: '여의도 KBS 신관 도착 및 대기실 입실', done: true },
        { time: '10:00', label: '카메라 리허설 및 사전녹화', done: true },
        { time: '13:00', label: '점심 식사 (여의도 원조 따로국밥)', done: true },
        { time: '17:00', label: '생방송 출연 및 1위 수상 트로피 수령', done: true },
        { time: '18:30', label: '일정 종료 및 사옥 복귀', done: true }
      ]
    },
    // 5. 11월 11일 (수) - 루나스 SBS 인기가요 생방송 & 사전녹화
    {
      id: 'sch_101',
      title: 'SBS 인기가요 생방송 & 사전녹화',
      artistId: 'art_1',
      artistName: '루나스 (LUNAS)',
      category: 'music_show',
      date: '2026-11-11',
      startTime: '07:30',
      endTime: '17:30',
      managerId: 'mgr_2',
      managerName: '박진우 팀장',
      vehicleId: 'veh_1',
      vehicleName: '카니발 하이리무진 1호차 (12가 3456)',
      status: '예정',
      location: '상암 SBS 프리즘타워 (서울 마포구 상암산로 82)',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '05:30',
        durationMin: 90,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '청담동 아티스트 숙소', time: '05:00' },
      outfit: '1번 메인 타이틀 무대의상 (글리터 핑크 & 블랙) + 인이어 4세트',
      supplies: '음료 20잔, 비상약품(진통제/테이핑), 인이어 배터리 여분, 사인 CD 50장',
      notes: '사전녹화 08:30 시작. 딜레이 없도록 07:15까지 방송국 대기실 입실 완료 필수.'
    },
    // 6. 11월 14일 (토) - 차은호 보그 화보 촬영
    {
      id: 'sch_102',
      title: '보그(VOGUE) 매거진 커버 & 패션 화보',
      artistId: 'art_3',
      artistName: '차은호',
      category: 'shooting',
      date: '2026-11-14',
      startTime: '10:00',
      endTime: '18:00',
      managerId: 'mgr_4',
      managerName: '이지은 실장',
      vehicleId: 'veh_3',
      vehicleName: '제네시스 G90 VIP 3호차 (56다 1234)',
      status: '예정',
      location: '성수 복합스튜디오 에스팩토리 (서울 성동구 성수이로14길 14)',
      shop: {
        needed: true,
        name: '청담 알루(ALUU) 본점',
        time: '08:30',
        durationMin: 60,
        address: '서울 강남구 도산대로75길 17'
      },
      departure: { place: '자택 픽업 (성동구 옥수동)', time: '08:00' },
      outfit: '2026 F/W 명품 앰버서더 룩 4착장 (의상팀 픽업 완료)',
      supplies: '스팀 다리미, 헤어 픽서, 따뜻한 디카페인 커피, 대본집',
      notes: '자연광 루프탑 촬영 14시 예정. 햇빛 알레르기 대비 암막 우산 필수 지참.'
    },
    // 7. 11월 15일 (일) - 유나 라디오 생방송
    {
      id: 'sch_103',
      title: 'SBS 파워FM 영스트리트 게스트 생방송',
      artistId: 'art_4',
      artistName: '유나 (YUNA)',
      category: 'broadcast',
      date: '2026-11-15',
      startTime: '20:00',
      endTime: '22:00',
      managerId: 'mgr_5',
      managerName: '정다원 매니저',
      vehicleId: 'veh_4',
      vehicleName: '카니발 하이리무진 4호차 (78라 5678)',
      status: '예정',
      location: '목동 SBS 방송센터 1층 오픈스튜디오 (서울 양천구 목동서로 161)',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '18:00',
        durationMin: 60,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '청담 사옥 3층 녹음실', time: '17:30' },
      outfit: '내추럴 캐주얼 니트 & 슬랙스 (보이는 라디오)',
      supplies: '신곡 음원 CD, 프로폴리스 목 스프레이, 미온수 텀블러',
      notes: '라이브 코너 2곡 포함 (어쿠스틱 버전 건반 반주 체크). 목 보호 주의.'
    },
    // 8. 11월 16일 (월) - 루나스 글로벌 브랜드 앰버서더 극비 체결 미팅
    {
      id: 'sch_104',
      title: '🔒 글로벌 명품 브랜드 앰버서더 극비 체결 미팅',
      artistId: 'art_1',
      artistName: '루나스 (LUNAS)',
      category: 'meeting',
      date: '2026-11-16',
      startTime: '19:30',
      endTime: '21:30',
      managerId: 'mgr_ceo',
      managerName: '공진문 대표이사',
      vehicleId: 'veh_3',
      vehicleName: '제네시스 G90 VIP 3호차 (56다 1234)',
      status: '예정',
      location: '조선팰리스 서울 강남 VIP 프라이빗 다이닝',
      isSecret: true,
      secretLevel: 'confidential',
      shop: { needed: false },
      departure: { place: '상암 SBS 프리즘타워', time: '18:00' },
      outfit: '포멀 비즈니스 수트',
      supplies: '브랜드 제안서 5부, 전속계약 법률 검토안',
      notes: '🔒 [엠바고/극비 보안] 대표이사 및 총괄본부장 외 비공개. 사진 촬영 및 SNS 업로드 일체 엄금.'
    },
    // 9. 11월 17일 (화) - 사운드웨이브 락 페스티벌
    {
      id: 'sch_106',
      title: '그랜드 민트 페스티벌(GMF) 메인스테이지 헤드라이너',
      artistId: 'art_5',
      artistName: '사운드웨이브 (SOUNDWAVE)',
      category: 'event',
      date: '2026-11-17',
      startTime: '17:00',
      endTime: '21:00',
      managerId: 'mgr_5',
      managerName: '정다원 매니저',
      vehicleId: 'veh_5',
      vehicleName: '벤츠 스프린터 투어 5호차 (90마 9999)',
      status: '예정',
      location: '올림픽공원 KSPO DOME & 88잔디마당 (서울 송파구 올림픽로 424)',
      shop: {
        needed: true,
        name: '청담 알루(ALUU) 본점',
        time: '13:00',
        durationMin: 90,
        address: '서울 강남구 도산대로75길 17'
      },
      departure: { place: '홍대 합주실', time: '12:30' },
      outfit: '빈티지 락시크 레더 재킷 & 커스텀 부츠',
      supplies: '악기 앰프/이펙터 풀세트, 드럼스틱 10조, 이온음료 3박스, 수건 20장',
      notes: '사운드 리허설 15:30 정시 진행. 인이어 모니터 밸런스 점검 필수.'
    },
    // 10. 11월 19일 (목) - 에이펙스 월드투어 출국
    {
      id: 'sch_107',
      title: '2026 APEX WORLD TOUR : TOKYO DOME 출국',
      artistId: 'art_2',
      artistName: '에이펙스 (APEX)',
      category: 'overseas',
      date: '2026-11-19',
      startTime: '08:00',
      endTime: '15:00',
      managerId: 'mgr_1',
      managerName: '김태현 본부장',
      vehicleId: 'veh_5',
      vehicleName: '벤츠 스프린터 투어 5호차 (90마 9999)',
      status: '예정',
      location: '인천국제공항 제2여객터미널 VIP 출국장 ➡️ 도쿄 하네다',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '06:00',
        durationMin: 60,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '논현동 숙소', time: '05:30' },
      outfit: '공항패션 (협찬 브랜드 럭셔리 캐주얼 룩)',
      supplies: '멤버 7인 여권/비자 원본, 수화물 25개 태그, 긴급 구급함, 공항 경호팀 배정표',
      notes: '출국 게이트 팬 밀집 예상. 인천공항 사설 경호팀 10명 풀가동 및 취재진 포토라인 구축.'
    },
    // 11. 11월 21일 (토) - 차은호 주연 드라마 첫 야외 로케이션 촬영
    {
      id: 'sch_108',
      title: 'tvN 토일드라마 <하늘의 별> 1~2회 야외 세트 촬영',
      artistId: 'art_3',
      artistName: '차은호',
      category: 'shooting',
      date: '2026-11-21',
      startTime: '06:00',
      endTime: '20:00',
      managerId: 'mgr_4',
      managerName: '이지은 실장',
      vehicleId: 'veh_3',
      vehicleName: '제네시스 G90 VIP 3호차 (56다 1234)',
      status: '예정',
      location: '파주 스튜디오 프리즘 & 탄현 야외세트장 (경기 파주시 탄현면 갈현리)',
      shop: {
        needed: true,
        name: '순수 청담본점',
        time: '04:30',
        durationMin: 60,
        address: '서울 강남구 도산대로 123'
      },
      departure: { place: '자택 픽업', time: '04:00' },
      outfit: '드라마 극중 의상 3세트 + 방한/보온 의류',
      supplies: '대본 1~4권, 이동식 난로/핫팩, 인공눈물, 스태프 커피차 100잔 쿠폰',
      notes: '새벽부터 야외 촬영 진행. 탄현 세트장 기사식당 아침 식사 예약 완료.'
    },
    // 12. 11월 24일 (화) - 루나스 글로벌 팬미팅 콘서트 라이브 투어
    {
      id: 'sch_111',
      title: '2026 LUNAS FANMEETING & CONCERT LIVE TOUR',
      artistId: 'art_1',
      artistName: '루나스 (LUNAS)',
      category: 'event',
      date: '2026-11-24',
      startTime: '16:00',
      endTime: '21:00',
      managerId: 'mgr_2',
      managerName: '박진우 팀장',
      vehicleId: 'veh_1',
      vehicleName: '카니발 하이리무진 1호차 (12가 3456)',
      status: '예정',
      location: '올림픽공원 올림픽홀 메인 스테이지',
      shop: {
        needed: true,
        name: '정샘물 청담본점',
        time: '12:00',
        durationMin: 90,
        address: '서울 강남구 압구정로79길 19'
      },
      departure: { place: '청담동 아티스트 숙소', time: '11:30' },
      outfit: '콘서트 오프닝 의상 및 팬미팅 굿즈 티셔츠',
      supplies: '인이어 4세트, 사인볼 100개, 비상 구급함, 음료 30잔',
      notes: '오후 2시 무대 리허설 정시 시작. 팬 입장 15시.'
    }
  ];

  // 자동으로 타임라인이 없는 데이터는 역산 로직을 태움 (사전대기 버퍼 + 이동 버퍼 연동)
  const generateAutoTimelineFn = (schedule) => {
    const timeline = [];
    const mainStartTime = schedule.startTime || '10:00';
    const [startH, startM] = mainStartTime.split(':').map(Number);
    const startMinutes = (Number.isFinite(startH) ? startH : 10) * 60 + (Number.isFinite(startM) ? startM : 0);   // 0시(자정)도 그대로

    const waitBuffer = arriveBufferFor(schedule);
    const travelBuffer = Number(localStorage.getItem('bp_buffer_travel') !== null ? localStorage.getItem('bp_buffer_travel') : 10);

    const fmt = (min) => {
      const positiveMin = ((min % 1440) + 1440) % 1440;
      const h = Math.floor(positiveMin / 60);
      const m = positiveMin % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const targetArriveMinutes = startMinutes - waitBuffer;

    if (schedule.shop && schedule.shop.needed) {
      const defaultShopMin = Number(localStorage.getItem('bp_buffer_shop') || 90);
      const shopDuration = Number(schedule.shop.durationMin) || defaultShopMin;
      const travelShopToMain = 20;
      const restShopToMain = restStopMin(travelShopToMain);
      const totalShopToMain = travelShopToMain + travelBuffer + restShopToMain;
      const shopDepartMinutes = targetArriveMinutes - totalShopToMain;
      const shopArriveMinutes = shopDepartMinutes - shopDuration;
      const travelDepartToShop = 15;
      const restDepartToShop = restStopMin(travelDepartToShop);
      const totalDepartToShop = travelDepartToShop + travelBuffer + restDepartToShop;
      const departMinutes = shopArriveMinutes - totalDepartToShop;

      timeline.push({
        time: fmt(departMinutes), dayOffset: Math.floor((departMinutes) / 1440),
        label: `[픽업 출발] ${schedule.departure?.place || '숙소'} 픽업 및 출발`,
        desc: `이동 약 ${travelDepartToShop}분 + 버퍼 ${travelBuffer}분${restDepartToShop ? ` + 휴게소 ${restDepartToShop}분` : ''} 배정 (예상 소요 약 ${travelDepartToShop + travelBuffer + restDepartToShop}분)`,
        done: false
      });
      timeline.push({
        time: fmt(shopArriveMinutes), dayOffset: Math.floor((shopArriveMinutes) / 1440),
        label: `[헤어·메이크업] ${schedule.shop.name || '헤메샵'} 도착 및 스타일링`,
        desc: `소요시간 약 ${shopDuration}분 (${schedule.shop.address || ''})`,
        done: false
      });
      timeline.push({
        time: fmt(shopDepartMinutes), dayOffset: Math.floor((shopDepartMinutes) / 1440),
        label: `[현장 이동] 현장(${schedule.location || '행사장'})으로 출발`,
        desc: `이동 약 ${travelShopToMain}분 + 버퍼 ${travelBuffer}분${restShopToMain ? ` + 휴게소 ${restShopToMain}분` : ''} 배정 (예상 소요 약 ${travelShopToMain + travelBuffer + restShopToMain}분)`,
        done: false
      });
    } else {
      const travelDepartToMain = 35;
      const restDepartToMain = restStopMin(travelDepartToMain);
      const totalDepartToMain = travelDepartToMain + travelBuffer + restDepartToMain;
      const departMinutes = targetArriveMinutes - totalDepartToMain;

      timeline.push({
        time: fmt(departMinutes), dayOffset: Math.floor((departMinutes) / 1440),
        label: `[현장 이동] ${schedule.departure?.place || '출발지'} 출발 및 이동`,
        desc: `이동 약 ${travelDepartToMain}분 + 버퍼 ${travelBuffer}분${restDepartToMain ? ` + 휴게소 ${restDepartToMain}분` : ''} 배정 (예상 소요 약 ${travelDepartToMain + travelBuffer + restDepartToMain}분)`,
        done: false
      });
    }

    timeline.push({
      time: schedule.startTime, dayOffset: 0,
      label: `[메인 일정] ${schedule.title}`,
      desc: `장소: ${schedule.location || '현장'} / ${waitBuffer}분 전(${fmt(targetArriveMinutes)}) ${arriveDescFor(schedule)} 후 정시 시작`,
      done: false
    });
    if (schedule.endTime) {
      timeline.push({
        time: schedule.endTime, dayOffset: (String(schedule.endTime) < String(schedule.startTime) ? 1 : 0),
        label: wrapStepFor(schedule, (this && typeof this.getSchedules === 'function') ? this.getSchedules() : []).label,
        desc: wrapStepFor(schedule, (this && typeof this.getSchedules === 'function') ? this.getSchedules() : []).desc,
        done: false
      });
    }
    return addWakeStep(timeline, schedule);
  };

  return schedules.map(sch => {
    if (!sch.timeline || sch.timeline.length === 0) {
      sch.timeline = generateAutoTimelineFn(sch);
    }
    return sch;
  });
}

class HQDataStore {
  constructor() {
    this.HQ_NOTICE_KEY = 'HQ_NOTIFICATIONS_V2';
    this.initStorage();
    this._purgeLocalDemo();
    this.broadcast = new BroadcastChannel('HQ_PLANNER_CHANNEL');
    this.syncFromSupabase().catch(() => { }); // failures are published via hq-store-change
    this._startAutoSync();
  }

  // ── 자동 동기화: 화면이 켜져 있는 동안 1분마다, 앱으로 돌아올 때, 실시간 변경 알림이 올 때 ──
  //    1) 보내지 못한 변경을 다시 보내고  2) 서버 내용을 다시 받아 이 기기를 서버와 맞춘다
  _startAutoSync() {
    if (this._autoSyncStarted || typeof window === 'undefined') return;
    this._autoSyncStarted = true;
    this.refreshBilling();
    setInterval(() => { if (!document.hidden) this.refreshBilling(); }, 10 * 60000);
    setInterval(() => { if (!document.hidden) this.requestSync(0); }, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.requestSync(300); });
    window.addEventListener('focus', () => this.requestSync(300));
  }

  requestSync(delay = 800) {
    clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => this._syncNow(), delay);
    return this._syncWaiter || (this._syncWaiter = new Promise(res => { this._syncResolve = res; }));
  }

  async _syncNow() {
    const done = (v) => { const r = this._syncResolve; this._syncWaiter = null; this._syncResolve = null; if (r) r(v); };
    if (!this._canFlushSchedules()) return done({ skipped: true });
    if (this._syncRunning) { this._syncAgain = true; return; }
    this._syncRunning = true;
    let result = { ok: true };
    try {
      if (this.getScheduleSyncState().pending) { try { await this.flushPendingSchedules(); } catch (e) { result.ok = false; } }
      try { await this.syncFromSupabase(); this.lastServerSyncAt = Date.now(); } catch (e) { result.ok = false; }
    } finally {
      this._syncRunning = false;
      this.notifyChange('SYNC_STATE', this.getScheduleSyncState());
      if (this._syncAgain) { this._syncAgain = false; this._syncTimer = setTimeout(() => this._syncNow(), 200); }
      else done(result);
    }
  }

  // ── 🔒 계정(아이디)별 독립 스토리지 네임스페이스 키 생성 (매니저는 본사 데이터 공유) ──
  getUserStorageKey(baseKey) {
    const rawEmail = (localStorage.getItem('admin_bp_user_email') || localStorage.getItem('bp_user_email') || window.SupabaseClient?.currentUser?.email || '').trim().toLowerCase();
    const role = localStorage.getItem('admin_bp_user_role') || localStorage.getItem('bp_user_role') || 'manager';

    // 매니저, 스태프, 본사 관리자(hq_admin)인 경우, 본사(CEO)의 데이터 저장소를 공유 참조
    if (role === 'manager' || role === 'staff' || role === 'hq_admin') {
      const targetCeoKey = `${baseKey}_ceo_kjm_ent_com`;
      if (localStorage.getItem(targetCeoKey)) return targetCeoKey;
      const legacyCeoKey = `${baseKey}_ceo_jm_ent_com`;
      if (localStorage.getItem(legacyCeoKey)) return legacyCeoKey;
      if (localStorage.getItem(baseKey)) return baseKey;
      return targetCeoKey;
    }

    if (!rawEmail) {
      const defaultCeoKey = `${baseKey}_ceo_kjm_ent_com`;
      if (localStorage.getItem(defaultCeoKey)) return defaultCeoKey;
      if (localStorage.getItem(baseKey)) return baseKey;
      return defaultCeoKey;
    }

    const safeKey = rawEmail.replace(/[^a-z0-9_]/g, '_');
    return `${baseKey}_${safeKey}`;
  }

  initStorage() {
    const rawEmail = (localStorage.getItem('admin_bp_user_email') || localStorage.getItem('bp_user_email') || window.SupabaseClient?.currentUser?.email || '').trim().toLowerCase();
    const artKey = this.getUserStorageKey(HQ_STORAGE_KEYS.ARTISTS);
    const mgrKey = this.getUserStorageKey(HQ_STORAGE_KEYS.MANAGERS);
    const vehKey = this.getUserStorageKey(HQ_STORAGE_KEYS.VEHICLES);
    const schKey = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    const subKey = this.getUserStorageKey(HQ_STORAGE_KEYS.SUBSCRIPTION);

    // 🔒 테스트 일정 및 목업 데이터는 CEO 및 KJM 엔터 계정에 폭넓게 적용
    const isTargetTestAccount = DEMO_ALLOWED && (rawEmail === 'ceo@kjm-ent.com' || !rawEmail || artKey.includes('kjm_ent'));   // 데모 데이터는 테스트 대표 계정에만

    // 헬퍼: 타깃 테스트 계정이 아닌 다른 계정은 빈 데이터로 시작
    const getInitialData = (legacyBaseKey, defaultData) => {
      try {
        const legacy = localStorage.getItem(legacyBaseKey);
        if (legacy) {
          const parsed = JSON.parse(legacy);
          if (Array.isArray(parsed) && parsed.length > 0 && isTargetTestAccount) return parsed;
        }
      } catch (e) { }
      if (isTargetTestAccount) {
        return defaultData;
      }
      return [];
    };

    if (localStorage.getItem(artKey) === null || (isTargetTestAccount && localStorage.getItem(artKey) === '[]')) {
      const initialArt = getInitialData(HQ_STORAGE_KEYS.ARTISTS, DEFAULT_ARTISTS);
      localStorage.setItem(artKey, JSON.stringify(initialArt));
      if (isTargetTestAccount) localStorage.setItem(HQ_STORAGE_KEYS.ARTISTS, JSON.stringify(initialArt));
    }
    if (localStorage.getItem(mgrKey) === null || (isTargetTestAccount && localStorage.getItem(mgrKey) === '[]')) {
      const initialMgr = getInitialData(HQ_STORAGE_KEYS.MANAGERS, DEFAULT_MANAGERS);
      localStorage.setItem(mgrKey, JSON.stringify(initialMgr));
      if (isTargetTestAccount) localStorage.setItem(HQ_STORAGE_KEYS.MANAGERS, JSON.stringify(initialMgr));
    }
    if (localStorage.getItem(vehKey) === null || (isTargetTestAccount && localStorage.getItem(vehKey) === '[]')) {
      const initialVeh = getInitialData(HQ_STORAGE_KEYS.VEHICLES, DEFAULT_VEHICLES);
      localStorage.setItem(vehKey, JSON.stringify(initialVeh));
      if (isTargetTestAccount) localStorage.setItem(HQ_STORAGE_KEYS.VEHICLES, JSON.stringify(initialVeh));
    }

    // 일정 데이터 초기화 및 구버전(11월 미포함) 자동 마이그레이션
    const existingRaw = localStorage.getItem(schKey);
    let needScheduleRefresh = false;
    if (!existingRaw || existingRaw === '[]' || existingRaw === 'null') {
      needScheduleRefresh = true;
    } else {
      try {
        const existingList = JSON.parse(existingRaw);
        if (!Array.isArray(existingList) || existingList.length === 0 || !existingList.some(s => s.date && s.date.startsWith('2026-11')) || localStorage.getItem('HQ_SCH_MIGRATED_V8') !== 'true') {
          needScheduleRefresh = true;
        }
      } catch (e) {
        needScheduleRefresh = true;
      }
    }

    if (needScheduleRefresh && isTargetTestAccount) {
      const initialSch = getInitialMockSchedules();
      localStorage.setItem(schKey, JSON.stringify(initialSch));
      localStorage.setItem(HQ_STORAGE_KEYS.SCHEDULES, JSON.stringify(initialSch));
      localStorage.setItem('HQ_SCH_MIGRATED_V8', 'true');
    }

    if (localStorage.getItem(subKey) === null) {
      localStorage.setItem(subKey, JSON.stringify(DEFAULT_SUBSCRIPTION));
      if (isTargetTestAccount) localStorage.setItem(HQ_STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(DEFAULT_SUBSCRIPTION));
    }
  }

  // ── 🏢 회사 구독 & 매니저 슬롯 (Seat) 관리 ──
  getSubscription() {
    try {
      const sub = JSON.parse(localStorage.getItem(this.getUserStorageKey(HQ_STORAGE_KEYS.SUBSCRIPTION))) || DEFAULT_SUBSCRIPTION;
      const managers = this.getManagers();
      // 매니저 수 실시간 계산 (총괄 hq_admin 제외 현장 매니저 수 카운트)
      const activeManagerCount = managers.filter(m => m.role !== 'hq_admin' && m.role !== 'ceo').length;
      // 출시 기념 무료 기간: 결제 없이 유료 최대 인원까지 (서버 manage-users 와 같은 숫자)
      const free = !!window.PROMO?.isFree?.();
      const extra = free ? window.PROMO.FREE_EXTRA_SLOTS : (sub.additionalSlots || 0);
      const totalSlots = (sub.baseSlots || 2) + extra;
      const monthlyFee = free ? 0 : (sub.baseFee || 100000) + ((sub.additionalSlots || 0) * (sub.additionalSlotFee || 20000));

      return {
        ...sub,
        ...(free ? { planName: window.PROMO.text() } : {}),
        free,
        activeManagerCount,
        totalSlots,
        monthlyFee,
        isFull: activeManagerCount >= totalSlots,
        availableSlots: Math.max(0, totalSlots - activeManagerCount)
      };
    } catch {
      return DEFAULT_SUBSCRIPTION;
    }
  }

  // 요금제·인원은 서버(결제 승인 결과)가 기준. 이 기기의 값은 화면 표시용 사본
  async refreshBilling() {
    const SC = window.SupabaseClient;
    const role = SC?.currentProfile?.role;
    if (!SC?.isConfigured || !SC.currentUser || !['ceo', 'hq_admin'].includes(role)) return null;
    try {
      const st = await SC.invokePayments({ action: 'status' });
      const c = st?.company; if (!c) return null;
      const cur = JSON.parse(localStorage.getItem(this.getUserStorageKey(HQ_STORAGE_KEYS.SUBSCRIPTION)) || 'null') || {};
      const next = {
        ...DEFAULT_SUBSCRIPTION, ...cur,
        companyName: cur.companyName || DEFAULT_SUBSCRIPTION.companyName,
        ceoName: cur.ceoName || DEFAULT_SUBSCRIPTION.ceoName,
        baseSlots: c.baseSlots, additionalSlots: c.extraSlots, baseFee: c.baseFee, additionalSlotFee: c.perSlotFee, vatRate: c.vatRate ?? 0.1,
        plan: c.plan, paidUntil: c.paidUntil, nextAdditionalSlots: c.nextExtraSlots ?? null, status: c.active ? 'active' : (c.plan === 'free' ? 'trial' : 'expired'),
        paymentDate: c.paidUntil ? new Date(c.paidUntil).toLocaleDateString('ko-KR') + ' 까지' : '결제 전',
        payments: st.payments || [], payMode: st.mode, serverSynced: Date.now(),
      };
      if (JSON.stringify({ ...cur, serverSynced: 0 }) !== JSON.stringify({ ...next, serverSynced: 0 })) this.saveSubscription(next);
      else localStorage.setItem(this.getUserStorageKey(HQ_STORAGE_KEYS.SUBSCRIPTION), JSON.stringify(next));
      return next;
    } catch (e) { console.warn('요금제 확인 실패:', e.message); return null; }
  }

  saveSubscription(sub) {
    localStorage.setItem(this.getUserStorageKey(HQ_STORAGE_KEYS.SUBSCRIPTION), JSON.stringify(sub));
    this.notifyChange('SUBSCRIPTION_UPDATED');
  }

  addManagerSlot(count = 1) {
    const sub = this.getSubscription();
    sub.additionalSlots = Math.max(0, (sub.additionalSlots || 0) + count);
    this.saveSubscription(sub);
    return this.getSubscription();
  }

  removeManagerSlot(count = 1) {
    const sub = this.getSubscription();
    sub.additionalSlots = Math.max(0, (sub.additionalSlots || 0) - count);
    this.saveSubscription(sub);
    return this.getSubscription();
  }

  canAddManager() {
    const sub = this.getSubscription();
    return sub.activeManagerCount < sub.totalSlots;
  }

  // 영업 / CEO 데모 데이터 전체 강제 리셋 및 세팅
  async seedDemoData() {
    if (!DEMO_ALLOWED) return; // 실제 배포 주소에서는 예시 자료를 만들지 않음
    console.log('🌱 영업 및 프레젠테이션용 풀 데모 데이터를 세팅해요...');
    this.saveArtists(DEFAULT_ARTISTS);
    this.saveManagers(DEFAULT_MANAGERS);
    this.saveVehicles(DEFAULT_VEHICLES);
    const mockSchedules = getInitialMockSchedules();
    this.saveSchedules(mockSchedules);

    if (window.SupabaseClient && window.SupabaseClient.isConfigured) {
      try {
        for (const art of DEFAULT_ARTISTS) {
          await window.SupabaseClient.createArtist(art);
        }
        console.log('✅ Supabase에 데모 데이터 세팅 완료!');
      } catch (err) {
        console.error('❌ Supabase 데모 데이터 세팅 일부 실패 (로컬 유지):', err);
      }
    }
    alert('✨ 데모용 전체 데이터(아티스트, 매니저, 차량, 일정)가 현재 계정에 세팅됐어요!');
  }

  // Supabase 비동기 백그라운드 동기화 (계정별 분리 저장)
  async syncFromSupabase() {
    if (typeof window.SupabaseClient === 'undefined' || !window.SupabaseClient.isConfigured) return;

    const scheduleKey = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    const baseline = this._readScheduleOutbox(scheduleKey);
    const keys = { artists: this.getUserStorageKey(HQ_STORAGE_KEYS.ARTISTS), managers: this.getUserStorageKey(HQ_STORAGE_KEYS.MANAGERS), vehicles: this.getUserStorageKey(HQ_STORAGE_KEYS.VEHICLES) };
    try {
      // 서버가 기준: 이 기기에만 있던 아티스트·차량을 서버로 올리지 않음 (지운 자료가 되살아나는 문제 방지)
      const [remoteArtists, remoteManagers, remoteVehicles, remoteSchedules, remotePlaces] = await Promise.allSettled([
        window.SupabaseClient.getArtists(),
        window.SupabaseClient.getManagers(),
        window.SupabaseClient.getVehicles(),
        window.SupabaseClient.getSchedules(),
        window.SupabaseClient.getPlaces()
      ]);
      // 거점(샵·숙소·사옥)은 서버가 기준 — 받아 둔 사본만 갱신
      if (remotePlaces.status === 'fulfilled' && Array.isArray(remotePlaces.value)) {
        try { this.savePlacesCache(remotePlaces.value); } catch (e) { }
      }

      if (scheduleKey !== this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES)) return { deferred: true };
      const snap = () => [keys.artists, keys.managers, keys.vehicles, scheduleKey].map(k => localStorage.getItem(k)).join('\u0001');
      const before = snap();
      if (remoteArtists.status === 'fulfilled' && Array.isArray(remoteArtists.value)) {
        localStorage.setItem(keys.artists, JSON.stringify(remoteArtists.value));
      }
      if (remoteManagers.status === 'fulfilled' && Array.isArray(remoteManagers.value)) {
        const currentLocal = this.getManagers();
        const mappedRemote = remoteManagers.value.map(m => {
          const existing = currentLocal.find(el => el.id === m.id || (m.email && el.email === m.email));
          return {
            id: m.id,
            name: m.name,
            email: m.email || existing?.email || '',
            phone: m.phone || existing?.phone || '',
            password: existing?.password,
            role: m.role || existing?.role || 'manager',
            color: m.color || existing?.color || '#4C57D6',
            assignedArtists: ((m.artist_managers || []).map(am => am.artist_id).length > 0)
              ? (m.artist_managers || []).map(am => am.artist_id)
              : (existing?.assignedArtists || [])
          };
        });

        // 서버 목록이 기준입니다 (이 기기에만 있던 예시/임시 매니저는 남기지 않음)
        const mergedManagers = mappedRemote;

        localStorage.setItem(keys.managers, JSON.stringify(mergedManagers));
      }
      if (remoteVehicles.status === 'fulfilled' && Array.isArray(remoteVehicles.value)) {
        localStorage.setItem(keys.vehicles, JSON.stringify(remoteVehicles.value));
      }
      if (remoteSchedules.status === 'fulfilled' && Array.isArray(remoteSchedules.value)) {
        this._mergeRemoteSchedules(scheduleKey, remoteSchedules.value, baseline);
      }
      try { await this._applyServerSlots(); }
      catch (e) { console.warn('슬롯 정보 불러오기 실패:', e); }
      try { this._mergeRemoteAnnouncements(await window.SupabaseClient.getAnnouncements(50)); }
      catch (e) { console.warn('공지 불러오기 실패:', e); }
      const failures = [remoteArtists, remoteManagers, remoteVehicles, remoteSchedules]
        .map((result, index) => ({ result, index }))
        .filter(({ result }) => result.status === 'rejected' || !Array.isArray(result.value))
        .map(({ index }) => ['artists', 'managers', 'vehicles', 'schedules'][index]);
      if (failures.length) {
        const error = new Error('서버 데이터 새로고침에 실패했어요. 로컬 자료는 유지돼요.');
        error.resources = failures;
        throw error;
      }
      const changed = snap() !== before;
      if (changed) this.notifyChange('SUPABASE_REFRESHED');
      return { refreshed: true, changed };
    } catch (error) {
      this.notifyChange('SUPABASE_SYNC_FAILED', { resources: error.resources || ['unknown'] });
      throw error;
    }
  }

  // 본사(대표/관리자)만: 서버에 없는 로컬 아티스트·차량을 한 번 올려준다 (서버가 비어 있어도 로컬 자료가 사라지지 않게)
  async _seedCatalogToServer() {
    const role = localStorage.getItem('admin_bp_user_role') || localStorage.getItem('bp_user_role') || 'manager';
    if (role !== 'ceo' && role !== 'hq_admin') return;
    const sc = window.SupabaseClient;
    const [ra, rv] = await Promise.all([sc.getArtists(), sc.getVehicles()]);
    // 서버에 이미 자료가 있으면 서버가 기준 (지운 아티스트·차량이 이 기기에서 다시 올라가지 않게)
    if (ra.length || rv.length) return;
    const haveA = new Set(ra.map(a => a.id));
    const haveV = new Set(rv.map(v => v.id));
    const demo = this._demoIds();
    for (const a of this.getArtists()) {
      if (a && a.id && !haveA.has(a.id) && !demo.has(a.id)) await sc.createArtist(a);
    }
    for (const v of this.getVehicles()) {
      if (v && v.id && !haveV.has(v.id) && !demo.has(v.id)) await sc.saveVehicle(v);
    }
  }

  getBroadcasts() {
    try {
      const raw = localStorage.getItem(this.HQ_NOTICE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      // 최신순 정렬, 최대 30개
      return list
        .slice()
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 30)
        .map(n => ({
          id: n.id,
          title: n.title || (n.isUrgent ? '🚨 긴급 공지' : '📢 본사 공지'),
          content: n.content || '',
          date: n.createdAt ? new Date(n.createdAt).toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }).replace('. ', '-').replace('.', '') : '',
          urgent: n.isUrgent || false,
          at: n.createdAt || '',
          targetId: n.targetId || 'ALL'
        }));
    } catch (e) {
      return [];
    }
  }

  addBroadcast({ title = '', content, isUrgent = false, targetId = 'ALL' }) {
    if (!content) return;
    // 서버 연결 상태에서는 공지를 대화창(채팅방)으로 보낸다 (Promise 반환)
    if (window.Chat && window.Chat.available()) {
      return window.Chat.sendNotice({ targetId, title, content, isUrgent });
    }
    const notiData = {
      id: 'noti_' + Date.now(),
      title: title || (isUrgent ? '🚨 긴급 공지' : '📢 본사 공지'),
      content,
      isUrgent,
      targetId,
      createdAt: new Date().toISOString()
    };
    try {
      const raw = localStorage.getItem(this.HQ_NOTICE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.push(notiData);
      // 최대 100개 유지
      if (list.length > 100) list.splice(0, list.length - 100);
      localStorage.setItem(this.HQ_NOTICE_KEY, JSON.stringify(list));
    } catch (e) { }

    // BroadcastChannel 실시간 전송
    try {
      if (this.broadcast) {
        this.broadcast.postMessage({ type: 'NEW_HQ_MESSAGE', payload: notiData });
      }
    } catch (e) { }

    this._pushBroadcastToServer(notiData);
    return notiData;
  }

  // 공지를 서버(announcements)에 저장: 서버 규칙상 "받는 사람 1명당 1행"으로 저장한다 (전체 발송 = 매니저 수만큼)
  async _pushBroadcastToServer(noti) {
    const sc = window.SupabaseClient;
    if (!sc || !sc.isConfigured || !sc.createAnnouncement) return;
    const myRole = localStorage.getItem('admin_bp_user_role') || localStorage.getItem('bp_user_role') || '';
    if (myRole !== 'ceo' && myRole !== 'hq_admin') return; // 서버 규칙상 본사만 공지 저장 가능
    const isUuid = v => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v || '');
    let ids = [];
    if (noti.targetId && noti.targetId !== 'ALL') {
      ids = isUuid(noti.targetId) ? [noti.targetId] : [];
    } else {
      ids = this.getManagers().filter(m => isUuid(m.id) && !['ceo', 'hq_admin'].includes(m.role)).map(m => m.id);
    }
    if (!ids.length) { this._reportServerError('공지 저장', new Error('서버 계정이 있는 받는 사람이 없어요.')); return; }
    for (const managerId of ids) {
      try {
        await sc.createAnnouncement({
          title: noti.title, content: noti.content, is_urgent: noti.isUrgent,
          target_role: 'all', target_manager_id: managerId, created_at: noti.createdAt
        });
      } catch (e) { this._reportServerError('공지 저장', e); return; }
    }
  }

  // 서버 공지를 이 기기의 공지 목록에 합친다 (같은 제목·내용·시각은 하나로)
  _mergeRemoteAnnouncements(rows) {
    const key = n => [n.createdAt ? new Date(n.createdAt).getTime() : '', n.title || '', n.content || ''].join('|');
    let list = [];
    try { list = JSON.parse(localStorage.getItem(this.HQ_NOTICE_KEY) || '[]'); } catch (e) { list = []; }
    const byKey = new Map(list.map(n => [key(n), n]));
    const groups = new Map();
    for (const r of rows || []) {
      const n = { id: r.id, title: r.title, content: r.content, isUrgent: !!r.is_urgent, targetId: r.target_manager_id || 'ALL', createdAt: r.created_at };
      const k = key(n);
      if (byKey.has(k)) continue;
      if (groups.has(k)) { groups.get(k).targetId = 'ALL'; continue; }
      groups.set(k, n);
    }
    if (!groups.size) return;
    list.push(...groups.values());
    if (list.length > 100) list.splice(0, list.length - 100);
    localStorage.setItem(this.HQ_NOTICE_KEY, JSON.stringify(list));
  }

  // 운영자가 서버(companies.extra_manager_slots)에 넣어 준 추가 슬롯을 반영 (앱에서는 수정 불가)
  async _applyServerSlots() {
    const sc = window.SupabaseClient;
    if (!sc?.client) return;
    const { data, error } = await sc.client.from('companies').select('extra_manager_slots').limit(1).maybeSingle();
    if (error) throw error;
    const serverExtra = Number(data?.extra_manager_slots) || 0;
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SUBSCRIPTION);
    let sub = null;
    try { sub = JSON.parse(localStorage.getItem(key)); } catch (e) { }
    sub = sub || { ...DEFAULT_SUBSCRIPTION };
    if ((sub.additionalSlots || 0) === serverExtra) return; // 서버 값이 기준
    sub.additionalSlots = serverExtra;
    localStorage.setItem(key, JSON.stringify(sub));
    this.notifyChange('SUBSCRIPTION_UPDATED');
  }

  // 예시 자료의 아이디 모음 (아티스트·매니저·차량·일정)
  _demoIds() {
    const ids = new Set();
    [DEFAULT_ARTISTS, DEFAULT_MANAGERS, DEFAULT_VEHICLES].forEach(list => list.forEach(x => x?.id && ids.add(x.id)));
    try { getInitialMockSchedules().forEach(x => x?.id && ids.add(x.id)); } catch (e) { }
    return ids;
  }

  // 실제 배포 주소: 이 기기에 남아 있는 예시 자료를 한 번 정리한다 (서버에 있는 진짜 자료는 건드리지 않음)
  _purgeLocalDemo() {
    if (DEMO_ALLOWED) return;
    const demo = this._demoIds();
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const prefixes = { HQ_ARTISTS: 'catalog', HQ_VEHICLES: 'catalog', HQ_MANAGERS: 'managers', HQ_SCHEDULES: 'schedules' };
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      const kind = key && Object.keys(prefixes).find(p => key.startsWith(p + '_') && !key.includes('OUTBOX'));
      if (!kind) continue;
      try {
        const list = JSON.parse(localStorage.getItem(key));
        if (!Array.isArray(list)) continue;
        const type = prefixes[kind];
        const kept = list.filter(x => {
          if (!x || !x.id) return true;
          if (type === 'managers') return uuid.test(x.id);
          if (type === 'schedules') return !(demo.has(x.id) && !x.remoteId);
          return !demo.has(x.id);
        });
        if (kept.length !== list.length) localStorage.setItem(key, JSON.stringify(kept));
      } catch (e) { }
    }
  }

  _reportServerError(what, e) {
    console.warn('서버 저장 실패 (' + what + '):', e);
    this.notifyChange('SERVER_WRITE_FAILED', { what, message: e?.message || String(e) });
  }

  _mergeRemoteSchedules(key, rows, baseline = null) {
    const local = this._readSchedules(key);
    const outbox = this._readScheduleOutbox(key);
    const seen = new Set();
    const merged = [];
    for (const row of rows) {
      if (!row || !row.id) continue;
      const pair = Object.entries(outbox).find(([, entry]) => entry.remoteId === row.id);
      const existing = local.find(s => this._scheduleRemoteId(s) === row.id || s.id === row.id || s.id === pair?.[0]);
      const id = existing?.id || pair?.[0] || row.id;
      const entry = outbox[id];
      seen.add(id);
      if (entry?.deleted) continue;
      if (entry?.pending || (baseline && (entry?.revision || 0) !== (baseline[id]?.revision || 0))) {
        if (existing) merged.push(existing);
        continue;
      }
      merged.push({
        ...(existing || {}), id, remoteId: row.id, syncStatus: 'synced',
        title: row.title, category: row.category || 'broadcast',
        artistId: row.artist_id || 'ALL', artistName: row.artists?.name || (row.artist_id ? this.getArtistName(row.artist_id) : '전원'),
        createdBy: row.created_by || null,
        managerId: row.manager_id, managerName: row.profiles?.name || this.getManagerName(row.manager_id),
        vehicleId: row.vehicle_id, vehicleName: row.vehicles?.name || this.getVehicleName(row.vehicle_id),
        date: row.date, startTime: row.start_time ? row.start_time.substring(0, 5) : '10:00',
        endTime: row.end_time ? row.end_time.substring(0, 5) : '18:00',
        location: row.location || '', shopLocation: row.shop_location || '',
        status: (existing?.status && this._scheduleDbStatus(existing.status) === row.status) ? existing.status : this._scheduleUiStatus(row.status), isSecret: !!row.is_secret,
        secretLevel: row.secret_level || (row.is_secret ? 'confidential' : 'public'),
        notes: row.notes || '', timeline: row.timeline_items || [], statusLogs: row.status_logs || [],
        outfit: row.outfit || '', supplies: row.supplies || '', departure: row.departure_info || {},
        shop: (row.shop_info && Object.keys(row.shop_info).length) ? row.shop_info : existing?.shop,
        // 현장 담당자 연락처 (문자 초안·전화) · 반복 일정 묶음
        contactName: (row.contact_info && row.contact_info.name) || existing?.contactName || '',
        contactPhone: (row.contact_info && row.contact_info.phone) || existing?.contactPhone || '',
        series: row.series || existing?.series || null,
        flight: (row.departure_info && typeof row.departure_info.flight === 'boolean') ? row.departure_info.flight : existing?.flight,
        // 12/25 정밀 점검: 본사가 고른 행사장 상세 주소·좌표 (departure_info 안에 보관)
        ...(row.departure_info && row.departure_info.venueAddress ? { locationAddress: String(row.departure_info.venueAddress) } : {}),
        ...(row.departure_info && Number.isFinite(Number(row.departure_info.venueLat)) && row.departure_info.venueLat != null && row.departure_info.venueLng != null
          ? { lat: Number(row.departure_info.venueLat), lng: Number(row.departure_info.venueLng) } : {})
      });
      outbox[id] = { ...(entry || {}), remoteId: row.id, created: true, pending: false };
    }
    // Preserve unsent/local-only rows. Never enqueue demos merely because refresh ran.
    const orphans = [];
    for (const schedule of local) {
      if (seen.has(schedule.id) || outbox[schedule.id]?.deleted) continue;
      if (outbox[schedule.id]?.pending) merged.push(schedule);       // 아직 서버로 보내는 중인 변경
      else if (!this._scheduleRemoteId(schedule)) orphans.push(schedule); // 서버에 한 번도 안 올라간 옛 자료
    }
    // 서버가 기준: 서버에 없는 옛 기기 전용 일정은 화면에서 빼고 따로 보관만 해 둔다 (기기마다 일정이 달라지는 원인)
    if (orphans.length) {
      try {
        const bk = 'HQ_LOCAL_ONLY_BACKUP_V1';
        const prev = JSON.parse(localStorage.getItem(bk) || '[]');
        const ids = new Set(prev.map(s => s.id));
        localStorage.setItem(bk, JSON.stringify(prev.concat(orphans.filter(s => !ids.has(s.id))).slice(-500)));
      } catch (e) { }
    }
    this._writeScheduleOutbox(key, outbox);
    this._writeSchedules(key, merged);
  }

  // ── 서버 우선 저장: 로그인 상태면 서버에 먼저 저장하고, 성공했을 때만 이 기기 목록을 바꾼다 ──
  // (서버에 실패한 변경이 이 기기에만 남아 기기마다 내용이 달라지는 일을 막음)
  async _serverFirst(what, fn) {
    const sc = window.SupabaseClient;
    const loggedIn = !!(sc?.isConfigured && sc.currentUser?.id);
    if (!loggedIn) return null; // 로그인 전·체험 모드: 이 기기에만 저장
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('인터넷 연결이 없어 저장하지 못했어요. 연결된 뒤 다시 시도해 주세요.');
    }
    try { return await fn(sc); }
    catch (e) {
      this._reportServerError(what, e);
      const err = new Error('서버에 저장하지 못했어요 (' + what + '). 잠시 후 다시 시도해 주세요.' + (e?.message ? '\n· ' + e.message : ''));
      err.cause = e;
      throw err;
    }
  }

  // ── 아티스트 (항상 동기 배열 반환 - 계정별 격리) ──
  getArtists() {
    try {
      const stored = localStorage.getItem(this.getUserStorageKey(HQ_STORAGE_KEYS.ARTISTS));
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const rawEmail = (localStorage.getItem('bp_user_email') || '').trim().toLowerCase();
      const role = localStorage.getItem('bp_user_role') || 'manager';
      const isMasterOrManager = rawEmail === 'ceo@jm-ent.com' || rawEmail === 'ceo@star-ent.com' || rawEmail === 'demo@star-ent.com' || role === 'manager' || role === 'staff';
      return (DEMO_ALLOWED && isMasterOrManager) ? DEFAULT_ARTISTS : [];
    } catch {
      return DEMO_ALLOWED ? DEFAULT_ARTISTS : [];
    }
  }

  getArtistsSync() {
    return this.getArtists();
  }

  saveArtists(artists) {
    const serialized = JSON.stringify(artists);
    const userKey = this.getUserStorageKey(HQ_STORAGE_KEYS.ARTISTS);
    localStorage.setItem(userKey, serialized);
    localStorage.setItem(HQ_STORAGE_KEYS.ARTISTS, serialized);
    localStorage.setItem('HQ_ARTISTS_V6_ceo_jm_ent_com', serialized);
    localStorage.setItem('HQ_ARTISTS_V6_ceo_star_ent_com', serialized);
    this.notifyChange('ARTISTS_SAVED', artists);
  }

  async addArtist(artist) {
    await this._serverFirst('아티스트 등록', sc => sc.createArtist(artist));
    const artists = this.getArtists().filter(a => a.id !== artist.id);
    artists.push(artist);
    this.saveArtists(artists);
    return artist;
  }

  async deleteArtist(id) {
    await this._serverFirst('아티스트 삭제', sc => sc.deleteArtist(id));
    this.saveArtists(this.getArtists().filter(a => a.id !== id));
    // 서버에서 함께 지워진 그 아티스트의 일정도 바로 반영
    this.syncFromSupabase().catch(() => { });
    return true;
  }

  async updateArtist(id, data) {
    const artists = this.getArtists();
    const idx = artists.findIndex(a => a.id === id);
    if (idx === -1) return null;
    const next = { ...artists[idx], ...data };
    await this._serverFirst('아티스트 수정', sc => sc.updateArtist(id, next));
    artists[idx] = next;
    this.saveArtists(artists);
    return next;
  }

  // ── 매니저 (항상 동기 배열 반환 - 계정별 격리) ──
  getManagers() {
    try {
      const stored = localStorage.getItem(this.getUserStorageKey(HQ_STORAGE_KEYS.MANAGERS));
      let list = [];
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
      }
      if (list.length === 0) {
        const rawEmail = (localStorage.getItem('bp_user_email') || '').trim().toLowerCase();
        const role = localStorage.getItem('bp_user_role') || 'manager';
        const isMasterOrManager = rawEmail === 'ceo@jm-ent.com' || rawEmail === 'ceo@star-ent.com' || rawEmail === 'demo@star-ent.com' || role === 'manager' || role === 'staff';
        if (DEMO_ALLOWED && isMasterOrManager) list = [...DEFAULT_MANAGERS];
      }
      let changed = false;
      list.forEach(m => {
        if (m.email && m.email.indexOf('@') !== m.email.lastIndexOf('@')) {
          m.email = m.email.substring(0, m.email.lastIndexOf('@'));
          changed = true;
        }
      });
      if (changed) {
        localStorage.setItem(this.getUserStorageKey(HQ_STORAGE_KEYS.MANAGERS), JSON.stringify(list));
      }
      return list;
    } catch {
      return DEMO_ALLOWED ? DEFAULT_MANAGERS : [];
    }
  }

  getManagersSync() {
    return this.getManagers();
  }

  saveManagers(managers) {
    const safeManagers = managers.map(({ password, ...manager }) => manager);
    const serialized = JSON.stringify(safeManagers);
    const userKey = this.getUserStorageKey(HQ_STORAGE_KEYS.MANAGERS);
    localStorage.setItem(userKey, serialized);
    localStorage.setItem(HQ_STORAGE_KEYS.MANAGERS, serialized);
    localStorage.setItem('HQ_MANAGERS_V6_ceo_jm_ent_com', serialized);
    localStorage.setItem('HQ_MANAGERS_V6_ceo_star_ent_com', serialized);
    this.notifyChange('MANAGERS_SAVED', managers);
  }

  async updateManagerAssignment(managerId, assignedArtistIds) {
    const managers = this.getManagers();
    const target = managers.find(m => m.id === managerId);
    const before = [...(target?.assignedArtists || [])];
    const next = [...new Set(assignedArtistIds || [])];
    await this._serverFirst('담당 아티스트 배정', async sc => {
      for (const artId of before.filter(a => !next.includes(a))) await sc.unassignManagerFromArtist(artId, managerId);
      for (const artId of next.filter(a => !before.includes(a))) await sc.assignManagerToArtist(artId, managerId);
    });
    if (target) {
      target.assignedArtists = next;
      this.saveManagers(managers);
    }
    this.notifyChange('MANAGER_ASSIGNED');
    return true;
  }

  async addManager(manager) {
    const { password, ...safeManager } = manager;
    const managers = this.getManagers();
    if (!managers.some(m => m.id === safeManager.id)) managers.push(safeManager);
    this.saveManagers(managers);
    localStorage.removeItem('mock_registered_users');
    return safeManager;
  }

  async updateManager(id, data) {
    const managers = this.getManagers();
    const target = managers.find(m => m.id === id || (id === 'mgr_1' && m.email === 'th.kim@entplanner.com'));
    if (!target) throw new Error('매니저 계정을 찾을 수 없어요.');

    const { password, ...safeData } = data;

    // 김태현 본부장 계정인 경우 등록된 서버 UUID 연결
    if (target.email === 'th.kim@entplanner.com' && (!target.serverId || target.id === 'mgr_1')) {
      target.serverId = 'c1662db2-e673-44de-9f78-ae251f8e4698';
    }

    const targetUuid = target.serverId || (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target.id) ? target.id : null);

    if (window.SupabaseClient?.isConfigured && targetUuid) {
      const request = {};
      for (const field of ['name', 'email', 'phone', 'password']) {
        if (data[field] !== undefined && (field !== 'password' || data[field])) request[field] = data[field];
      }
      if (Object.keys(request).length > 0 && typeof window.SupabaseClient.adminUpdateUser === 'function') {
        await this._serverFirst('매니저 정보 수정', sc => sc.adminUpdateUser(targetUuid, request));
      }
    }

    Object.assign(target, safeData);
    delete target.password;
    this.saveManagers(managers);
    localStorage.removeItem('mock_registered_users');
    return target;
  }

  async deleteManager(id) {
    const managers = this.getManagers();
    const target = managers.find(m => m.id === id);
    const uuid = target?.serverId || (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ? id : null);
    // 서버 계정까지 지워야 다음 새로고침 때 다시 나타나지 않고, 앱 로그인도 막힌다
    if (uuid) await this._serverFirst('매니저 계정 삭제', sc => sc.adminDeleteUser(uuid));
    this.saveManagers(managers.filter(m => m.id !== id));
    this.syncFromSupabase().catch(() => { });
    return true;
  }

  // ── 차량 (항상 동기 배열 반환 - 계정별 격리) ──
  getVehicles() {
    try {
      const stored = localStorage.getItem(this.getUserStorageKey(HQ_STORAGE_KEYS.VEHICLES));
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const rawEmail = (localStorage.getItem('bp_user_email') || '').trim().toLowerCase();
      const role = localStorage.getItem('bp_user_role') || 'manager';
      const isMasterOrManager = rawEmail === 'ceo@jm-ent.com' || rawEmail === 'ceo@star-ent.com' || rawEmail === 'demo@star-ent.com' || role === 'manager' || role === 'staff';
      return (DEMO_ALLOWED && isMasterOrManager) ? DEFAULT_VEHICLES : [];
    } catch {
      return DEMO_ALLOWED ? DEFAULT_VEHICLES : [];
    }
  }

  getVehiclesSync() {
    return this.getVehicles();
  }

  saveVehicles(vehicles) {
    const serialized = JSON.stringify(vehicles);
    const userKey = this.getUserStorageKey(HQ_STORAGE_KEYS.VEHICLES);
    localStorage.setItem(userKey, serialized);
    localStorage.setItem(HQ_STORAGE_KEYS.VEHICLES, serialized);
    localStorage.setItem('HQ_VEHICLES_V6_ceo_jm_ent_com', serialized);
    localStorage.setItem('HQ_VEHICLES_V6_ceo_star_ent_com', serialized);
    this.notifyChange('VEHICLES_SAVED', vehicles);
  }

  async saveVehicle(vehicle) {
    if (!vehicle.id) vehicle.id = 'veh_' + Date.now();
    await this._serverFirst('차량 저장', sc => sc.saveVehicle(vehicle));
    const vehicles = this.getVehicles();
    const idx = vehicles.findIndex(v => v.id === vehicle.id);
    if (idx !== -1) vehicles[idx] = vehicle;
    else vehicles.push(vehicle);
    this.saveVehicles(vehicles);
    return vehicle;
  }

  async deleteVehicle(id) {
    await this._serverFirst('차량 삭제', sc => sc.deleteVehicle(id));
    this.saveVehicles(this.getVehicles().filter(v => v.id !== id));
    this.syncFromSupabase().catch(() => { });
    return true;
  }

  // ── 거점: 샵 / 아티스트 숙소 / 사옥 (서버가 원본, 이 기기 저장은 화면을 바로 그리기 위한 사본) ──
  getPlaces() {
    try {
      const raw = localStorage.getItem(this.getUserStorageKey(HQ_STORAGE_KEYS.PLACES));
      const parsed = JSON.parse(raw || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }

  savePlacesCache(places) {
    const list = Array.isArray(places) ? places : [];
    localStorage.setItem(this.getUserStorageKey(HQ_STORAGE_KEYS.PLACES), JSON.stringify(list));
    this.notifyChange('PLACES_SAVED', list);
    return list;
  }

  // 서버에서 다시 받아 사본을 갱신 (로그인 전이면 지금 사본 그대로)
  async refreshPlaces() {
    const sc = window.SupabaseClient;
    if (!(sc?.isConfigured && sc.currentUser?.id)) return this.getPlaces();
    try { return this.savePlacesCache(await sc.getPlaces()); }
    catch (e) { console.warn('거점 목록을 받지 못했어요:', e); return this.getPlaces(); }
  }

  async savePlace(place) {
    const saved = await this._serverFirst('거점 저장', sc => sc.savePlace(place));
    if (!saved) {               // 로그인 전·체험 모드: 이 기기에만
      const list = this.getPlaces();
      const row = { ...place, id: place.id || 'p_' + Date.now() };
      const i = list.findIndex(p => p.id === row.id);
      if (i === -1) list.push(row); else list[i] = row;
      this.savePlacesCache(list);
      return row;
    }
    await this.refreshPlaces();
    return saved;
  }

  async deletePlace(id) {
    await this._serverFirst('거점 삭제', sc => sc.deletePlace(id));
    this.savePlacesCache(this.getPlaces().filter(p => p.id !== id));
    this.refreshPlaces().catch(() => { });
    return true;
  }

  // Local IDs remain UI references; only explicitly edited rows enter the durable outbox.
  getSchedules(filter = {}) {
    const schedules = this._readSchedules(this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES));
    return schedules.filter(s => (!filter.artistId || ['ALL', 'all'].includes(filter.artistId) || s.artistId === filter.artistId) &&
      (!filter.managerId || ['ALL', 'all'].includes(filter.managerId) || s.managerId === filter.managerId) &&
      (!filter.date || s.date === filter.date));
  }

  getSchedulesSync(filter = {}) { return this.getSchedules(filter); }

  _readSchedules(key) {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === '[]' || raw === 'null') {
      if (!DEMO_ALLOWED) return [];
      const defaults = getInitialMockSchedules();
      this._writeSchedules(key, defaults);
      return defaults;
    }
    try {
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) throw new Error('로컬 일정 저장 형식이 올바르지 않아요.');
      // 11월 일정이 누락된 구버전 데이터 자동 복구 (개발용 서버에서만)
      if (DEMO_ALLOWED && list.length > 0 && !list.some(s => s.date && s.date.startsWith('2026-11'))) {
        const defaults = getInitialMockSchedules();
        this._writeSchedules(key, defaults);
        return defaults;
      }
      return list;
    } catch {
      if (!DEMO_ALLOWED) return [];
      const defaults = getInitialMockSchedules();
      this._writeSchedules(key, defaults);
      return defaults;
    }
  }

  _writeSchedules(key, schedules) {
    const serialized = JSON.stringify(schedules);
    if (localStorage.getItem(key) === serialized) return; // 바뀐 게 없으면 화면을 다시 그리지 않음 (자동 동기화 때 깜빡임 방지)
    localStorage.setItem(key, serialized);
    // Maintain legacy UI readers without changing the canonical account key.
    for (const alias of [HQ_STORAGE_KEYS.SCHEDULES, 'HQ_SCHEDULES_V6_ceo_jm_ent_com',
      'HQ_SCHEDULES_V6_ceo_star_ent_com', 'HQ_SCHEDULES_V2_ceo_jm_ent_com', 'bp_schedules_v2']) {
      if (alias !== key) localStorage.setItem(alias, serialized);
    }
    this.notifyChange('SCHEDULES_SAVED', schedules);
  }

  saveSchedules(schedules) {
    this._writeSchedules(this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES), schedules);
  }

  _readScheduleOutbox(key) {
    const raw = localStorage.getItem(key + '_SYNC_V1');
    const state = raw === null ? {} : JSON.parse(raw);
    if (!state || typeof state !== 'object' || Array.isArray(state)) throw new Error('일정 동기화 대기열이 올바르지 않아요.');
    return state;
  }

  _writeScheduleOutbox(key, state) {
    localStorage.setItem(key + '_SYNC_V1', JSON.stringify(state));
  }

  _scheduleUuid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    if (!window.crypto?.getRandomValues) throw new Error('안전한 일정 식별자를 생성할 수 없어요.');
    const bytes = window.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return hex.slice(0, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16) + '-' + hex.slice(16, 20) + '-' + hex.slice(20);
  }

  _scheduleRemoteId(schedule) {
    return schedule.remoteId || (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(schedule.id || '') ? schedule.id : null);
  }

  _scheduleDbStatus(status) {
    const map = {
      '예정': 'scheduled', '확정': 'scheduled', '가예정': 'scheduled', '대기': 'scheduled',
      '이동중': 'in_progress', '샵진행': 'in_progress', '도착': 'in_progress', '진행중': 'in_progress', '진행 중': 'in_progress',
      '완료': 'completed', '취소': 'cancelled',
      scheduled: 'scheduled', in_progress: 'in_progress', completed: 'completed', cancelled: 'cancelled'
    };
    // 알 수 없는 상태는 오류로 막지 않고 '예정'으로 저장 (화면의 원래 표시는 기기에 그대로 유지)
    return map[status] || 'scheduled';
  }

  _scheduleUiStatus(status) {
    return { scheduled: '예정', in_progress: '진행중', completed: '완료', cancelled: '취소' }[status] || status || '예정';
  }

  // 출발지 JSON — '해외 투어' 칩 값(flight)은 서버 열이 없어서 여기 같이 넣어 둠
  _departureInfo(schedule) {
    const d = schedule.departure;
    const hasFlight = typeof schedule.flight === 'boolean';
    let base;
    if (!(d && typeof d === 'object')) base = hasFlight ? { ...(d ? { place: String(d), address: String(d) } : {}), flight: schedule.flight } : (d || {});
    else { base = { ...d }; if (hasFlight) base.flight = schedule.flight; else delete base.flight; }
    // 12/25 정밀 점검: 본사가 고른 행사장 상세 주소·좌표가 서버에 안 가서 다른 기기(매니저 폰)는 장소 이름으로만 길안내하던 것
    //  서버에 열이 없어 flight 처럼 departure_info(JSON) 안에 같이 넣음 (이름과 같은 글자면 넣지 않음)
    const addr = String(schedule.locationAddress || '').trim();
    const lat = Number(schedule.lat ?? schedule.locationLat), lng = Number(schedule.lng ?? schedule.locationLng);
    const hasAddr = !!addr && addr !== String(schedule.location || '').trim();
    const hasXY = Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
    if (typeof base !== 'object' || base === null) {
      if (!hasAddr) return base;
      base = { place: String(base), address: String(base) };
    }
    if (hasAddr) base.venueAddress = addr.slice(0, 300); else delete base.venueAddress;
    if (hasAddr && hasXY) { base.venueLat = lat; base.venueLng = lng; } else { delete base.venueLat; delete base.venueLng; }
    return base;
  }

  _schedulePayload(schedule) {
    return {
      title: schedule.title, category: schedule.category || 'broadcast',
      // '전체 아티스트(전원)' 일정은 서버에 아티스트를 비워서 저장 (없는 아티스트 ID로 저장하면 거절됨)
      artist_id: (!schedule.artistId || ['ALL', 'all'].includes(schedule.artistId)) ? null : schedule.artistId,
      manager_id: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(schedule.managerId || '') ? schedule.managerId : null, vehicle_id: schedule.vehicleId || null,
      date: schedule.date, start_time: schedule.startTime, end_time: schedule.endTime,
      location: schedule.location || '',
      shop_location: schedule.shop?.needed === false ? null : (schedule.shop?.name ? schedule.shop.name + ' (' + (schedule.shop.time || '') + ')' : schedule.shopLocation || null),
      status: this._scheduleDbStatus(schedule.status), is_secret: !!schedule.isSecret,
      secret_level: schedule.secretLevel || (schedule.isSecret ? 'confidential' : 'public'),
      notes: schedule.notes || '', timeline_items: schedule.timeline || [], status_logs: schedule.statusLogs || [],
      departure_info: this._departureInfo(schedule), outfit: schedule.outfit || null, supplies: schedule.supplies || null,
      // 샵 상세(주소·소요시간)도 서버에 보관 → 다른 기기·매니저 앱에서도 길안내/동선 계산 가능
      shop_info: (schedule.shop && typeof schedule.shop === 'object') ? schedule.shop : {},
      contact_info: (schedule.contactName || schedule.contactPhone) ? { name: String(schedule.contactName || '').slice(0, 60), phone: String(schedule.contactPhone || '').slice(0, 30) } : {},
      series: schedule.series || null
    };
  }

  // 12/25 대표 결정: 회사 매니저도 '본인이 등록했고 지금도 본인 담당'인 일정은 내용을 고칠 수 있음 (서버 security_guard_schedule 과 같은 규칙)
  canEditOwnSchedule(s) {
    const sc = window.SupabaseClient, me = sc?.currentUser?.id;
    return sc?.currentProfile?.role === 'manager' && !!me && !!s && s.createdBy === me && s.managerId === me && !['취소', 'cancelled'].includes(s.status);
  }

  // 돌려주는 값: 본인 일정에서 바뀐 내용 항목 이름들 (서버에는 이것만 더 보냄 — 상태 버튼만 눌렀을 때 옛 내용이 본사가 고친 것을 덮지 않게)
  _assertScheduleManagerEdit(previous, next, key) {
    if (window.SupabaseClient?.currentProfile?.role !== 'manager' || !previous ||
      !(this._scheduleRemoteId(previous) || this._readScheduleOutbox(key)[previous.id]?.created)) return [];
    const before = this._schedulePayload(previous);
    const after = this._schedulePayload(next);
    const workflow = ['status', 'timeline_items', 'status_logs'];
    const changed = Object.keys(after).filter(field => !workflow.includes(field) && JSON.stringify(after[field]) !== JSON.stringify(before[field]));
    if (!changed.length) return [];
    if (!this.canEditOwnSchedule(previous)) throw new Error('회사 매니저는 기존 일정의 상태, 타임라인, 상태 기록만 수정할 수 있어요.');
    if (changed.some(field => ['manager_id', 'is_secret', 'secret_level', 'series'].includes(field))) throw new Error('담당 매니저와 비공개 여부는 본사에서만 바꿀 수 있어요.');
    return changed;
  }

  // 12/27 실무 일정 점검: 같은 날 같은 아티스트 일정을 차례로 넣으면 앞 일정 끝 단계가 '숙소/사옥 복귀'로 남던 것
  //  (드라이 리허설 → 카메라 리허설 사이에 숙소 길안내·[출발][도착]이 뜸) → 저장·취소·삭제 때 같은 날 다른 일정의 끝 단계 문구를 다시 맞춤
  //  동선(시각)은 다시 계산하지 않고 끝 단계 이름·설명만. 이미 누른 단계는 그대로. 서버에는 본사·개인·본인 담당 일정만 보냄
  _refreshNeighborWraps(key, ref, before) {
    try {
      if (typeof wrapStepFor !== 'function') return;
      const all = this._readSchedules(key);
      const sc = window.SupabaseClient, role = sc?.currentProfile?.role, me = sc?.currentUser?.id;
      const days = [ref, before].filter(x => x && x.date && x.artistId && !['ALL', 'all'].includes(x.artistId)).map(x => x.date + '|' + x.artistId);
      if (!days.length) return;
      let changed = false;
      for (const o of all) {
        if (!o || o.id === ref?.id || !days.includes(o.date + '|' + o.artistId)) continue;
        if (['취소', 'cancelled'].includes(o.status) || !Array.isArray(o.timeline) || !o.timeline.length) continue;
        const i = o.timeline.length - 1, last = o.timeline[i];
        if (!last || !/^\[현장 철수\]/.test(String(last.label || '')) || last.done || last.moving) continue;
        const w = wrapStepFor(o, all);
        if (w.label === last.label && w.desc === last.desc) continue;
        o.timeline = o.timeline.slice(); o.timeline[i] = { ...last, label: w.label, desc: w.desc };
        changed = true;
        if (!role || ['ceo', 'hq_admin', 'indie_manager'].includes(role) || (me && o.managerId === me)) this._queueSchedule(key, o, false);
      }
      if (changed) this._writeSchedules(key, all);
    } catch (e) { /* 문구 맞추기는 실패해도 저장은 그대로 */ }
  }

  _queueSchedule(key, schedule, deleted = false, fields = []) {
    const state = this._readScheduleOutbox(key);
    const old = state[schedule.id] || {};
    const knownRemoteId = old.remoteId || this._scheduleRemoteId(schedule);
    const remoteId = knownRemoteId || this._scheduleUuid();
    state[schedule.id] = {
      ...old, remoteId, pending: true, deleted,
      // A preallocated UUID makes retries after an ambiguous insert idempotent.
      created: old.created === true || (!!knownRemoteId && old.created !== false),
      revision: (old.revision || 0) + 1
    };
    if (fields && fields.length) state[schedule.id].fields = [...new Set([...(old.fields || []), ...fields])];
    this._writeScheduleOutbox(key, state);
    schedule.remoteId = remoteId;
    schedule.syncStatus = 'pending';
    return state[schedule.id];
  }

  _withScheduleMutation(key, id, work) {
    this._scheduleMutations ||= new Map();
    const token = key + ':' + id;
    const previous = this._scheduleMutations.get(token) || Promise.resolve();
    const next = previous.catch(() => { }).then(work);
    this._scheduleMutations.set(token, next);
    next.finally(() => { if (this._scheduleMutations.get(token) === next) this._scheduleMutations.delete(token); }).catch(() => { });
    return next;
  }

  // 다시 보내도 성공할 수 없는 서버 거절 (권한·형식·참조 오류). 네트워크/일시 오류는 해당 없음
  _isPermanentServerError(error) {
    const code = String(error?.code || '');
    if (['42501', '23503', '23502', '23514', '22P02', '22007', '22008', '22001', 'PGRST204', 'PGRST116'].includes(code)) return true;
    const status = Number(error?.status || 0);
    return status === 400 || status === 403 || status === 404 || status === 409 && code !== '23505';
  }

  _canFlushSchedules() {
    return !!(window.SupabaseClient?.isConfigured && window.SupabaseClient.currentUser?.id &&
      (typeof navigator === 'undefined' || navigator.onLine !== false));
  }

  getScheduleSyncState() {
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    const state = this._readScheduleOutbox(key);
    return {
      pending: Object.values(state).filter(s => s.pending).length,
      lastResult: this.lastScheduleSyncResult || null
    };
  }

  // Resolves { synced, pending, deferred }. Rejects on cloud errors; local edits remain queued.
  async flushPendingSchedules() {
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    if (!this._canFlushSchedules()) {
      const result = { synced: 0, pending: this.getScheduleSyncState().pending, deferred: true };
      this.lastScheduleSyncResult = result;
      this.notifyChange('SCHEDULE_SYNC_PENDING', result);
      return result;
    }
    this._scheduleFlushes ||= new Map();
    if (this._scheduleFlushes.has(key)) return this._scheduleFlushes.get(key);
    const task = this._flushScheduleOutbox(key);
    this._scheduleFlushes.set(key, task);
    try { return await task; }
    finally { if (this._scheduleFlushes.get(key) === task) this._scheduleFlushes.delete(key); }
  }

  async _flushScheduleOutbox(key) {
    const attempted = new Set();
    const failures = [];
    let synced = 0;
    // Bounded drain: no endless retries when a server is unavailable.
    for (let count = 0; count < 100; count++) {
      if (key !== this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES) || !this._canFlushSchedules()) break;
      const state = this._readScheduleOutbox(key);
      const next = Object.entries(state).find(([id, e]) => e.pending && !attempted.has(id + ':' + e.revision));
      if (!next) break;
      const [id, entry] = next;
      attempted.add(id + ':' + entry.revision);
      try {
        const client = window.SupabaseClient;
        let remote;
        if (entry.deleted) {
          if (entry.created !== false) {
            const result = await client.deleteSchedule(entry.remoteId);
            if (result !== true) throw new Error('원격 일정 삭제가 확인되지 않았어요.');
          } else {
            // An insert response may have been lost. Delete the reserved UUID too.
            const result = await client.deleteSchedule(entry.remoteId);
            if (result !== true) throw new Error('원격 일정 삭제가 확인되지 않았어요.');
          }
        } else {
          const schedule = this._readSchedules(key).find(s => s.id === id);
          if (!schedule) throw new Error('대기 중인 로컬 일정을 찾을 수 없어요.');
          let payload = this._schedulePayload(schedule);
          if (entry.created && client.currentProfile?.role === 'manager') {
            const own = Object.fromEntries((entry.fields || []).map(f => [f, payload[f]]));
            payload = { ...own, status: payload.status, timeline_items: payload.timeline_items, status_logs: payload.status_logs };
          }
          if (entry.created) remote = await client.updateSchedule(entry.remoteId, payload);
          else {
            try { remote = await client.createSchedule({ ...payload, id: entry.remoteId }); }
            catch (error) {
              if (error?.code !== '23505') throw error;
              remote = await client.updateSchedule(entry.remoteId, payload);
            }
          }
          if (!remote || remote.id !== entry.remoteId) throw new Error('원격 일정 저장이 확인되지 않았어요.');
        }
        const current = this._readScheduleOutbox(key);
        const latest = current[id];
        if (latest) {
          latest.created = !entry.deleted;
          if (latest.revision === entry.revision) {
            if (entry.deleted) delete current[id];
            else { latest.pending = false; delete latest.fields; }
          }
          this._writeScheduleOutbox(key, current);
        }
        const list = this._readSchedules(key);
        const saved = list.find(s => s.id === id);
        if (saved && !entry.deleted) {
          saved.remoteId = entry.remoteId;
          if (remote?.created_by) saved.createdBy = remote.created_by;
          saved.syncStatus = current[id]?.pending ? 'pending' : 'synced';
          this._writeSchedules(key, list);
        }
        synced++;
      } catch (error) {
        const permanent = this._isPermanentServerError(error);
        failures.push({ id, code: error?.code || 'SCHEDULE_SYNC_ERROR', message: error?.message || '', permanent });
        // 서버가 '권한 없음·형식 오류'로 거절한 변경은 다시 보내도 계속 실패한다.
        // 기기에만 남겨 두면 기기마다 내용이 달라지므로 대기열에서 빼고, 다음 새로고침 때 서버 내용으로 되돌린다.
        if (permanent) {
          try {
            const current = this._readScheduleOutbox(key);
            const local = this._readSchedules(key);
            const row = local.find(s => s.id === id);
            if (row) {
              const bk = 'HQ_LOCAL_ONLY_BACKUP_V1';
              const prev = JSON.parse(localStorage.getItem(bk) || '[]');
              localStorage.setItem(bk, JSON.stringify(prev.concat([{ ...row, rejectedAt: new Date().toISOString(), rejectedCode: error?.code || '' }]).slice(-500)));
            }
            if (current[id]?.created) { current[id].pending = false; delete current[id].fields; }
            else {
              delete current[id];
              if (row) this._writeSchedules(key, local.filter(s => s.id !== id));
            }
            this._writeScheduleOutbox(key, current);
          } catch (e) { }
        }
      }
    }
    const pending = Object.values(this._readScheduleOutbox(key)).filter(e => e.pending).length;
    const result = { synced, pending, deferred: pending > 0 && !failures.length, failures };
    this.lastScheduleSyncResult = result;
    if (failures.some(f => f.permanent)) this.syncFromSupabase().catch(() => { });
    if (failures.length) {
      this.notifyChange('SCHEDULE_SYNC_FAILED', result);
      this._reportServerError('일정 저장', new Error((failures[0].code || '') + ' ' + (failures[0].message || '')));
      const rejected = failures.some(f => f.permanent);
      const error = new Error(rejected
        ? '서버가 이 변경을 받아주지 않아 저장되지 않았어요. (권한이 없거나 입력값 오류) 화면을 서버 내용으로 되돌려요.'
        : '일정은 이 기기에 저장되었고, 서버 전송은 대기 중이에요. 연결되면 자동으로 다시 보내요.');
      error.localSaved = !rejected;
      error.rejected = rejected;
      error.syncResult = result;
      throw error;
    }
    this.notifyChange(pending ? 'SCHEDULE_SYNC_PENDING' : 'SCHEDULE_SYNCED', result);
    return result;
  }

  // 동선 계산 (교통 예측). 경로 서버가 느리면 10초 뒤 추정값으로 — 등록이 멈추지 않게
  // 동선 계산에 쓰이는 입력값 묶음 (등록창 미리보기 결과를 저장 때 그대로 다시 쓰기 위한 열쇠)
  timelineKey(s) {
    const d = (s && typeof s.departure === 'object') ? s.departure : { place: s?.departure };
    const sh = s?.shop || {};
    return [s?.date, String(s?.startTime || '').slice(0, 5), String(s?.endTime || '').slice(0, 5), String(s?.title || '').trim(), s?.location, s?.locationAddress, d?.place, d?.address, d?.chained ? 'c:' + (d.fromScheduleId || '') : '',
      sh.needed ? 1 : 0, sh.needed ? sh.name : '', sh.needed ? sh.address : '', sh.needed ? Number(sh.durationMin) || '' : '',
      localStorage.getItem('bp_buffer_wait'), localStorage.getItem('bp_buffer_travel'), localStorage.getItem('bp_buffer_shop')].map(v => String(v ?? '')).join('|');
  }
  rememberPreviewTimeline(schedule, tl) { this._previewTL = { key: this.timelineKey(schedule), tl: JSON.parse(JSON.stringify(tl)), at: Date.now() }; }

  async buildTimelineCapped(schedule, capMs = 10000) {
    // 등록창 옆에서 방금 실제 교통으로 계산해 보여 준 동선이면 그대로 씀 (본사가 본 것 = 매니저 앱에 들어가는 것)
    const pv = this._previewTL;
    if (pv && Date.now() - pv.at < 15 * 60000 && pv.key === this.timelineKey(schedule)) return JSON.parse(JSON.stringify(pv.tl));
    if (typeof this.generateSmartTimelineAsync !== 'function') return this.generateAutoTimeline(schedule);
    let timer;
    const slow = new Promise(res => { timer = setTimeout(() => res(null), capMs); });
    try {
      const real = this.generateSmartTimelineAsync(schedule).catch(() => null);
      const tl = await Promise.race([real, slow]);
      if (Array.isArray(tl) && tl.length) return tl;
      // 10초 안에 실제 교통 계산이 안 끝나면 일단 임시 동선으로 저장하고,
      // 계산이 끝나는 대로 그 일정에 실제 동선을 자동으로 다시 넣음 (12-08: 시각 바꾸면 '동선 다시 계산' 안 눌러도 맞게)
      if (schedule && schedule.id) this._lateTimeline = this._finishLateTimeline(schedule.id, this.timelineKey(schedule), real);
      return this.generateAutoTimeline(schedule);
    } finally { clearTimeout(timer); }
  }

  async _finishLateTimeline(id, key, real) {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const findCur = () => this._readSchedules(this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES)).find(s => s.id === id);
    try {
      let tl = await real;
      if (!(Array.isArray(tl) && tl.length)) {   // 실패했으면 한 번 더 (시간 제한 없이)
        await wait(3000);
        const cur = findCur();
        if (!cur || this.timelineKey(cur) !== key) return false;
        tl = await this.generateSmartTimelineAsync(JSON.parse(JSON.stringify(cur))).catch(() => null);
      }
      if (!(Array.isArray(tl) && tl.length)) return false;
      for (let i = 0; i < 30; i++) {   // 저장이 끝날 때까지 기다렸다가, 그 사이 또 바뀌지 않았을 때만 넣음
        const cur = findCur();
        if (cur && this.timelineKey(cur) === key) {
          await this.updateSchedule(id, { timeline: this.carryTimelineProgress(cur, { ...cur, timeline: tl }) });
          return true;
        }
        if (cur && i > 3) return false;   // 그 사이 다시 고쳐짐 → 그 저장이 알아서 계산
        await wait(1000);
      }
    } catch (e) { console.warn('늦게 끝난 동선 반영 실패:', e); }
    return false;
  }

  /** 같은 날짜 일정이면 예전 동선의 진행 표시(done·doneAt·moving)를 같은 순서·같은 종류 단계에 옮겨 담음
   *  (종류 = 라벨의 ']' 앞, 예: '[기상·준비'). 날짜가 바뀌었거나 예전 동선이 없으면 새 동선 그대로 */
  carryTimelineProgress(prev, next) {
    const fresh = Array.isArray(next && next.timeline) ? next.timeline : [];
    const old = Array.isArray(prev && prev.timeline) ? prev.timeline : [];
    if (!fresh.length || !old.length || !prev || prev.date !== next.date) return fresh;
    const kind = st => String((st && st.label) || '').split(']')[0];
    return fresh.map((st, i) => {
      const o = old[i];
      if (!o || kind(o) !== kind(st) || !(o.done || o.moving)) return st;
      // 12-19 (대표 결정 ②): 새 시각으로 바꾸되 실제로 누른 시각(출발·완료)은 그대로 들고 감 → 매니저 카드에 '실제 07:26 출발'
      //   (전엔 movingAtIso·doneAtIso 가 빠져서 실제 출발 시각·이동 시간 학습·하루 끝 판단이 사라졌음)
      return { ...st, done: !!o.done, doneAt: o.doneAt || null, moving: !!o.moving, movingAtIso: o.movingAtIso || null, doneAtIso: o.doneAtIso || null };
    });
  }

  async saveSchedule(schedule) {
    if (!schedule.id) schedule.id = 'sch_' + this._scheduleUuid();
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    const input = JSON.parse(JSON.stringify(schedule));
    return this._withScheduleMutation(key, input.id, async () => {
      input.timeline = await this.buildTimelineCapped(input);
      const schedules = this._readSchedules(key);
      // 12/28 실무 일정 점검: 본사 수정 창 옆 미리보기 동선(아티스트·일정 id 없이 계산)을 그대로 쓰면 끝 단계가 그날 다음 일정을 못 봐서
      //  창을 열고 그대로 저장만 해도 '같은 장소에서 다음 일정 대기'가 '일정 종료 및 복귀 이동'으로 바뀌던 것 → 저장 때 끝 단계 문구만 다시 맞춤
      try {
        const tl = input.timeline, li = Array.isArray(tl) ? tl.length - 1 : -1;
        if (li >= 0 && typeof wrapStepFor === 'function' && /^\[현장 철수\]/.test(String(tl[li].label || ''))) {
          const w = wrapStepFor(input, schedules);
          tl[li] = { ...tl[li], label: w.label, desc: w.desc };
        }
      } catch (e) { /* 문구 맞추기는 실패해도 저장은 그대로 */ }
      const idx = schedules.findIndex(s => s.id === input.id);
      // 본사가 시각만 고쳐 다시 저장해도 매니저가 이미 누른 단계(완료·이동 중)는 지우지 않음 (11-23 점검 R15)
      if (idx >= 0) input.timeline = this.carryTimelineProgress(schedules[idx], input);
      const saved = { ...(idx >= 0 ? schedules[idx] : {}), ...input, id: input.id };
      const own = this._assertScheduleManagerEdit(idx >= 0 ? schedules[idx] : null, saved, key);
      this._queueSchedule(key, saved, false, own);
      const prevRow = idx >= 0 ? { date: schedules[idx].date, artistId: schedules[idx].artistId, id: schedules[idx].id } : null;
      if (idx >= 0) schedules[idx] = saved; else schedules.push(saved);
      this._writeSchedules(key, schedules);
      this._refreshNeighborWraps(key, saved, prevRow);
      await this.flushPendingSchedules();
      const result = this._readSchedules(key).find(s => s.id === input.id);
      Object.assign(schedule, result || saved);
      return result || saved;
    });
  }

  async updateSchedule(id, updates) {
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    const patch = JSON.parse(JSON.stringify(updates));
    return this._withScheduleMutation(key, id, async () => {
      const schedules = this._readSchedules(key);
      const sch = schedules.find(s => s.id === id);
      if (!sch) return null;
      const own = this._assertScheduleManagerEdit(sch, { ...sch, ...patch, id }, key);
      const was = { date: sch.date, artistId: sch.artistId, id };
      Object.assign(sch, patch, { id });
      this._queueSchedule(key, sch, false, own);
      this._writeSchedules(key, schedules);
      if (['status', 'date', 'startTime', 'artistId', 'location', 'locationAddress'].some(f => f in patch)) { this._refreshNeighborWraps(key, sch, was); }
      this.notifyChange('SCHEDULE_UPDATE');
      await this.flushPendingSchedules();
      return this._readSchedules(key).find(s => s.id === id) || sch;
    });
  }

  async deleteSchedule(id) {
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    return this._withScheduleMutation(key, id, async () => {
      const schedules = this._readSchedules(key);
      const sch = schedules.find(s => s.id === id);
      if (!sch) return false;
      // Pure demo/local rows without any remote association need no upload or delete.
      if (this._scheduleRemoteId(sch) || this._readScheduleOutbox(key)[id]) this._queueSchedule(key, sch, true);
      this._writeSchedules(key, schedules.filter(s => s.id !== id));
      this._refreshNeighborWraps(key, sch);
      this.notifyChange('SCHEDULE_DELETE');
      await this.flushPendingSchedules();
      return true;
    });
  }

  // ── 배차/매니저 중복 충돌 감지 (Conflict Detection) ──
  checkConflict(targetSchedule) {
    if (!targetSchedule || !targetSchedule.date || !targetSchedule.startTime || !targetSchedule.endTime) {
      return { hasConflict: false, conflicts: [] };
    }

    const allSchedules = this.getSchedules();
    const targetStart = targetSchedule.startTime.substring(0, 5);
    const targetEnd = targetSchedule.endTime.substring(0, 5);
    const targetId = targetSchedule.id;

    const conflicts = [];

    // 같은 날짜의 다른 일정 탐색
    allSchedules.forEach(sch => {
      if (sch.id === targetId || sch.date !== targetSchedule.date) return;
      if (sch.status === '취소' || sch.status === 'cancelled') return;

      const schStart = (sch.startTime || '00:00').substring(0, 5);
      const schEnd = (sch.endTime || '23:59').substring(0, 5);

      // 시간대 겹침 확인 (StartA < EndB && StartB < EndA)
      const isOverlap = (targetStart < schEnd && schStart < targetEnd);

      if (isOverlap) {
        // 1. 차량 중복 배차
        if (targetSchedule.vehicleId && sch.vehicleId && targetSchedule.vehicleId === sch.vehicleId) {
          conflicts.push({
            type: 'vehicle',
            vehicleId: sch.vehicleId,
            vehicleName: sch.vehicleName || '차량',
            conflictScheduleTitle: sch.title,
            conflictArtist: sch.artistName,
            conflictTime: `${schStart} ~ ${schEnd}`
          });
        }

        // 2. 매니저 중복 배차
        if (targetSchedule.managerId && sch.managerId && targetSchedule.managerId === sch.managerId) {
          conflicts.push({
            type: 'manager',
            managerId: sch.managerId,
            managerName: sch.managerName || '매니저',
            conflictScheduleTitle: sch.title,
            conflictArtist: sch.artistName,
            conflictTime: `${schStart} ~ ${schEnd}`
          });
        }
      }
    });

    return {
      hasConflict: conflicts.length > 0,
      conflicts: conflicts
    };
  }

  // ── 타임스탬프 상세 히스토리 로그 기록 ──
  async addStatusLog(scheduleId, logEntry) {
    const key = this.getUserStorageKey(HQ_STORAGE_KEYS.SCHEDULES);
    const input = { ...logEntry };
    return this._withScheduleMutation(key, scheduleId, async () => {
      const schedules = this._readSchedules(key);
      const sch = schedules.find(s => s.id === scheduleId);
      if (!sch) return null;
      const now = new Date();
      const newLog = {
        id: 'log_' + this._scheduleUuid(),
        time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
        date: now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'),
        recordedAt: now.toISOString(), label: input.label || '상태 변경', status: input.status || sch.status,
        stepIdx: input.stepIdx !== undefined ? input.stepIdx : null,
        managerName: input.managerName || localStorage.getItem('bp_user_name') || '현장 매니저',
        ...(input.track ? { track: input.track } : {}),   // 실제 지연 학습용: {kind, plannedAt, at} (구간 종류·계획 시각·실제 시각)
        ...(input.ack ? { ack: input.ack } : {}),          // 본사 변경: 담당 매니저의 '확인' 필요 {need, managerId}
        ...(input.ackOf ? { ackOf: input.ackOf, byId: input.byId || null } : {}),   // 매니저의 '확인했습니다'
        ...(input.adjust ? { adjust: { need: true, byId: input.adjust.byId || null } } : {}),   // 매니저의 일정 조정 요청
        ...(input.adjustSeenOf ? { adjustSeenOf: input.adjustSeenOf } : {})                    // 본사가 조정 요청을 확인함
      };
      sch.statusLogs = [newLog, ...(Array.isArray(sch.statusLogs) ? sch.statusLogs : [])];
      this._queueSchedule(key, sch);
      this._writeSchedules(key, schedules);
      this.notifyChange('SCHEDULE_UPDATE');
      await this.flushPendingSchedules();
      return newLog;
    });
  }

  // ── "확인했습니다": 본사가 일정을 등록·변경하면 담당 매니저가 확인했다고 응답 ──
  //  확인 요청 = 본사가 남긴 변경 기록(statusLogs, ack.need) / 응답 = 매니저가 남긴 기록(ackOf = 그 변경 기록 id)
  //  (매니저는 상태 기록만 고칠 수 있으므로 DB 구조 변경 없이 서버 권한 안에서 동작)
  ackState(sch) {
    const logs = Array.isArray(sch?.statusLogs) ? sch.statusLogs : [];
    const req = logs.find(l => l && l.ack && l.ack.need);        // 최신 요청 (기록은 최신이 앞)
    if (!req) return null;
    if (req.ack.managerId && sch.managerId && req.ack.managerId !== sch.managerId) return null; // 담당이 또 바뀌었으면 그 요청은 무효
    const res = logs.find(l => l && l.ackOf === req.id);
    return { pending: !res, request: req, response: res || null };
  }

  // 나(매니저)에게 확인을 기다리는 일정: 오늘 이후, 취소 알림도 포함
  getPendingAcks(managerId) {
    if (!managerId) return [];
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return this.getSchedules().filter(s => {
      if (s.managerId !== managerId) return false;
      const d = new Date((s.date || '') + 'T00:00:00');
      if (!isNaN(d) && d < today) return false;
      const st = this.ackState(s);
      return st && st.pending;
    }).sort((a, b) => (a.date + (a.startTime || '')).localeCompare(b.date + (b.startTime || '')));
  }

  async ackSchedule(scheduleId) {
    const sch = this.getSchedules().find(s => s.id === scheduleId);
    const st = sch && this.ackState(sch);
    if (!st || !st.pending) return null;
    const me = window.SupabaseClient?.currentUser?.id || null;
    return this.addStatusLog(scheduleId, {
      label: '[확인] 담당 매니저가 변경 내용을 확인했습니다',
      ackOf: st.request.id, byId: me,
      managerName: localStorage.getItem('bp_user_name') || '담당 매니저'
    });
  }


  // ── 일정 조정 요청 (CEO플래너에서 가져옴): 매니저가 겹치는 일정을 본사에 조정 요청 ──
  //  요청 = 매니저가 남긴 기록(adjust.need) / 본사 확인 = 본사가 남긴 기록(adjustSeenOf = 요청 id)
  //  단계: asked(요청함) → seen(본사 확인 중) → 겹침이 풀리면 조정됨
  adjustState(sch) {
    const logs = Array.isArray(sch?.statusLogs) ? sch.statusLogs : [];
    const req = logs.find(l => l && l.adjust && l.adjust.need);
    if (!req) return null;
    const seen = logs.find(l => l && l.adjustSeenOf === req.id) || null;
    return { request: req, seen, stage: seen ? 'seen' : 'asked' };
  }

  async requestAdjust(scheduleId, text) {
    const me = window.SupabaseClient?.currentUser?.id || null;
    return this.addStatusLog(scheduleId, {
      label: '[조정 요청] ' + String(text || '앞뒤 일정이 겹쳐요').slice(0, 160),
      adjust: { need: true, byId: me },
      managerName: localStorage.getItem('bp_user_name') || '담당 매니저'
    });
  }

  async seeAdjust(scheduleId) {
    const sch = this.getSchedules().find(s => s.id === scheduleId);
    const st = sch && this.adjustState(sch);
    if (!st || st.seen) return null;
    const who = (localStorage.getItem('admin_bp_user_name') || localStorage.getItem('bp_user_name') || '본사') + ' (본사)';
    return this.addStatusLog(scheduleId, { label: '[조정 요청 확인] 본사가 확인하고 조정 중이에요', adjustSeenOf: st.request.id, managerName: who });
  }

  // 헬퍼
  getArtistName(artistId) {
    const a = this.getArtists().find(x => x.id === artistId);
    return a ? a.name : artistId;
  }
  getManagerName(managerId) {
    const m = this.getManagers().find(x => x.id === managerId);
    return m ? m.name : managerId;
  }
  getVehicleName(vehicleId) {
    const v = this.getVehicles().find(x => x.id === vehicleId);
    return v ? v.name : vehicleId;
  }

  // 실시간 경로 및 요일/시간대별 미래 교통 정체 예측 기반 자동차 소요시간(분) 조회
  // ── 이동 소요시간: 그 날짜·그 시각에 '도착'하는 기준으로 예측 ──
  //  1) 티맵 타임머신 (미래 날짜·시간 예측 교통)  2) 현재 실시간 교통 (과거·당장 출발)  3) 거리 기반 추정
  async getTravelDuration(originText, destText, fallbackMin = 45, targetDateStr = null, arriveTimeStr = null) {
    if (!originText || !destText) return { minutes: fallbackMin, isRealtime: false, note: '기본값' };
    const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
    // 개인 매니저 무료: 교통 예측(티맵) 없이 거리·시간대 추정만 (유료 기능)
    const trafficOk = typeof Plan === 'undefined' || Plan.can('traffic');
    try {
      if (!trafficOk) throw new Error('traffic_locked');
      const [a, b] = (typeof KakaoAPI !== 'undefined' && KakaoAPI.geocode)
        ? await Promise.all([KakaoAPI.geocode(originText), KakaoAPI.geocode(destText)]) : [null, null];
      if (a && b) {
        const at = (targetDateStr && arriveTimeStr) ? `${targetDateStr}T${arriveTimeStr}` : null;
        const atMs = at ? new Date(at + ':00+09:00').getTime() : NaN;
        const d0 = new Date((targetDateStr || '') + 'T00:00:00');
        const label = isNaN(d0) ? '' : `${d0.getMonth() + 1}/${d0.getDate()}(${DAYS[d0.getDay()]}) `;
        if (at && atMs > Date.now() + 10 * 60000 && typeof TmapAPI !== 'undefined' && TmapAPI.getRouteTimeAt) {
          const m = await TmapAPI.getRouteTimeAt(a.x, a.y, b.x, b.y, at, 'arrive');
          if (m) return { minutes: m, isRealtime: true, predicted: true, note: '그날 교통 예측', provider: 'tmap_timemachine' };
        }
        let m = null;
        if (typeof TmapAPI !== 'undefined' && TmapAPI.getRouteTime) m = await TmapAPI.getRouteTime(a.x, a.y, b.x, b.y);
        if (!m && typeof KakaoAPI !== 'undefined' && KakaoAPI.getRouteTime) m = await KakaoAPI.getRouteTime(a.x, a.y, b.x, b.y);
        if (m) return { minutes: m, isRealtime: true, predicted: false, note: '현재 교통 기준', provider: 'realtime' };
      }
    } catch (e) { if (trafficOk) console.warn('예측 소요시간 조회 실패, 추정값 사용:', e); }
    const est = await this._estimateTravelDuration(originText, destText, fallbackMin, targetDateStr, arriveTimeStr);
    return { ...est, predicted: false, note: '거리·시간대 기준 추정' };
  }

  async _estimateTravelDuration(originText, destText, fallbackMin = 45, targetDateStr = null, targetTimeStr = null) {
    if (!originText || !destText) {
      return { minutes: fallbackMin, isRealtime: false, note: '기본값' };
    }

    try {
      let cleanOrigin = originText.trim();
      let cleanDest = destText.trim();

      // 요일 및 시간대 분석
      let targetDate = new Date();
      if (targetDateStr) {
        const parts = targetDateStr.split('-');
        if (parts.length === 3) {
          targetDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        }
      }
      const dayOfWeek = targetDate.getDay(); // 0: 일, 1: 월, 2: 화, 3: 수, 4: 목, 5: 금, 6: 토
      const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
      const dayName = dayNames[dayOfWeek];

      let targetHour = 10;
      let targetMin = 0;
      if (targetTimeStr) {
        const tParts = targetTimeStr.split(':');
        const th = parseInt(tParts[0], 10), tm = parseInt(tParts[1], 10);
        targetHour = Number.isFinite(th) ? th : 10;
        targetMin = Number.isFinite(tm) ? tm : 0;
      }
      const timeDecimal = targetHour + (targetMin / 60);

      // 1. 출발지/목적지 좌표 검색
      let startP = [];
      if (typeof KakaoAPI !== 'undefined') startP = await KakaoAPI.searchPlace(cleanOrigin);
      if ((!startP || startP.length === 0) && typeof TmapAPI !== 'undefined') startP = await TmapAPI.searchPlace(cleanOrigin);

      let destP = [];
      if (typeof KakaoAPI !== 'undefined') destP = await KakaoAPI.searchPlace(cleanDest);
      if ((!destP || destP.length === 0) && typeof TmapAPI !== 'undefined') destP = await TmapAPI.searchPlace(cleanDest);

      let baseDurationMin = fallbackMin;
      let distanceKm = 15;

      if (startP && startP.length > 0 && destP && destP.length > 0) {
        const startX = Number(startP[0].x);
        const startY = Number(startP[0].y);
        const endX = Number(destP[0].x);
        const endY = Number(destP[0].y);

        // 직선 거리(Haversine) 기반 실제 주행 거리 추정
        const R = 6371; // km
        const dLat = (endY - startY) * Math.PI / 180;
        const dLon = (endX - startX) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(startY * Math.PI / 180) * Math.cos(endY * Math.PI / 180) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const crowDist = R * c;
        distanceKm = crowDist * 1.35; // 실제 도시고속도로 주행 굴곡 계수

        // 심야 원활 기준 기본 주행시간 (시속 50~60km 환산)
        baseDurationMin = Math.max(12, Math.ceil((distanceKm / 55) * 60));
      }

      // 2. 요일 및 시간대별 현실적인 교통 정체 가중치 (Traffic Multiplier) 산출
      let trafficMultiplier = 1.0;
      let trafficNote = '';

      if (dayOfWeek === 5) {
        // 🔴 금요일 (주중 최대 교통량 & 올림픽대로/강변북로/한강교량 병목)
        if (timeDecimal >= 7.5 && timeDecimal <= 10.5) {
          trafficMultiplier = 2.1; // 금요일 출근 피크 (청담↔상암 약 55~65분)
          trafficNote = '금요일 오전 출근 정체 반영';
        } else if (timeDecimal > 10.5 && timeDecimal <= 16.5) {
          trafficMultiplier = 1.85; // 금요일 낮 시간대 (청담↔상암 약 50~58분)
          trafficNote = '금요일 낮 정체 반영';
        } else if (timeDecimal > 16.5 && timeDecimal <= 20.5) {
          trafficMultiplier = 2.4; // 금요일 퇴근 극심 정체 (청담↔상암 약 65~75분)
          trafficNote = '금요일 퇴근 피크 정체 반영';
        } else if (timeDecimal > 20.5 && timeDecimal <= 22.5) {
          trafficMultiplier = 1.4;
          trafficNote = '금요일 야간 정체 반영';
        } else {
          trafficMultiplier = 1.0; // 심야
          trafficNote = '금요일 심야 원활';
        }
      } else if (dayOfWeek >= 1 && dayOfWeek <= 4) {
        // 🟡 월~목 (평일)
        if (timeDecimal >= 7.5 && timeDecimal <= 10.0) {
          trafficMultiplier = 1.9; // 평일 출근 피크 (약 48~55분)
          trafficNote = '평일 출근 정체 반영';
        } else if (timeDecimal > 10.0 && timeDecimal <= 16.5) {
          trafficMultiplier = 1.6; // 평일 낮 시간대 (약 40~48분)
          trafficNote = '평일 낮 이동 반영';
        } else if (timeDecimal > 16.5 && timeDecimal <= 20.0) {
          trafficMultiplier = 2.1; // 평일 퇴근 피크 (약 55~65분)
          trafficNote = '평일 퇴근 정체 반영';
        } else {
          trafficMultiplier = 1.0;
          trafficNote = '평일 심야 원활';
        }
      } else {
        // 🟢 주말 (토/일)
        if (timeDecimal >= 11.0 && timeDecimal <= 19.0) {
          trafficMultiplier = 1.5; // 주말 나들이/도심 정체
          trafficNote = '주말 도심 정체 반영';
        } else {
          trafficMultiplier = 1.0;
          trafficNote = '주말 이른아침/심야 원활';
        }
      }

      // 한강 횡단(강남 ↔ 강북) 추가 병목 보정 (청담/강남 ↔ 상암/마포/여의도/KBS/SBS/MBC 등)
      const isGangnam = (t) => /청담|강남|논현|역삼|삼성|압구정|신사(?!옥)|서초/i.test(t);   // 'MBC 신사옥'은 신사동 아님 (11-28)
      const isGangbukOrWest = (t) => /상암|마포|mbc|sbs|kbs|jtbc|여의도|합정|홍대|일산|고양|성산/i.test(t);
      if ((isGangnam(cleanOrigin) && isGangbukOrWest(cleanDest)) || (isGangnam(cleanDest) && isGangbukOrWest(cleanOrigin))) {
        baseDurationMin = Math.max(baseDurationMin, 24); // 최소 기준거리 보장
        if (dayOfWeek === 5 && (timeDecimal >= 8 && timeDecimal <= 20)) {
          baseDurationMin = Math.max(baseDurationMin, 27);
        }
      }

      // 3. 최종 예상 시간 산출 + 현장 주차 및 진입 안전 버퍼(5분)
      const calculatedMin = Math.round(baseDurationMin * trafficMultiplier) + 5;
      const finalMinutes = Math.max(15, calculatedMin);

      return {
        minutes: finalMinutes,
        isRealtime: true,
        note: `${targetDateStr ? `${targetDateStr.slice(5)}(${dayName}) ` : ''}${targetTimeStr || ''} ${trafficNote} (~${finalMinutes}분)`,
        provider: 'TmapTrafficPredict'
      };
    } catch (e) {
      console.warn('예측 소요시간 조회 실패, 기본값 적용:', e);
      return { minutes: fallbackMin, isRealtime: false, note: '기본 추정' };
    }
  }

  // 매니저용 스마트 동선 타임라인 비동기 정밀 역산 생성기 (일정 날짜/시간대별 교통 예측 반영)
  async generateSmartTimelineAsync(schedule) {
    const timeline = [];
    const mainStartTime = schedule.startTime || '10:00';
    const scheduleDate = schedule.date || (new Date().toISOString().split('T')[0]);
    const [startH, startM] = mainStartTime.split(':').map(Number);
    const startMinutes = (Number.isFinite(startH) ? startH : 10) * 60 + (Number.isFinite(startM) ? startM : 0);   // 0시(자정)도 그대로

    const waitBuffer = arriveBufferFor(schedule);
    const travelBuffer = Number(localStorage.getItem('bp_buffer_travel') !== null ? localStorage.getItem('bp_buffer_travel') : 10);

    const fmt = (min) => {
      const positiveMin = ((min % 1440) + 1440) % 1440;
      const h = Math.floor(positiveMin / 60);
      const m = positiveMin % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    // 자정 전으로 넘어가는 시각(예: 00:30 일정 → 23:20 출발)은 교통 예측 날짜도 전날로
    const dayOf = (min) => {
      const off = Math.floor(min / 1440);
      if (!off) return scheduleDate;
      const d = new Date(scheduleDate + 'T12:00:00'); d.setDate(d.getDate() + off);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };
    const targetArriveMinutes = startMinutes - waitBuffer;
    const departurePlace = (typeof schedule.departure === 'object' ? schedule.departure?.place : schedule.departure) || '숙소';
    const departureAddress = (typeof schedule.departure === 'object' ? schedule.departure?.address : null) || departurePlace;
    const mainLocation = schedule.locationAddress || schedule.location || schedule.title || '현장';

    if (schedule.shop && schedule.shop.needed) {
      const shopName = schedule.shop.name || '헤메샵';
      const shopAddress = schedule.shop.address || shopName;
      const defaultShopMin = Number(localStorage.getItem('bp_buffer_shop') || 90);
      const shopDuration = Number(schedule.shop.durationMin) || defaultShopMin;

      // 1. [헤메샵 ➡️ 메인 현장] 해당 날짜/시간대 이동 소요시간 정밀 예측
      const travelShopToMainInfo = await this.getTravelDuration(shopAddress, mainLocation, 25, dayOf(targetArriveMinutes), fmt(targetArriveMinutes));
      const travelShopToMain = travelShopToMainInfo.minutes;
      const restShopToMain = restStopMin(travelShopToMain);
      const totalShopToMain = travelShopToMain + travelBuffer + restShopToMain;

      let shopDepartMinutes = targetArriveMinutes - totalShopToMain;
      let shopArriveMinutes = shopDepartMinutes - shopDuration;

      // 2. [숙소/출발지 ➡️ 헤메샵] 해당 날짜/아침 시간대 이동 소요시간 정밀 예측
      const travelDepartToShopInfo = await this.getTravelDuration(departureAddress, shopAddress, 20, dayOf(shopArriveMinutes), fmt(shopArriveMinutes));
      const travelDepartToShop = travelDepartToShopInfo.minutes;
      const restDepartToShop = restStopMin(travelDepartToShop);
      const totalDepartToShop = travelDepartToShop + travelBuffer + restDepartToShop;

      // 12/22 정밀 점검: 샵을 거쳐 '이어서 출발'하는 일정도 앞 일정이 끝나기 전에는 못 나감 (샵 미경유와 같은 규칙)
      //   예전엔 앞 라디오(10~11시) 중인 10:01에 출발·10:57 샵 도착으로 잡히고 경고도 없었음 → 앞 일정 끝에 출발, 뒤 단계도 같이 밀고 '몇 분 늦음'
      const shopHeld = holdChainDepart(shopArriveMinutes - totalDepartToShop, schedule, typeof this.getSchedules === 'function' ? this.getSchedules() : [], targetArriveMinutes, fmt);
      const shopLate = shopHeld.departMinutes - (shopArriveMinutes - totalDepartToShop);
      shopArriveMinutes += shopLate; shopDepartMinutes += shopLate;
      const departMinutes = shopHeld.departMinutes;

      timeline.push({
        time: fmt(departMinutes), dayOffset: Math.floor((departMinutes) / 1440),
        label: `[픽업 출발] ${departurePlace} 픽업 및 출발`,
        desc: `이동 약 ${travelDepartToShop}분 + 버퍼 ${travelBuffer}분${restDepartToShop ? ` + 휴게소 ${restDepartToShop}분` : ''} 배정 (예상 소요 약 ${travelDepartToShop + travelBuffer + restDepartToShop}분 · ${travelDepartToShopInfo.note})`,
        done: false
      });

      timeline.push({
        time: fmt(shopArriveMinutes), dayOffset: Math.floor((shopArriveMinutes) / 1440),
        label: `[헤어·메이크업] ${shopName} 도착 및 스타일링`,
        desc: `소요시간 약 ${shopDuration}분 (${schedule.shop.address || ''})`,
        done: false
      });

      timeline.push({
        time: fmt(shopDepartMinutes), dayOffset: Math.floor((shopDepartMinutes) / 1440),
        label: `[현장 이동] 현장(${schedule.location || '행사장'})으로 출발`,
        desc: `이동 약 ${travelShopToMain}분 + 버퍼 ${travelBuffer}분${restShopToMain ? ` + 휴게소 ${restShopToMain}분` : ''} 배정 (예상 소요 약 ${travelShopToMain + travelBuffer + restShopToMain}분 · ${travelShopToMainInfo.note})${shopHeld.note}`,
        done: false
      });
    } else if (samePlace(departureAddress, mainLocation) || samePlace(departureAddress, `${schedule.locationAddress || ''} ${schedule.location || ''}`)) {
      // 출발지가 곧 현장 (벡스코 리허설 → 같은 벡스코 공연, 사옥 → 사옥 회의실): 이동 단계 없음 (12-09)
    } else {
      // 샵 미경유: [숙소/출발지 ➡️ 메인 현장] 일정 날짜/시간대별 정밀 예측
      const travelDepartToMainInfo = await this.getTravelDuration(departureAddress, mainLocation, 40, dayOf(targetArriveMinutes), fmt(targetArriveMinutes));
      const travelDepartToMain = travelDepartToMainInfo.minutes;
      const restDepartToMain = restStopMin(travelDepartToMain);
      const totalDepartToMain = travelDepartToMain + travelBuffer + restDepartToMain;

      const held = holdChainDepart(targetArriveMinutes - totalDepartToMain, schedule, typeof this.getSchedules === 'function' ? this.getSchedules() : [], targetArriveMinutes, fmt);
      const departMinutes = held.departMinutes;

      timeline.push({
        time: fmt(departMinutes), dayOffset: Math.floor((departMinutes) / 1440),
        label: (typeof schedule.departure === 'object' ? schedule.departure?.place || schedule.departure?.address : schedule.departure) ? `[현장 이동] ${departurePlace} 출발 및 이동` : '[현장 이동] 현장으로 출발',
        desc: `이동 약 ${travelDepartToMain}분 + 버퍼 ${travelBuffer}분${restDepartToMain ? ` + 휴게소 ${restDepartToMain}분` : ''} 배정 (예상 소요 약 ${travelDepartToMain + travelBuffer + restDepartToMain}분 · ${travelDepartToMainInfo.note})${held.note}`,
        done: false
      });
    }

    timeline.push({
      time: schedule.startTime, dayOffset: 0,
      label: `[메인 일정] ${schedule.title}`,
      desc: `장소: ${schedule.location || '현장'} ${schedule.locationAddress ? `(${schedule.locationAddress})` : ''} / ${waitBuffer}분 전(${fmt(targetArriveMinutes)}) ${arriveDescFor(schedule)} 후 정시 시작`,
      done: false
    });

    if (schedule.endTime) {
      timeline.push({
        time: schedule.endTime, dayOffset: (String(schedule.endTime) < String(schedule.startTime) ? 1 : 0),
        label: wrapStepFor(schedule, (this && typeof this.getSchedules === 'function') ? this.getSchedules() : []).label,
        desc: wrapStepFor(schedule, (this && typeof this.getSchedules === 'function') ? this.getSchedules() : []).desc,
        done: false
      });
    }

    return addWakeStep(timeline, schedule, typeof this.getSchedules === 'function' ? this.getSchedules() : []);
  }

  // 매니저용 스마트 동선 타임라인 역산 생성기 (동기 기본형)
  generateAutoTimeline(schedule) {
    const timeline = [];
    const mainStartTime = schedule.startTime || '10:00';
    const [startH, startM] = mainStartTime.split(':').map(Number);
    const startMinutes = (Number.isFinite(startH) ? startH : 10) * 60 + (Number.isFinite(startM) ? startM : 0);   // 0시(자정)도 그대로

    const waitBuffer = arriveBufferFor(schedule);
    const travelBuffer = Number(localStorage.getItem('bp_buffer_travel') !== null ? localStorage.getItem('bp_buffer_travel') : 10);

    const fmt = (min) => {
      const positiveMin = ((min % 1440) + 1440) % 1440;
      const h = Math.floor(positiveMin / 60);
      const m = positiveMin % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const targetArriveMinutes = startMinutes - waitBuffer;

    if (schedule.shop && schedule.shop.needed) {
      const defaultShopMin = Number(localStorage.getItem('bp_buffer_shop') || 90);
      const shopDuration = Number(schedule.shop.durationMin) || defaultShopMin;
      const shopText = `${schedule.shop.address || ''} ${schedule.shop.name || ''}`;
      const travelShopToMain = roughTravelMin(shopText, `${schedule.locationAddress || ''} ${schedule.location || ''}`, 20).minutes;
      const restShopToMain = restStopMin(travelShopToMain);
      const totalShopToMain = travelShopToMain + travelBuffer + restShopToMain;
      let shopDepartMinutes = targetArriveMinutes - totalShopToMain;
      let shopArriveMinutes = shopDepartMinutes - shopDuration;
      const travelDepartToShop = roughTravelMin((schedule.departure && (schedule.departure.address || schedule.departure.place)) || '', shopText, 15).minutes;
      const restDepartToShop = restStopMin(travelDepartToShop);
      const totalDepartToShop = travelDepartToShop + travelBuffer + restDepartToShop;
      // 12/22 정밀 점검: 샵 경유 '이어서 출발'도 앞 일정 끝 전에는 못 나감 (위 비동기 계산과 같게)
      const shopHeld = holdChainDepart(shopArriveMinutes - totalDepartToShop, schedule, typeof this.getSchedules === 'function' ? this.getSchedules() : [], targetArriveMinutes, fmt);
      const shopLate = shopHeld.departMinutes - (shopArriveMinutes - totalDepartToShop);
      shopArriveMinutes += shopLate; shopDepartMinutes += shopLate;
      const departMinutes = shopHeld.departMinutes;

      timeline.push({
        time: fmt(departMinutes), dayOffset: Math.floor((departMinutes) / 1440),
        label: `[픽업 출발] ${schedule.departure?.place || '숙소'} 픽업 및 출발`,
        desc: `이동 약 ${travelDepartToShop}분 + 버퍼 ${travelBuffer}분${restDepartToShop ? ` + 휴게소 ${restDepartToShop}분` : ''} 배정 (예상 소요 약 ${travelDepartToShop + travelBuffer + restDepartToShop}분 · 임시 추정, 동선 다시 계산 필요)`,
        done: false
      });
      timeline.push({
        time: fmt(shopArriveMinutes), dayOffset: Math.floor((shopArriveMinutes) / 1440),
        label: `[헤어·메이크업] ${schedule.shop.name || '헤메샵'} 도착 및 스타일링`,
        desc: `소요시간 약 ${shopDuration}분 (${schedule.shop.address || ''})`,
        done: false
      });
      timeline.push({
        time: fmt(shopDepartMinutes), dayOffset: Math.floor((shopDepartMinutes) / 1440),
        label: `[현장 이동] 현장(${schedule.location || '행사장'})으로 출발`,
        desc: `이동 약 ${travelShopToMain}분 + 버퍼 ${travelBuffer}분${restShopToMain ? ` + 휴게소 ${restShopToMain}분` : ''} 배정 (예상 소요 약 ${travelShopToMain + travelBuffer + restShopToMain}분 · 임시 추정, 동선 다시 계산 필요)${shopHeld.note}`,
        done: false
      });
    } else if (samePlace((schedule.departure && (schedule.departure.address || schedule.departure.place)) || '', `${schedule.locationAddress || ''} ${schedule.location || ''}`)) {
      // 출발지가 곧 현장 (벡스코 리허설 → 같은 벡스코 공연, 사옥 → 사옥 회의실): 이동 단계 없음 (12-09)
    } else {
      const travelDepartToMain = roughTravelMin((schedule.departure && (schedule.departure.address || schedule.departure.place)) || '', `${schedule.locationAddress || ''} ${schedule.location || ''}`, 35).minutes;
      const restDepartToMain = restStopMin(travelDepartToMain);
      const totalDepartToMain = travelDepartToMain + travelBuffer + restDepartToMain;
      const held = holdChainDepart(targetArriveMinutes - totalDepartToMain, schedule, typeof this.getSchedules === 'function' ? this.getSchedules() : [], targetArriveMinutes, fmt);
      const departMinutes = held.departMinutes;

      timeline.push({
        time: fmt(departMinutes), dayOffset: Math.floor((departMinutes) / 1440),
        label: `[현장 이동] ${schedule.departure?.place || '출발지'} 출발 및 이동`,
        desc: `이동 약 ${travelDepartToMain}분 + 버퍼 ${travelBuffer}분${restDepartToMain ? ` + 휴게소 ${restDepartToMain}분` : ''} 배정 (예상 소요 약 ${travelDepartToMain + travelBuffer + restDepartToMain}분 · 임시 추정, 동선 다시 계산 필요)${held.note}`,
        done: false
      });
    }

    timeline.push({
      time: schedule.startTime, dayOffset: 0,
      label: `[메인 일정] ${schedule.title}`,
      desc: `장소: ${schedule.location || '현장'} / ${waitBuffer}분 전(${fmt(targetArriveMinutes)}) ${arriveDescFor(schedule)} 후 정시 시작`,
      done: false
    });

    if (schedule.endTime) {
      timeline.push({
        time: schedule.endTime, dayOffset: (String(schedule.endTime) < String(schedule.startTime) ? 1 : 0),
        label: wrapStepFor(schedule, (this && typeof this.getSchedules === 'function') ? this.getSchedules() : []).label,
        desc: wrapStepFor(schedule, (this && typeof this.getSchedules === 'function') ? this.getSchedules() : []).desc,
        done: false
      });
    }

    return addWakeStep(timeline, schedule, typeof this.getSchedules === 'function' ? this.getSchedules() : []);
  }

  notifyChange(type, payload = null) {
    try {
      if (this.broadcast) {
        this.broadcast.postMessage({ type, payload, timestamp: Date.now() });
      }
    } catch (e) {
      console.warn('BroadcastChannel error:', e);
    }
    try {
      window.dispatchEvent(new CustomEvent('hq-store-change', { detail: { type, payload, timestamp: Date.now() } }));
      window.dispatchEvent(new Event('storage'));
    } catch (e) { }
  }
}

// Global HQ Store Instance
window.hqStore = new HQDataStore();

// ── 서버 저장 상태 표시: 보내지 못한 일정이 있거나 서버가 거절했을 때만 화면 아래에 작게 뜬다 ──
(function () {
  if (typeof document === 'undefined') return;
  let lastFail = null;
  function el() {
    let b = document.getElementById('sync-badge');
    if (!b) {
      b = document.createElement('button');
      b.id = 'sync-badge';
      b.type = 'button';
      b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(70px + env(safe-area-inset-top));z-index:9990;display:none;align-items:center;gap:6px;max-width:calc(100vw - 32px);padding:9px 14px;border-radius:999px;border:0;font:700 13px/1.3 -apple-system,BlinkMacSystemFont,"Pretendard","Apple SD Gothic Neo",sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.18);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
      b.onclick = async () => {
        b.textContent = '서버와 맞추는 중…';
        lastFail = null;
        try { await window.hqStore.requestSync(0); } catch (e) { }
        render();
      };
      (document.body || document.documentElement).appendChild(b);
    }
    return b;
  }
  function render() {
    if (!document.body) return;
    const st = window.hqStore?.getScheduleSyncState?.() || { pending: 0 };
    const offline = navigator.onLine === false;
    const b = el();
    let text = '', bg = '', fg = '#fff';
    if (lastFail && !st.pending) { text = '⚠️ 서버가 일부 변경을 거절했어요 · 눌러서 다시 맞추기'; bg = '#b91c1c'; }
    else if (st.pending && offline) { text = '📴 오프라인 · 보낼 변경 ' + st.pending + '건 (연결되면 자동 전송)'; bg = '#334155'; }
    else if (st.pending) { text = '⏳ 서버 저장 대기 ' + st.pending + '건 · 눌러서 다시 보내기'; bg = '#b45309'; }
    // 데모(서버 로그인 없음)에서는 보낼 서버가 없으니 띄우지 않음
    if (!window.SupabaseClient?.currentUser) text = '';
    if (!text) { b.style.display = 'none'; return; }
    b.textContent = text; b.style.background = bg; b.style.color = fg; b.style.display = 'flex';
  }
  window.addEventListener('hq-store-change', (e) => {
    const type = e.detail?.type;
    if (type === 'SCHEDULE_SYNC_FAILED') {
      const f = e.detail?.payload?.failures || [];
      lastFail = f.some(x => x.permanent) ? Date.now() : lastFail;
    }
    if (type === 'SCHEDULE_SYNCED' || type === 'SUPABASE_REFRESHED') { if (lastFail && Date.now() - lastFail > 15000) lastFail = null; }
    if (/SYNC|SCHEDULE|SUPABASE/.test(type || '')) setTimeout(render, 0);
  });
  window.addEventListener('online', render);
  window.addEventListener('offline', render);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
  window.SyncBadge = { render, clear() { lastFail = null; render(); } };
})();

/* ===================================================
   🎭 AuthPersona — Role-Based Access Control (RBAC) & Persona Switcher
   =================================================== */
window.AuthPersona = {
  ROLES: {
    ceo: {
      key: 'ceo',
      id: 'mgr_0',
      name: '홍길동 대표이사',
      role: 'ceo',
      email: 'ceo@star-ent.com',
      badge: '👑 대표 (CEO)',
      shortBadge: '👑 CEO',
      color: '#f59e0b',
      assignedArtists: ['art_1', 'art_2', 'art_3', 'art_4', 'art_5'],
      desc: '전사 일정 & 비공개 일정, 전사 통계 열람'
    },
    hq_admin: {
      key: 'hq_admin',
      id: 'mgr_1',
      name: '김태현 총괄팀장',
      role: 'hq_admin',
      email: 'admin@star-ent.com',
      badge: '🏢 본사 총괄 (HQ)',
      shortBadge: '🏢 HQ 총괄',
      color: '#4C57D6',
      assignedArtists: ['art_1', 'art_2', 'art_3', 'art_4', 'art_5'],
      desc: '전체 일정 등록/수정, 배차 관리, 비공개 관리'
    },
    manager: {
      key: 'manager',
      id: 'mgr_2',
      name: '박진우 현장매니저',
      role: 'manager',
      email: 'manager.park@star-ent.com',
      badge: '🚗 현장 매니저',
      shortBadge: '🚗 현장 매니저',
      color: '#ec4899',
      assignedArtists: ['art_1'],
      desc: '루나스 전담 배정, 타임스탬프 갱신, 카톡 브리핑, 내비'
    },
    staff: {
      key: 'staff',
      id: 'mgr_6',
      name: '이수진 수석실장 (헤메)',
      role: 'staff',
      email: 'staff.lee@star-ent.com',
      badge: '🎧 외부 스태프',
      shortBadge: '🎧 외부 스태프',
      color: '#14b8a6',
      assignedArtists: ['art_1', 'art_2'],
      desc: '외부 스태프 전용 클린 뷰 (타임라인/장소/콜타임 중심)'
    }
  },

  getCurrentRole() {
    const profile = window.SupabaseClient?.currentProfile;
    if (!window.SupabaseClient?.currentUser || !profile) return 'staff';
    return profile.role === 'indie_manager' ? 'manager' : profile.role;
  },

  getCurrentUser() {
    const role = this.getCurrentRole();
    const profile = window.SupabaseClient?.currentProfile;
    const user = window.SupabaseClient?.currentUser;
    return {
      ...(this.ROLES[role] || this.ROLES.staff), id: user?.id || '',
      name: profile?.name || '', email: user?.email || '', role
    };
  },

  canViewSecret(schedule) {
    const user = window.SupabaseClient?.currentUser;
    if (!user) return false;
    const role = this.getCurrentRole();
    if (role === 'ceo' || role === 'hq_admin') return true;
    return role === 'manager' && !!schedule && schedule.managerId === user.id;
  },

  login() {
    return { success: false, message: '이 방법으로는 로그인할 수 없어요. 회사 이메일로 로그인해 주세요.' };
  },

  async logout(redirectUrl = 'index.html') {
    if (window.SupabaseClient) {
      try {
        await window.SupabaseClient.signOut();
      } catch (e) { }
    }
    localStorage.removeItem('bp_user_role');
    localStorage.removeItem('bp_user_name');
    localStorage.removeItem('bp_user_email');
    localStorage.removeItem('bp_company_name');
    localStorage.removeItem('bp_manager_id');
    localStorage.removeItem('bp_assigned_artists');
    localStorage.removeItem('bp_logged_in');
    localStorage.removeItem('bp_manager_filter');
    localStorage.removeItem('bp_onboarded');

    window.location.href = redirectUrl;
  }
};
