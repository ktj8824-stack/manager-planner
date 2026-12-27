/* =========================================
   RoadPlanner — Entertainment Venues & Staff Data
   ========================================= */

const COURSES = [
  { id:1, name:'상암 SBS 프리즘타워', region:'서울 마포', lat:37.5786, lng:126.8922, addr:'서울 마포구 상암산로 82' },
  { id:2, name:'여의도 KBS 신관공개홀', region:'서울 영등포', lat:37.5242, lng:126.9164, addr:'서울 영등포구 여의서로 43' },
  { id:3, name:'상암 MBC 미디어센터', region:'서울 마포', lat:37.5815, lng:126.8905, addr:'서울 마포구 성암로 267' },
  { id:4, name:'상암 CJ ENM 센터', region:'서울 마포', lat:37.5791, lng:126.8892, addr:'서울 마포구 상암산로 66' },
  { id:5, name:'일산 MBC 드림센터', region:'경기 고양', lat:37.6553, lng:126.7718, addr:'경기 고양시 일산동구 호수로 596' },
  { id:6, name:'일산 JTBC 스튜디오', region:'경기 고양', lat:37.6656, lng:126.7589, addr:'경기 고양시 일산동구 한류월드로 270' },
  { id:7, name:'목동 SBS 방송센터', region:'서울 양천', lat:37.5282, lng:126.8758, addr:'서울 양천구 목동서로 161' },
  { id:8, name:'올림픽공원 KSPO DOME', region:'서울 송파', lat:37.5182, lng:127.1256, addr:'서울 송파구 올림픽로 424' },
  { id:9, name:'고척스카이돔', region:'서울 구로', lat:37.4982, lng:126.8670, addr:'서울 구로구 경인로 430' },
  { id:10, name:'인스파이어 아레나', region:'인천 영종', lat:37.4601, lng:126.5089, addr:'인천 중구 공항문화로 127' },
  { id:11, name:'청담 알루(ALUU) 본점', region:'서울 강남', lat:37.5242, lng:127.0456, addr:'서울 강남구 도산대로75길 17' },
  { id:12, name:'청담 정샘물 인스피레이션', region:'서울 강남', lat:37.5254, lng:127.0412, addr:'서울 강남구 압구정로79길 19' },
  { id:13, name:'빛마루 방송지원센터', region:'경기 고양', lat:37.6614, lng:126.7649, addr:'경기 고양시 일산동구 태극로 60' },
  { id:14, name:'파주 스튜디오 프리즘', region:'경기 파주', lat:37.7453, lng:126.7368, addr:'경기 파주시 탄현면 갈현리' },
  { id:15, name:'코엑스 D홀', region:'서울 강남', lat:37.5118, lng:127.0591, addr:'서울 강남구 영동대로 513' },
  { id:16, name:'동대문 DDP 아트홀', region:'서울 중구', lat:37.5669, lng:127.0094, addr:'서울 중구 을지로 281' },
  { id:17, name:'성수 복합스튜디오 에스팩토리', region:'서울 성동', lat:37.5415, lng:127.0561, addr:'서울 성동구 성수이로14길 14' },
  { id:18, name:'제주 신화월드 컨벤션', region:'제주', lat:33.3042, lng:126.3189, addr:'제주 서귀포시 안덕면 신화역사로304번길 38' }
];

const COMPANIONS = [
  { id:1, name:'헤어디자이너 (수석)', emoji:'💇', color:'#ec4899' },
  { id:2, name:'메이크업 실장', emoji:'💄', color:'#f43f5e' },
  { id:3, name:'스타일리스트 팀장', emoji:'👗', color:'#8b5cf6' },
  { id:4, name:'현장 전담 경호팀', emoji:'🛡️', color:'#3b82f6' },
  { id:5, name:'총괄 프로듀서(PD)', emoji:'🎬', color:'#10b981' },
  { id:6, name:'로드 매니저', emoji:'🚗', color:'#f59e0b' }
];

const RESTAURANTS = {
  1: {
    before:[
      { id:101,name:'상암 24시 누리꿈 콩나물국밥',distance:'400m',distMin:2,rating:4.4,reviews:156,cat:'국밥/해장',open:'24시간',features:['24시간 영업','새벽 사녹 전 든든한 식사','주차 편리'],menus:['전주 콩나물국밥','황태해장국'],phone:'02-3153-1234',emoji:'🍲',tag:'새벽 사녹 필수코스',lat:37.579,lng:126.891 },
      { id:102,name:'상암 롤링핀 브런치 & 샌드위치',distance:'350m',distMin:3,rating:4.6,reviews:210,cat:'카페/샌드위치',open:'06:30',features:['아침 6시 30분 오픈','스태프 단체 샌드위치 포장','커피 테이크아웃 빠름'],menus:['클럽 샌드위치 박스','아메리카노'],phone:'02-3153-5678',emoji:'🥪',tag:'스태프 간식 추천',lat:37.578,lng:126.893 },
      { id:103,name:'상암 전주현대옥 DMC점',distance:'500m',distMin:4,rating:4.5,reviews:180,cat:'한식',open:'06:00',features:['이른 아침 오픈','속 편한 국밥','깔끔한 밑반찬'],menus:['남부시장식 콩나물국밥','오징어사리'],phone:'02-3153-9012',emoji:'🥘',tag:'든든한 한끼',lat:37.580,lng:126.890 },
    ],
    after:[
      { id:201,name:'상암 일미락 (프라이빗 룸 고깃집)',distance:'600m',distMin:5,rating:4.8,reviews:340,cat:'구이/한우',open:'11:30',features:['개별 룸 완비 (보안 철저)','아티스트 및 제작진 회식 단골','발렛파킹'],menus:['통삼겹살','한우 꽃등심','칼비빔면'],phone:'02-3153-3456',emoji:'🥩',tag:'방송가 회식 1위',lat:37.577,lng:126.894 },
      { id:202,name:'상암 배꼽집 (평양냉면/한우)',distance:'450m',distMin:4,rating:4.7,reviews:295,cat:'한우/냉면',open:'11:00',features:['수요미식회 방영','룸 보유','일정 종료 후 든든한 보양식'],menus:['이베리코 생구이','평양냉면','갈비탕'],phone:'02-3153-7890',emoji:'🍖',tag:'연예인 단골 맛집',lat:37.579,lng:126.890 },
      { id:203,name:'상암 락희옥 (와인 & 한식주점)',distance:'700m',distMin:6,rating:4.6,reviews:190,cat:'한식주점',open:'11:30',features:['콜키지 프리','조용하고 쾌적한 룸','뒤풀이 추천'],menus:['보쌈 정식','거제 멍게비빔밥','성게알'],phone:'02-3153-1357',emoji:'🍷',tag:'제작진 뒤풀이 추천',lat:37.576,lng:126.895 },
    ]
  }
};

// Generate mock restaurants dynamically for all entertainment venues to prevent empty selections
COURSES.forEach(c => {
  if (!RESTAURANTS[c.id]) {
    const shortName = c.name.split(' ')[0];
    const regToken = c.region.split(' ')[1] || c.region;
    RESTAURANTS[c.id] = {
      before: [
        { id: c.id * 1000 + 101, name: `${shortName} 24시 기사식당`, distance: '300m', distMin: 3, rating: 4.4, reviews: 85, cat: '국밥/백반', open: '24시간', features: ['24시간 영업', '현장 3분 거리', '새벽 사녹 전 든든한 백반'], menus: ['소고기 국밥', '제육 백반'], phone: '02-123-4567', emoji: '🍲', tag: '새벽 식사 추천', lat: c.lat + 0.002, lng: c.lng - 0.001 },
        { id: c.id * 1000 + 102, name: `${regToken} 스태프 김밥 & 샌드위치`, distance: '250m', distMin: 2, rating: 4.6, reviews: 142, cat: '분식/간식', open: '06:00', features: ['새벽 6시 오픈', '단체 핑거푸드 포장', '차량 내 취식 편리'], menus: ['참치김밥 팩', '클럽 샌드위치'], phone: '02-987-6543', emoji: '🥪', tag: '스태프 간식 1위', lat: c.lat - 0.001, lng: c.lng + 0.002 }
      ],
      after: [
        { id: c.id * 1000 + 201, name: `${shortName} 가든 (프라이빗 룸)`, distance: '600m', distMin: 5, rating: 4.8, reviews: 230, cat: '한우/구이', open: '11:00', features: ['완벽 방음 개별 룸 완비', '아티스트/제작진 회식 최적', '발렛파킹 지원'], menus: ['한우 꽃등심', '양념 갈비 정식', '한우 육회'], phone: '02-555-5555', emoji: '🥩', tag: '제작진 회식 1위', lat: c.lat + 0.001, lng: c.lng + 0.001 },
        { id: c.id * 1000 + 202, name: `${regToken} 수라 한정식`, distance: '800m', distMin: 7, rating: 4.6, reviews: 115, cat: '한정식', open: '10:30', features: ['정갈하고 자극적이지 않은 룸 한상', '일정 피로 회복', '주차 편리'], menus: ['보리굴비 정식', '자연송이 불고기'], phone: '02-777-7777', emoji: '🥬', tag: '속 편한 정갈한 한상', lat: c.lat - 0.002, lng: c.lng - 0.002 },
        { id: c.id * 1000 + 203, name: `${shortName} 참숯 직화구이`, distance: '500m', distMin: 4, rating: 4.5, reviews: 98, cat: '구이/고기', open: '11:30', features: ['불향 가득한 숯불구이', '쾌적한 단체 테이블석', '일정 종료 후 뒤풀이'], menus: ['숯불 닭갈비', '제주 흑돼지 모둠'], phone: '02-888-8888', emoji: '🍗', tag: '현장 스태프 단골', lat: c.lat + 0.002, lng: c.lng + 0.003 }
      ]
    };
  }
});

const MANNER_TIME = 30;
const CHECKLIST = [
  '무대의상 착장 및 신발/액세서리 픽업 확인',
  '최신 큐시트/대본/악보 인쇄본 및 PDF 확인',
  '헤어/메이크업 수정 파우치 & 픽서/스프레이',
  '아티스트 전용 보온병/스트로우/비상 상비약',
  '차량 주유 상태 및 하이패스 잔액 사전 점검',
  '법인카드 및 현장 영수증 보관용 파우치'
];
const PREP_OPTIONS = [10,20,30,40,50,60,90,120];
const MEAL_TIME_OPTIONS = [30,40,50,60,70,80,90];

/* ── 방송가 & 스튜디오 인근 스태프 추천 맛집 (지역별 큐레이션) ── */
const STAFF_PICKS = {
  '서울 마포': [
    { place_name: '상암 24시 누리꿈 콩나물국밥', address_name: '서울 마포구 상암산로', category: '국밥/해장', tel: '02-3153-1234', tag: '🎬 새벽 사녹 1위', desc: '이른 아침 사녹 전 든든한 콩나물국밥' },
    { place_name: '상암 일미락 (개별 룸)', address_name: '서울 마포구 상암산로', category: '고기/구이', tel: '02-3153-3456', tag: '🔥 제작진 회식 1위', desc: '완벽 프라이빗 룸과 프리미엄 삼겹살' },
    { place_name: '상암 롤링핀 샌드위치', address_name: '서울 마포구 성암로', category: '카페/브런치', tel: '02-3153-5678', tag: '🥪 스태프 간식 추천', desc: '아침 6시 30분 오픈, 단체 포장 용이' },
  ],
  '서울 영등포': [
    { place_name: '여의도 원조 따로국밥', address_name: '서울 영등포구 여의서로', category: '국밥/해장', tel: '02-780-1234', tag: '🎬 방송가 추천', desc: 'KBS 본관/신관 앞 40년 전통 사골 해장국' },
    { place_name: '여의도 창고43 VIP룸', address_name: '서울 영등포구 국제금융로', category: '한우/구이', tel: '02-780-3456', tag: '🔥 프라이빗 룸 회식', desc: '아티스트 보안이 보장되는 최고급 한우' },
    { place_name: '여의도 마녀김밥 신관점', address_name: '서울 영등포구 여의나루로', category: '분식/김밥', tel: '02-780-5678', tag: '🍙 대기실 간식 1위', desc: '바삭한 튀김 김밥으로 신속한 식사' },
  ],
  '서울 강남': [
    { place_name: '청담 24시 새벽집', address_name: '서울 강남구 도산대로', category: '한우/육회비빔밥', tel: '02-546-1234', tag: '🎬 연예인/매니저 단골 1위', desc: '24시간 오픈, 꽃등심과 육회비빔밥의 성지' },
    { place_name: '도산공원 세시셀라 브런치', address_name: '서울 강남구 도산대로45길', category: '카페/브런치', tel: '02-546-5678', tag: '☕ 샵 대기 추천', desc: '헤메 샵 대기 시간 중 즐기기 좋은 카페' },
    { place_name: '청담 JS가든 프라이빗 룸', address_name: '서울 강남구 압구정로', category: '중식/룸', tel: '02-546-7890', tag: '🔥 비공개 미팅 추천', desc: '독립 룸 완비, 북경오리와 정갈한 코스' },
  ],
  '경기 고양': [
    { place_name: '일산 양평서울해장국 24시', address_name: '경기 고양시 일산동구 호수로', category: '해장국', tel: '031-901-1234', tag: '🎬 드림센터 스태프 단골', desc: 'MBC 드림센터 바로 앞 24시간 해장국' },
    { place_name: '일산 밤가시 솥밥정식', address_name: '경기 고양시 일산동구 일산로', category: '한정식', tel: '031-901-5678', tag: '🍱 정갈한 도시락/식사', desc: '아티스트 체력 보충을 위한 깔끔한 솥밥' },
    { place_name: '라페스타 제주도새기 룸구이', address_name: '경기 고양시 일산동구 중앙로', category: '고기/구이', tel: '031-901-9012', tag: '🔥 방송 뒤풀이 단골', desc: '넓은 룸 보유, 일정 종료 후 든든한 회식' },
  ],
  '경기 파주': [
    { place_name: '파주 탄현 세트장 기사식당', address_name: '경기 파주시 탄현면', category: '백반/뷔페', tel: '031-945-1234', tag: '🎬 세트장 스태프 성지', desc: '새벽부터 갓 지은 밥과 15첩 반찬 무한리필' },
    { place_name: '통일동산 장단콩 순두부', address_name: '경기 파주시 탄현면 평화로', category: '두부/순두부', tel: '031-945-5678', tag: '🍲 속 편한 한끼', desc: '야외 세트장 촬영 전 든든한 콩비지/순두부' },
  ],
  '서울 송파': [
    { place_name: '올림픽공원 방이동 24시 감자탕', address_name: '서울 송파구 올림픽로32길', category: '감자탕/해장', tel: '02-415-1234', tag: '🎬 콘서트 스태프 1위', desc: 'KSPO DOME 공연 전후 24시 든든한 식사' },
    { place_name: '방이동 한우마을 개별룸', address_name: '서울 송파구 오금로', category: '한우/구이', tel: '02-415-5678', tag: '🔥 콘서트 쫑파티 추천', desc: '단체 룸 완비, 대규모 스태프 회식 최적' },
  ],
  '인천 영종': [
    { place_name: '인스파이어 푸드홀', address_name: '인천 중구 공항문화로', category: '양식/한식', tel: '032-743-1234', tag: '🎬 아레나 현장 추천', desc: '아레나 공연 대기 중 신속하고 깔끔한 식사' },
    { place_name: '영종도 24시 백운 해물칼국수', address_name: '인천 중구 운서동', category: '칼국수', tel: '032-743-5678', tag: '🍜 심야 야식 추천', desc: '영종도 일정 종료 후 뜨끈한 해물칼국수' },
  ]
};
const GOLFER_PICKS = STAFF_PICKS; // 레거시 참조 호환성 유지

/* ── App State ── */
/** 샵(헤어·메이크업·스타일링) 경유 단계인지 — [메인 일정]·[현장 …] 단계는 제목에 '헤어·메이크업·샵·스타일링'이 들어 있어도 샵 단계가 아님
 *  (12-02 점검 R22: 제목이 '루나스 헤어·메이크업'·'스타일링 미팅'인 일정의 메인 단계가 매니저 동선에서 통째로 사라졌음) */
function isShopStepLabel(label) {
  const l = String(label || '');
  if (!l || /^\[(메인 일정|현장)/.test(l)) return false;
  return l.includes('헤어') || l.includes('메이크업') || l.includes('스타일링') || (l.includes('샵') && !l.includes('현장'));
}

const State = {
  screen: 'home',
  schedules: [],
  customSchedules: [],
  eventOverrides: {},
  hiddenAutoEvents: [],
  currentScheduleIdx: 0,
  calMonth: new Date().getMonth(),
  calYear: new Date().getFullYear(),
  userAddresses: { home: '', office: '' },

  addSchedule(sched) {
    this.schedules.push(sched);
    this.calculateTimeline(this.schedules.length - 1);
    this.saveSchedules();
  },

  updateSchedule(idx, sched) {
    if (this.schedules[idx]) {
      this.schedules[idx] = sched;
      this.calculateTimeline(idx);
      this.saveSchedules();
    }
  },

  saveSchedules() {
    localStorage.setItem('bp_schedules_v2', JSON.stringify(this.schedules));
    localStorage.setItem('bp_custom_schedules_v2', JSON.stringify(this.customSchedules));
    localStorage.setItem('bp_event_overrides', JSON.stringify(this.eventOverrides));
    localStorage.setItem('bp_hidden_events', JSON.stringify(this.hiddenAutoEvents));
  },

  loadSchedules() {
    const data = localStorage.getItem('bp_schedules_v2');
    const customData = localStorage.getItem('bp_custom_schedules_v2');
    
    if (customData) {
      try {
        const parsed = JSON.parse(customData);
        this.customSchedules = parsed.map(s => {
          if (s.date && typeof s.date === 'string') s.date = new Date(s.date);
          return s;
        });
      } catch (e) {
        console.error('Failed to load custom schedules', e);
      }
    }

    const overridesData = localStorage.getItem('bp_event_overrides');
    const hiddenData = localStorage.getItem('bp_hidden_events');
    if (overridesData) {
      try { this.eventOverrides = JSON.parse(overridesData) || {}; } catch (e) { this.eventOverrides = {}; }
    }
    if (hiddenData) {
      try { this.hiddenAutoEvents = JSON.parse(hiddenData) || []; } catch (e) { this.hiddenAutoEvents = []; }
    }

    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.schedules = parsed.map(s => {
          if (s.date && typeof s.date === 'string') {
            s.date = new Date(s.date);
          }
          return s;
        });
        return true;
      } catch (e) {
        console.error('Failed to load schedules', e);
      }
    }
    return false;
  },

  addCustomSchedule(sched) {
    sched.id = Date.now() + Math.random();
    this.customSchedules.push(sched);
    this.saveSchedules();
  },

  updateCustomSchedule(id, sched) {
    const idx = this.customSchedules.findIndex(s => s.id === id);
    if (idx !== -1) {
      this.customSchedules[idx] = { ...this.customSchedules[idx], ...sched };
      this.saveSchedules();
    }
  },

  deleteCustomSchedule(id) {
    this.customSchedules = this.customSchedules.filter(s => s.id !== id);
    this.saveSchedules();
  },

  updateEvent(id, data) {
    if (id.toString().startsWith('auto_')) {
      if (!this.eventOverrides[id]) this.eventOverrides[id] = {};
      Object.assign(this.eventOverrides[id], data);
      this.saveSchedules();
    } else {
      this.updateCustomSchedule(id, data);
    }
  },

  hideEvent(id) {
    if (id.toString().startsWith('auto_')) {
      if (!this.hiddenAutoEvents.includes(id)) {
        this.hiddenAutoEvents.push(id);
        this.saveSchedules();
      }
    } else {
      this.deleteCustomSchedule(id);
    }
  },

  getCustomSchedulesForDate(y, m, d) {
    return this.customSchedules.filter(s => {
      const sd = s.date;
      return sd.getFullYear() === y && sd.getMonth() === m && sd.getDate() === d;
    });
  },

  calculateTimeline(idx) {
    const s = this.schedules[idx];
    if (!s) return;
    const [th, tm] = s.teeOff.split(':').map(Number);
    const arrivalMins = th * 60 + tm;
    const durMins = (s.duration || 1) * 60;

    s.timeline = {
      arrival: this.mToTime(arrivalMins),
      departure: this.mToTime(arrivalMins + durMins),
      duration: s.duration || 1
    };
  },

  currentManagerFilter: localStorage.getItem('bp_manager_filter') || 'ALL',

  setManagerFilter(mgrId) {
    this.currentManagerFilter = mgrId;
    localStorage.setItem('bp_manager_filter', mgrId);
  },

  getHQSchedulesForDate(y, m, d, withCancelled = false) {
    if (typeof window.hqStore === 'undefined') return [];
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    const dateStr = `${y}-${mm}-${dd}`;
    // 취소된 일정(우천 취소 등)은 기록만 남기고 오늘 동선·알림에서는 뺌
    let schedules = (typeof window.hqStore.getSchedulesSync === 'function' ? window.hqStore.getSchedulesSync() : window.hqStore.getSchedules()).filter(s => s.date === dateStr && (withCancelled || !['취소', 'cancelled'].includes(s.status)));
    
    // 버퍼 설정값과 일정 타임라인의 불일치 자동 감지 및 즉시 동기화
    const currentTravelBuf = Number(localStorage.getItem('bp_buffer_travel') !== null ? localStorage.getItem('bp_buffer_travel') : 10);
    const currentWaitBuf = Number(localStorage.getItem('bp_buffer_wait') !== null ? localStorage.getItem('bp_buffer_wait') : 10);
    let needSync = false;

    schedules.forEach(s => {
      let isMismatch = false;
      const isShopNeeded = (s.shop && typeof s.shop === 'object') ? Boolean(s.shop.needed) : false;

      if (!s.timeline || s.timeline.length === 0) {
        isMismatch = true;
      } else {
        // 1. 샵 미경유 일정인데 과거에 생성된 샵 단계가 남아있는 경우 즉시 재동기화
        if (!isShopNeeded) {
          const hasShopStep = s.timeline.some(st => isShopStepLabel(st.label));
          if (hasShopStep) {
            isMismatch = true;
          }
        }

        // 2. 타임라인 중복 단계 검사 (동일 시간/라벨 중복 누적 방지)
        const timeLabelKeys = s.timeline.map(st => `${st.time}_${st.label}`);
        if (new Set(timeLabelKeys).size !== timeLabelKeys.length) {
          isMismatch = true;
        }

        // 3. 이동/대기 버퍼 불일치 검사
        const driveStep = s.timeline.find(st => st.desc && st.desc.includes('버퍼'));
        if (driveStep) {
          const match = driveStep.desc.match(/버퍼\s*(\d+)분/);
          if (match && parseInt(match[1], 10) !== currentTravelBuf) {
            isMismatch = true;
          }
        }
        const mainStep = s.timeline.find(st => st.desc && st.desc.includes('분 전('));
        if (mainStep) {
          const matchWait = mainStep.desc.match(/(\d+)분 전\(/);
          if (matchWait && parseInt(matchWait[1], 10) !== (typeof window.arriveBufferFor === 'function' ? window.arriveBufferFor(s) : currentWaitBuf)) {
            isMismatch = true;
          }
        }
      }

      if (isMismatch) {
        if (typeof window.hqStore.generateAutoTimeline === 'function') {
          s.timeline = window.hqStore.generateAutoTimeline(s);
          needSync = true;
        }
      }
    });

    if (needSync && typeof window.hqStore.saveSchedules === 'function') {
      const allSchedules = typeof window.hqStore.getSchedulesSync === 'function' ? window.hqStore.getSchedulesSync() : window.hqStore.getSchedules();
      schedules.forEach(upd => {
        const idx = allSchedules.findIndex(x => x.id === upd.id);
        if (idx !== -1) allSchedules[idx] = upd;
      });
      window.hqStore.saveSchedules(allSchedules);
    }
    
    // 현재 로그인된 역할 및 정보 불러오기
    const userRole = localStorage.getItem('bp_user_role') || 'manager';
    const currentMgrId = localStorage.getItem('bp_manager_id');
    const assignedJson = localStorage.getItem('bp_assigned_artists');

    let assignedArtists = [];
    if (assignedJson) {
      try { assignedArtists = JSON.parse(assignedJson) || []; } catch(e) {}
    }

    // 아티스트 매칭 판별 헬퍼 (ID 또는 그룹명 매칭)
    const isArtistMatch = (s, targetArtistList) => {
      if (!targetArtistList || targetArtistList.length === 0) return true;
      if (targetArtistList.includes('ALL')) return true;
      if (s.artistId === 'ALL') return true;
      if (s.artistId && targetArtistList.includes(s.artistId)) return true;
      if (Array.isArray(s.artistIds) && s.artistIds.some(id => targetArtistList.includes(id))) return true;
      
      const sName = (s.artistName || s.artist || '').toLowerCase();
      if (sName.includes('전원') || sName.includes('전체') || sName.includes('all')) return true;
      return targetArtistList.some(item => {
        if (!item) return false;
        const low = String(item).toLowerCase();
        if (low === 'art_1' && sName.includes('루나스')) return true;
        if (low === 'art_2' && sName.includes('에이펙스')) return true;
        if (low === 'art_3' && sName.includes('차은호')) return true;
        if (low === 'art_4' && sName.includes('유나')) return true;
        if (low === 'art_5' && sName.includes('사운드웨이브')) return true;
        return sName.includes(low);
      });
    };

    // 1. CEO 및 본사 총괄 관리자 (전사 전체 일정 및 타임라인 완전 열람)
    if (userRole === 'ceo' || userRole === 'hq_admin') {
      return schedules;
    }

    // 2. 현장 매니저 (Manager)
    if (userRole === 'manager') {
      schedules = schedules.filter(s => {
        // 비공개 일정: 본인이 직접 배정된 경우만 열람
        if (s.isSecret) {
          return s.managerId === currentMgrId;
        }
        // 본인 직접 배정 일정
        if (s.managerId && s.managerId === currentMgrId) return true;
        // 담당 아티스트 일정
        if (isArtistMatch(s, assignedArtists)) return true;
        return false;
      });
      return schedules;
    }

    // 3. 외부 전담 스태프 (Staff / Hair & Makeup / Security / Guest)
    if (userRole === 'staff') {
      // 비공개 일정은 완전 숨김, 본인 배정 아티스트의 일정만 노출
      schedules = schedules.filter(s => {
        if (s.isSecret) return false;
        return isArtistMatch(s, assignedArtists);
      });
      return schedules;
    }

    return schedules;
  },

  mToTime(m) {
    if (m < 0) m += 1440;
    const h = Math.floor(m / 60) % 24;
    const min = m % 60;
    return `${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`;
  },

  getSchedulesForDate(y, m, d) {
    // ── 현재 로그인 정보 ──
    const userRole = localStorage.getItem('bp_user_role') || 'manager';
    const mgrId = localStorage.getItem('bp_manager_id');
    let myArtists = [];
    try { myArtists = JSON.parse(localStorage.getItem('bp_assigned_artists') || '[]'); } catch(e) {}

    let localScheds = this.schedules.filter(s => {
      if (!s || !s.date) return false;
      const sd = (s.date instanceof Date) ? s.date : new Date(s.date);
      if (isNaN(sd)) return false;
      if (!(sd.getFullYear()===y && sd.getMonth()===m && sd.getDate()===d)) return false;

      // manager 역할: 본인 managerId 또는 담당 아티스트 일정만
      if (userRole === 'manager') {
        if (s.isSecret) return s.managerId === mgrId;
        if (s.managerId && s.managerId === mgrId) return true;
        if (s.artistId === 'ALL' || (Array.isArray(s.artistIds) && s.artistIds.some(id => myArtists.includes(id)))) return true;
        if (myArtists.length > 0 && myArtists.includes(s.artistId)) return true;
        return false;
      }
      // staff 역할: 담당 아티스트 공개 일정만
      if (userRole === 'staff') {
        if (s.isSecret) return false;
        if (s.artistId === 'ALL' || (Array.isArray(s.artistIds) && s.artistIds.some(id => myArtists.includes(id)))) return true;
        return myArtists.includes(s.artistId);
      }
      // ceo / hq_admin: 전체
      return true;
    });

    const hqScheds = this.getHQSchedulesForDate(y, m, d, true).map(hs => ({   // 일정표에는 취소된 일정도 '취소됨'으로 남김
      isHQ: true,
      id: hs.id,
      title: hs.title,
      artistName: hs.artistName,
      artistId: hs.artistId,
      category: hs.category,
      teeOff: hs.startTime || '09:00',
      endTime: hs.endTime || '18:00',
      duration: Math.max(1, Math.round(((parseInt(hs.endTime?.split(':')[0]||'18',10)*60 + parseInt(hs.endTime?.split(':')[1]||'0',10)) - (parseInt(hs.startTime?.split(':')[0]||'9',10)*60 + parseInt(hs.startTime?.split(':')[1]||'0',10))) / 60)),
      course: { name: hs.title, addr: hs.location || '' },
      location: hs.location || '',
      managerId: hs.managerId,
      managerName: hs.managerName,
      vehicleId: hs.vehicleId,
      vehicleName: hs.vehicleName,
      isSecret: hs.isSecret || false,
      secretLevel: hs.secretLevel,
      shop: hs.shop,
      departure: hs.departure,
      status: hs.status,
      outfit: hs.outfit,
      supplies: hs.supplies,
      notes: hs.notes,
      timeline: hs.timeline
    }));

    const hqIds = new Set(hqScheds.map(hs => hs.id));
    const hqAll = this._hqStoreIds();   // 12/27: 서버 일정(UUID)도 본사 스토어 것은 로컬 목록에서 뺌
    // 본사 일정(sch_로 시작하거나 isHQ)은 본사 스토어(hqScheds)에서만 단일 소스로 공급받으며,
    // 본사에서 삭제/이동된 일정이 로컬 캐시(bp_schedules_v2)의 유령 일정으로 부활하지 않도록 엄격히 차단
    const filteredLocal = localScheds.filter(s => {
      if (!s) return false;
      if (s.isHQ || (typeof s.id === 'string' && s.id.startsWith('sch_'))) {
        return false;
      }
      return !s.id || (!hqIds.has(s.id) && !hqAll.has(s.id));
    });
    return [...filteredLocal, ...hqScheds];
  },


  // 본사 스토어에 있는 모든 일정의 id·서버 id (상태·담당과 상관없이)
  _hqStoreIds() {
    const out = new Set();
    try {
      ((window.hqStore && window.hqStore.getSchedules && window.hqStore.getSchedules()) || [])
        .forEach(x => { if (x && x.id) out.add(x.id); if (x && x.remoteId) out.add(x.remoteId); });
    } catch (e) { }
    return out;
  },

  // 길안내용 장소 정보 (지금 할 일·자동 길안내가 픽업/복귀 목적지를 찾을 때 사용)
  _placeFields(hs) {
    const shop = (hs && hs.shop && typeof hs.shop === 'object' && hs.shop.needed) ? hs.shop : null;
    let dep = (hs && hs.departure && typeof hs.departure === 'object') ? hs.departure : null;
    // 12/15 정밀 점검: '이어서 출발'(앞 일정 현장에서 바로 출발) 일정의 복귀·철수 길안내는 앞 현장이 아니라
    //   처음 출발한 곳(숙소·사옥)으로 — 앞 일정을 거슬러 올라가 첫 출발지를 씀 (못 찾으면 예전 그대로)
    try {
      const all = (window.hqStore && window.hqStore.getSchedules && window.hqStore.getSchedules()) || [];
      let cur = dep, guard = 0;
      while (cur && cur.chained && cur.fromScheduleId && guard++ < 10) {
        const prev = all.find(x => x && x.id === cur.fromScheduleId);
        const pd = prev && prev.departure && typeof prev.departure === 'object' ? prev.departure : null;
        if (!pd) break;
        cur = pd;
      }
      if (cur && cur !== dep && !cur.chained && (cur.place || cur.address)) dep = cur;
    } catch (e) { }
    return {
      locationAddress: (hs && hs.locationAddress) || '',
      shopName: shop ? (shop.name || '') : '',
      shopAddress: shop ? (shop.address || '') : '',
      departurePlace: dep ? (dep.place || '') : '',
      departureAddress: dep ? (dep.address || '') : '',
    };
  },

  // 단계별 날짜 차이(-1 전날 / 0 당일 / +1 다음날). 새벽 일정의 전날 밤 픽업·샵 단계를 위해.
  //  저장된 dayOffset 이 있으면 그대로, 없으면 메인 일정을 기준으로 시각이 거꾸로 가는 곳에서 하루를 넘긴 것으로 봄
  stepDayOffsets(tl, startTime) {
    const list = Array.isArray(tl) ? tl : [];
    if (list.length && list.every(s => Number.isInteger(s && s.dayOffset))) return list.map(s => s.dayOffset);
    const hm = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    const mins = list.map(s => hm(s && s.time));
    let mi = list.findIndex(s => /^\[메인/.test(String(s && s.label || '')));
    if (mi < 0) mi = list.findIndex(s => s && s.time === startTime);
    if (mi < 0) mi = 0;
    const off = list.map(() => 0);
    for (let i = mi - 1; i >= 0; i--) off[i] = off[i + 1] - (mins[i] != null && mins[i + 1] != null && mins[i] > mins[i + 1] ? 1 : 0);
    for (let i = mi + 1; i < list.length; i++) off[i] = off[i - 1] + (mins[i] != null && mins[i - 1] != null && mins[i] < mins[i - 1] ? 1 : 0);
    return off;
  },

  calculateDailyEvents(y, m, d) {
    const hqScheds = this.getHQSchedulesForDate(y, m, d);
    const hqIds = new Set((hqScheds || []).map(hs => hs.id));
    // 12/27 정밀 점검: 본사 스토어는 저장할 때마다 전체 일정을 옛 키(bp_schedules_v2)에도 써서 여기 로컬 목록에 섞여 들어옴.
    //   서버에서 받은 일정은 id 가 'sch_'가 아닌 UUID라, 그날 일정이 모두 취소됐거나(취소는 hqScheds에서 빠짐)
    //   소속 매니저에게 남의 일정만 있는 날엔 그 일정이 '매니저 기상 및 출근 준비 · 숙소 픽업…' 임시 동선으로 되살아남 (남의 비공개 일정 포함)
    //   → 본사 스토어에 있는 일정(상태·담당과 상관없이)은 로컬 목록에서 뺌
    const hqAll = this._hqStoreIds();
    let scheds = this.schedules.filter(s => {
      if (!s || !s.date) return false;
      // 본사 일정(sch_ 또는 isHQ)은 본사 스토어에서만 처리되므로 로컬 잔여 데이터 배제
      if (s.isHQ || (typeof s.id === 'string' && s.id.startsWith('sch_'))) return false;
      if (s.id && (hqIds.has(s.id) || hqAll.has(s.id))) return false;
      const sd = (s.date instanceof Date) ? s.date : new Date(s.date);
      if (isNaN(sd)) return false;
      return sd.getFullYear()===y && sd.getMonth()===m && sd.getDate()===d;
    });
    let customScheds = this.getCustomSchedulesForDate(y, m, d);
    
    let events = [];

    // 1. HQ 본사 연동 일정이 있는 경우: 스마트 동선 타임라인 우선 생성
    if (hqScheds && hqScheds.length > 0) {
      // Sort hqScheds by start time
      hqScheds.sort((a, b) => {
        const aStart = a.startTime || '09:00';
        const bStart = b.startTime || '09:00';
        return aStart.localeCompare(bStart);
      });

      let previousEndTimeStr = null;
      let previousSched = null;

      hqScheds.forEach((hs, hqIdx) => {
        // 일정 사이의 빈틈(Gap) 계산 및 삽입
        if (previousEndTimeStr && hs.timeline && hs.timeline.length > 0) {
          const firstEventTime = (hs.timeline.find(t => !/^\[기상/.test(String(t.label || ''))) || hs.timeline[0]).time;   // 기상·준비는 빈틈 계산에서 제외
          const [ph, pm] = previousEndTimeStr.split(':').map(Number);
          const [nh, nm] = firstEventTime.split(':').map(Number);
          const prevMins = ph * 60 + pm;
          const nextMins = nh * 60 + nm;
          const gapMins = nextMins - prevMins;

          if (gapMins > 0) {
            const gapHours = Math.floor(gapMins / 60);
            const gapRemainMins = gapMins % 60;
            let gapText = gapHours > 0 ? `${gapHours}시간` : '';
            if (gapRemainMins > 0) gapText += `${gapText ? ' ' : ''}${gapRemainMins}분`;   // '( 30분)' 앞 빈칸 없이

            let gapLabel = `[대기/휴식] 다음 일정까지 ${gapText} 휴식`;
            if (gapMins >= 120) {
              gapLabel = `[식사/정비] 식사 및 이동 여유시간 (${gapText})`;
            } else if (gapMins >= 60) {
              gapLabel = `[대기/이동] 이동 및 대기 (${gapText})`;
            }
            // 앞 일정과 같은 장소면 '이동'이 아니라 대기 (12-09: 벡스코 리허설 → 벡스코 공연)
            const sameSpot = previousSched && typeof samePlace === 'function'
              && samePlace(`${previousSched.locationAddress || ''} ${previousSched.location || ''}`, `${hs.locationAddress || ''} ${hs.location || ''}`);
            if (sameSpot) gapLabel = gapMins >= 120 ? `[식사/정비] 같은 장소에서 식사·대기 (${gapText})` : `[대기/휴식] 같은 장소에서 대기 (${gapText})`;

            events.push({
              id: `gap_${hqIdx}`,
              hqScheduleId: null, // Gap event is informational, doesn't belong to a specific schedule's state
              isHQ: true,
              isAuto: true,
              type: 'travel',
              stepCategory: 'rest',
              title: gapLabel,
              time: previousEndTimeStr,
              durMin: gapMins,
              desc: '개인 정비 및 식사 가능',
              done: true, // Auto complete or read-only
              moving: false,
              artistName: hs.artistName,
              managerName: hs.managerName,
              vehicleName: '',
              location: '자유 시간',
              outfit: '',
              status: '예정'
            });
          }
        }

        const [sh, sm] = (hs.startTime || '09:00').split(':').map(Number);
        const [eh, em] = (hs.endTime || '18:00').split(':').map(Number);
        const startMins = sh * 60 + sm;
        const endMins = eh * 60 + em;
        const durMin = Math.max(30, endMins - startMins);

        // 스마트 샵 필요 여부 정밀 판별
        const titleLower = (hs.title || '').toLowerCase();
        const isMeeting = hs.category === 'meeting' || titleLower.includes('회의') || titleLower.includes('미팅') || titleLower.includes('기획') || titleLower.includes('총괄') || titleLower.includes('로드맵');
        
        let isShopNeeded = false;
        if (hs.shop && typeof hs.shop === 'object') {
          isShopNeeded = hs.shop.needed === true;
        } else if (hs.hasShop === true || hs.needShop === true) {
          isShopNeeded = true;
        } else if (isMeeting) {
          isShopNeeded = false;
        } else {
          const cat = hs.category || '';
          isShopNeeded = (cat === 'broadcast' || cat === 'shoot' || cat === 'concert' || cat === 'music_show' || cat === 'recording');
        }

        // 일정 타임라인 유효성 검사 및 정제
        let activeTimeline = hs.timeline;
        const hasShopInTimeline = (activeTimeline || []).some(st => isShopStepLabel(st.label));
        const hasDuplicates = (activeTimeline || []).length > 7 || (new Set((activeTimeline || []).map(st => `${st.time}_${st.label}`)).size !== (activeTimeline || []).length);

        if (!activeTimeline || activeTimeline.length === 0 || (!isShopNeeded && hasShopInTimeline) || hasDuplicates) {
          if (typeof window.hqStore !== 'undefined' && typeof window.hqStore.generateAutoTimeline === 'function') {
            const sanitizedHs = { ...hs, shop: { needed: isShopNeeded } };
            activeTimeline = window.hqStore.generateAutoTimeline(sanitizedHs);
            hs.timeline = activeTimeline;
          }
        }

        // 일정에 저장된 세부 동선 타임라인이 있으면 그것을 직접 이벤트로 풀어서 전달
        if (activeTimeline && activeTimeline.length > 0) {
          const dayOffs = State.stepDayOffsets(activeTimeline, hs.startTime);
          // 같은 날 다음 일정이 이 현장에서 이어서 출발하면(11-18), 이 일정의 [현장 철수 · 복귀] 단계는 빼요.
          //  그 시각엔 다음 일정의 [현장 이동] 단계가 '지금 할 일'·길안내(다음 현장)를 맡아요 (11-19 점검 R6b — 첫 샵으로 복귀 안내되던 문제)
          const chainNext = hqScheds.find(n => n && n.id !== hs.id && n.departure && typeof n.departure === 'object'
            && n.departure.chained && n.departure.fromScheduleId === hs.id && !['취소', 'cancelled'].includes(n.status));
          activeTimeline.forEach((step, stepIdx) => {
            if (chainNext && /^\[현장 철수\]/.test(String(step.label || ''))) return;
            // 샵 미경유 일정인 경우 샵/헤어/스타일링 관련 잘못 누적된 단계 최종 스킵
            if (!isShopNeeded && isShopStepLabel(step.label)) {
              return;
            }
            let icon = '⏱️';
            let type = 'schedule';
            if (step.label.includes('출발') || step.label.includes('픽업')) { icon = '🚗'; type = 'travel'; }
            else if (step.label.includes('샵') || step.label.includes('메이크업')) { icon = '💄'; type = 'prep'; }
            else if (step.label.includes('이동')) { icon = '🚐'; type = 'travel'; }
            else if (step.label.includes('리허설') || step.label.includes('녹화') || step.label.includes('본무대') || step.label.includes('메인')) { icon = '🎬'; type = 'schedule'; }
            else if (step.label.includes('식사') || step.label.includes('대기')) { icon = '🍱'; type = 'prep'; }
            else if (step.label.includes('종료') || step.label.includes('복귀')) { icon = '🏁'; type = 'travel'; }

            events.push({
              id: `hq_${hs.id}_step_${stepIdx}`,
              hqScheduleId: hs.id,
              timelineIdx: stepIdx,
              isHQ: true,
              isAuto: true,
              type: type,
              title: step.label,
              time: step.time,
              dayOffset: dayOffs[stepIdx] || 0,
              durMin: 30,
              icon: icon,
              desc: step.desc || '',
              done: step.done || false,
              doneAt: step.doneAt || null,    // 실제 현장 매니저 완료 타임스탬프
              moving: step.moving || false,   // 단계별 이동중 상태 (개별 관리)
              artistName: hs.artistName,
              managerName: hs.managerName,
              vehicleName: hs.vehicleName,
              location: hs.location,
              ...State._placeFields(hs),
              outfit: hs.outfit,
              status: hs.status
            });
          });

          // Update previous end time for next iteration
          const lastEvent = activeTimeline[activeTimeline.length - 1];
          previousEndTimeStr = lastEvent.time;
          previousSched = hs;
        } else {
          // 타임라인이 아직 없을 경우 기본 일정으로 추가
          events.push({
            id: `hq_main_${hs.id}`,
            hqScheduleId: hs.id,
            isHQ: true,
            type: 'schedule',
            title: `[${hs.artistName}] ${hs.title}`,
            time: hs.startTime,
            durMin: durMin,
            icon: '🎬',
            artistName: hs.artistName,
            managerName: hs.managerName,
            vehicleName: hs.vehicleName,
            location: hs.location,
            ...State._placeFields(hs),
            outfit: hs.outfit,
            status: hs.status,
            isAuto: true
          });
          previousEndTimeStr = hs.endTime || hs.startTime;
          previousSched = hs;
        }
      });
    }

    // 2. 일반 로컬 일정 계산 (HQ 본사 연동 일정이 전혀 없을 때만 fallback 동작)
    if ((!hqScheds || hqScheds.length === 0) && scheds && scheds.length > 0) {
      scheds.sort((a,b) => ((a.teeOff || a.startTime || '09:00') < (b.teeOff || b.startTime || '09:00') ? -1 : 1));
      const firstSched = scheds[0];
      const timeStr = firstSched.teeOff || firstSched.startTime || '09:00';
      const [th, tm] = timeStr.split(':').map(Number);
      const arrivalMins = (isNaN(th) ? 9 : th) * 60 + (isNaN(tm) ? 0 : tm);
      const datePrefix = `${y}-${m}-${d}`;
      const artistDorm = (this.userAddresses && this.userAddresses.artist && this.userAddresses.artist.name) ? this.userAddresses.artist.name : '숙소';
      
      const getDur = (id, defaultDur) => {
        if (this.hiddenAutoEvents.includes(id)) return 0;
        if (this.eventOverrides[id] && this.eventOverrides[id].durMin !== undefined) {
          return parseInt(this.eventOverrides[id].durMin, 10);
        }
        return defaultDur;
      };

      const applyStep = (id, type, defaultTitle, icon, defaultDur, endTimeRef) => {
        const durMin = getDur(id, defaultDur);
        let startTime = endTimeRef - durMin;
        if (this.eventOverrides[id] && this.eventOverrides[id].time) {
           const [oh, om] = this.eventOverrides[id].time.split(':').map(Number);
           startTime = (isNaN(oh) ? 0 : oh) * 60 + (isNaN(om) ? 0 : om);
        }
        return {
          ev: {
            id, type, icon, isAuto: true,
            title: (this.eventOverrides[id] && this.eventOverrides[id].title) ? this.eventOverrides[id].title : defaultTitle,
            time: this.mToTime(startTime < 0 ? 0 : startTime),
            durMin
          },
          startTime
        };
      };

      let needShop = false;
      if (firstSched.shop && typeof firstSched.shop === 'object') {
        needShop = firstSched.shop.needed === true;
      } else if (firstSched.hasShop === true || firstSched.needShop === true) {
        needShop = true;
      }

      let baseAutoEvents = [];
      const courseName = (firstSched.course && firstSched.course.name) ? firstSched.course.name : (firstSched.title || '현장');

      if (needShop) {
        let currentEnd = arrivalMins;
        const step5 = applyStep(`auto_${datePrefix}_travel_sched`, 'travel', `샵 ➔ ${courseName} 이동`, '🚐', 40, currentEnd);
        currentEnd = step5.startTime;
        const step4 = applyStep(`auto_${datePrefix}_shop`, 'prep', '헤어/메이크업 샵', '✂️', 90, currentEnd);
        currentEnd = step4.startTime;
        const step3 = applyStep(`auto_${datePrefix}_travel_shop`, 'travel', `${artistDorm} ➔ 샵 이동`, '🚗', 30, currentEnd);
        currentEnd = step3.startTime;
        const step2 = applyStep(`auto_${datePrefix}_call`, 'prep', `${artistDorm} 모닝콜 및 대기`, '📱', 30, currentEnd);
        currentEnd = step2.startTime;
        const step1 = applyStep(`auto_${datePrefix}_wakeup`, 'prep', '매니저 기상 및 출근 준비', '⏰', 60, currentEnd);
        baseAutoEvents = [step1.ev, step2.ev, step3.ev, step4.ev, step5.ev];
      } else {
        let currentEnd = arrivalMins;
        const step3 = applyStep(`auto_${datePrefix}_travel_direct`, 'travel', `${artistDorm} ➔ ${courseName} 이동`, '🚗', 40, currentEnd);
        currentEnd = step3.startTime;
        const step2 = applyStep(`auto_${datePrefix}_pickup`, 'prep', `${artistDorm} 픽업 및 준비`, '📱', 20, currentEnd);
        currentEnd = step2.startTime;
        const step1 = applyStep(`auto_${datePrefix}_wakeup`, 'prep', '매니저 기상 및 출근 준비', '⏰', 60, currentEnd);
        baseAutoEvents = [step1.ev, step2.ev, step3.ev];
      }

      baseAutoEvents.forEach(ev => {
        if (!this.hiddenAutoEvents.includes(ev.id)) events.push(ev);
      });

      for (let i = 0; i < scheds.length; i++) {
        const s = scheds[i];
        const sTime = s.teeOff || s.startTime || '09:00';
        const [sh, sm] = sTime.split(':').map(Number);
        const startMins = (isNaN(sh) ? 9 : sh) * 60 + (isNaN(sm) ? 0 : sm);
        const durMins = (s.duration || 1) * 60;
        const sTitle = (s.course && s.course.name) ? s.course.name : (s.title || '일정');
        events.push({
          id: `auto_${datePrefix}_sched_${i}`,
          type: 'schedule',
          title: sTitle,
          time: sTime, 
          durMin: durMins,
          durationHr: s.duration || 1,
          scheduleIdx: this.schedules.indexOf(s),
          icon: '🎬',
          isAuto: true
        });
      }
    }

    // Merge custom schedules
    const mappedCustom = customScheds.map(cs => ({
      id: cs.id,
      type: 'custom',
      title: cs.title,
      time: cs.time,
      durMin: cs.durMin || 30,
      icon: cs.icon || '📌',
      location: cs.location || '',
      isAuto: false
    }));

    events = events.concat(mappedCustom);

    // 내일 새벽 일정의 '전날 밤' 단계(픽업·샵 등)는 오늘 할 일에도 넣는다
    try {
      const nx = new Date(y, m, d + 1);
      (this.getHQSchedulesForDate(nx.getFullYear(), nx.getMonth(), nx.getDate()) || []).forEach(hs => {
        const tl = Array.isArray(hs.timeline) ? hs.timeline : [];
        if (!tl.length) return;
        const offs = State.stepDayOffsets(tl, hs.startTime);
        // 12/27 정밀 점검: 기상·출발이 자정 넘어(01:23 기상 · 02:23 출발 등)인 새벽 일정도 오늘 밤 할 일로
        //   (오늘 일정이 없는 날 22:30~23:59엔 '이 날은 일정이 없어요'만, 기상 카드는 자정이 지나야 보이던 것)
        //   메인 전 단계 중 03시 전 것만 — 그 뒤 단계는 3시간 전 카드 규칙상 자정 뒤(그날 화면)에 보임
        const mainIdx = tl.findIndex(st => /^\[메인/.test(String((st && st.label) || '')));
        const early = (i) => offs[i] === 0 && (mainIdx < 0 || i < mainIdx) && /^(0[0-2]):\d{2}/.test(String((tl[i] && tl[i].time) || ''));
        tl.forEach((step, stepIdx) => {
          if (offs[stepIdx] !== -1 && !early(stepIdx)) return;
          const lb = String(step.label || '');
          events.push({
            id: `hq_${hs.id}_step_${stepIdx}`, hqScheduleId: hs.id, timelineIdx: stepIdx, isHQ: true, isAuto: true,
            type: /출발|픽업|이동/.test(lb) ? 'travel' : 'prep', title: lb, time: step.time, dayOffset: offs[stepIdx] === -1 ? 0 : 1, forNextDay: true,
            durMin: 30, icon: /출발|픽업/.test(lb) ? '🚗' : '💄', desc: step.desc || '', done: step.done || false, doneAt: step.doneAt || null,
            moving: step.moving || false, artistName: hs.artistName, managerName: hs.managerName, vehicleName: hs.vehicleName,
            location: hs.location, ...State._placeFields(hs), outfit: hs.outfit, status: hs.status,
          });
        });
      });
    } catch (e) { }

    // 시간순 정렬 (전날·다음날 단계까지 고려)
    const key = (e) => { const t = String(e.time || '00:00').split(':'); return (e.dayOffset || 0) * 1440 + (parseInt(t[0], 10) || 0) * 60 + (parseInt(t[1], 10) || 0); };
    events.sort((a, b) => key(a) - key(b));

    // '기상·준비'는 그날 첫 단계 앞의 하나만 (일정이 여러 개면 두 번째부터는 지움)
    //  12/25 정밀 점검: 내일 새벽 일정의 '오늘 밤 기상'(forNextDay)은 내일 일정의 기상이라 지우지 않음
    //  (오늘 일정이 있는 날엔 23:54 기상이 오늘 목록·'지금 할 일'에서 통째로 빠져, 기상 시각이 지나도 '퇴근합시다'만 보이던 것)
    const firstIdx = events.findIndex(e => e && e.stepCategory !== 'rest');
    events = events.filter((e, i) => !/^\[기상/.test(String(e && e.title || '')) || i === firstIdx || (e && e.forNextDay));

    return events;
  },

  hasScheduleOnDate(y, m, d) {
    return this.getSchedulesForDate(y, m, d).length > 0;
  },

  initDemo() {
    // Disabled demo injection to prevent undefined schedules in manager app
  },
};

/* ── 식당 별점 평가 시스템 ── */
const ReviewStore = {
  STORAGE_KEY: 'bp_restaurant_reviews',

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || {};
    } catch { return {}; }
  },

  getReviews(restaurantName) {
    const all = this.getAll();
    return all[restaurantName] || { ratings: [], avgRating: 0, count: 0 };
  },

  addReview(restaurantName, stars, comment = '', courseName = '') {
    const all = this.getAll();
    if (!all[restaurantName]) {
      all[restaurantName] = { ratings: [], avgRating: 0, count: 0 };
    }
    all[restaurantName].ratings.push({
      stars,
      comment,
      courseName,
      date: new Date().toISOString(),
      user: State.userName || '현장 매니저'
    });
    // 평균 별점 재계산
    const ratings = all[restaurantName].ratings;
    all[restaurantName].count = ratings.length;
    all[restaurantName].avgRating = parseFloat((ratings.reduce((sum, r) => sum + r.stars, 0) / ratings.length).toFixed(1));
    
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
    return all[restaurantName];
  },

  // 별점 렌더링 (읽기 전용)
  renderStars(avgRating, count) {
    const full = Math.floor(avgRating);
    const half = avgRating - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    let html = '';
    for (let i = 0; i < full; i++) html += '★';
    if (half) html += '☆';
    for (let i = 0; i < empty; i++) html += '☆';
    return `<span style="color:#f59e0b; font-size:0.85rem; letter-spacing:1px;">${html}</span> <span style="font-size:0.75rem; color:var(--text-400);">${esc(avgRating)} (${esc(count)}명)</span>`;
  },

  // 별점 입력 UI (인터랙티브)
  renderStarInput(currentStars = 0) {
    let html = '<div class="star-input" style="display:flex; gap:4px; font-size:1.8rem; cursor:pointer;">';
    for (let i = 1; i <= 5; i++) {
      html += `<span class="star-btn" data-star="${esc(i)}" onclick="ReviewStore.onStarClick(${i})" style="color:${i <= currentStars ? '#f59e0b' : '#d1d5db'}; transition:color 0.15s; user-select:none;">${i <= currentStars ? '★' : '☆'}</span>`;
    }
    html += '</div>';
    return html;
  },

  onStarClick(stars) {
    window._selectedStars = stars;
    document.querySelectorAll('.star-btn').forEach(el => {
      const s = parseInt(el.dataset.star);
      el.textContent = s <= stars ? '★' : '☆';
      el.style.color = s <= stars ? '#f59e0b' : '#d1d5db';
    });
  },

  // 평가 모달 열기
  openRatingModal(restaurantName, courseName = '') {
    window._selectedStars = 0;
    window._ratingRestaurantName = restaurantName;
    window._ratingCourseName = courseName;

    const existing = this.getReviews(restaurantName);
    let existingHtml = '';
    if (existing.count > 0) {
      existingHtml = `
        <div style="margin-bottom:var(--sp-4); padding:var(--sp-3); background:var(--bg); border-radius:var(--r-md); border:1px solid var(--border);">
          <div style="font-size:var(--text-sm); color:var(--text-400); margin-bottom:4px;">현재 평가</div>
          <div>${this.renderStars(existing.avgRating, existing.count)}</div>
        </div>
      `;
      // 최근 리뷰 3개 표시
      const recentReviews = existing.ratings.slice(-3).reverse();
      if (recentReviews.length > 0) {
        existingHtml += '<div style="margin-bottom:var(--sp-4);">';
        existingHtml += '<div style="font-size:var(--text-sm); color:var(--text-400); margin-bottom:8px;">최근 매니저/스태프 평가</div>';
        recentReviews.forEach(r => {
          const d = new Date(r.date);
          const dateStr = `${d.getMonth()+1}/${d.getDate()}`;
          const stars = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
          existingHtml += `
            <div style="padding:8px; margin-bottom:6px; background:var(--bg); border-radius:6px; border:1px solid var(--border);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2px;">
                <span style="font-size:var(--text-sm); color:#f59e0b;">${esc(stars)}</span>
                <span style="font-size:0.7rem; color:var(--text-500);">${esc(r.user)} · ${esc(dateStr)}</span>
              </div>
              ${r.comment ? `<div style="font-size:var(--text-sm); color:var(--text-300);">${esc(r.comment)}</div>` : ''}
            </div>
          `;
        });
        existingHtml += '</div>';
      }
    }

    const modalContent = `
      ${existingHtml}
      <div style="text-align:center; margin-bottom:var(--sp-3);">
        <div style="font-size:var(--text-sm); color:var(--text-400); margin-bottom:8px;">별점을 눌러주세요</div>
        ${this.renderStarInput(0)}
      </div>
      <textarea id="review-comment" placeholder="한줄 평가를 남겨주세요 (선택)" style="width:100%; padding:var(--sp-3); border:1px solid var(--border); border-radius:var(--r-md); font-size:var(--fs-sm); resize:none; height:60px; box-sizing:border-box; margin-bottom:var(--sp-3); font-family:inherit; background:var(--bg); color:var(--text-100);"></textarea>
      <button class="btn btn-primary" style="width:100%; background:linear-gradient(135deg,#f59e0b,#b45309);" onclick="ReviewStore.submitReview()">⭐ 평가 등록하기</button>
    `;
    App.showModal(`⭐ ${restaurantName} 평가`, modalContent);
  },

  submitReview() {
    const stars = window._selectedStars || 0;
    if (stars === 0) { U.toast('⚠️ 별점을 선택해 주세요!'); return; }
    const comment = document.getElementById('review-comment')?.value || '';
    const name = window._ratingRestaurantName;
    const course = window._ratingCourseName;

    this.addReview(name, stars, comment, course);
    App.closeModal();
    U.toast(`⭐ ${name}에 ${stars}점 평가를 남겼어요!`);
    U.haptic();
  }
};

/* =========================================
   STAFF_PICKS — 수도권 및 주요 지역 스태프 추천 맛집
   ========================================= */
Object.assign(STAFF_PICKS, {
  '서울': [
    { place_name:'상암 일미락 (룸 완비)',  category:'구이/한우', address_name:'서울 마포구 상암산로', tag:'제작진 회식 1위', rating:4.8 },
    { place_name:'여의도 창고43 VIP룸',     category:'한우',     address_name:'서울 영등포구 여의서로', tag:'프라이빗 룸 회식', rating:4.9 },
    { place_name:'청담 새벽집 24시',        category:'한우/육회', address_name:'서울 강남구 도산대로',   tag:'연예인 단골 1위',   rating:4.8 },
    { place_name:'방이동 24시 감자탕',      category:'감자탕',   address_name:'서울 송파구 올림픽로',   tag:'콘서트 스태프 추천', rating:4.6 },
    { place_name:'동대문 24시 닭한마리',    category:'한식',     address_name:'서울 종로구 종로40가길', tag:'심야 일정 후 추천', rating:4.7 },
  ],
  '경기': [
    { place_name:'일산 드림센터 앞 해장국', category:'해장국', address_name:'경기 고양시 일산동구 호수로', tag:'새벽 사녹 필수', rating:4.6 },
    { place_name:'파주 탄현 세트장 백반',  category:'백반',   address_name:'경기 파주시 탄현면',       tag:'세트장 스태프 1위', rating:4.7 },
    { place_name:'성남 판교 회식 정육식당', category:'한우',   address_name:'경기 성남시 분당구',       tag:'제작진 단체 추천', rating:4.6 },
    { place_name:'수원 인계동 24시 국밥',  category:'국밥',   address_name:'경기 수원시 팔달구',       tag:'든든한 야식',      rating:4.5 },
  ],
  '인천': [
    { place_name:'인스파이어 아레나 푸드홀', category:'양식/한식', address_name:'인천 중구 공항문화로', tag:'아레나 공연장 추천', rating:4.7 },
    { place_name:'영종도 해물칼국수',        category:'칼국수',   address_name:'인천 중구 운서동',       tag:'일정 종료 후 추천', rating:4.6 },
    { place_name:'송도 센트럴 룸 한정식',    category:'한정식',   address_name:'인천 연수구 송도동',     tag:'정갈한 미팅 식당',  rating:4.7 },
  ],
  '강원': [
    { place_name:'춘천 호반 닭갈비 본점',   category:'닭갈비',   address_name:'강원 춘천시 낙원동',     tag:'로케 촬영 스태프 추천', rating:4.7 },
    { place_name:'강릉 초당 순두부마을',    category:'순두부',   address_name:'강원 강릉시 초당동',     tag:'속 편한 아침 식사',  rating:4.8 },
    { place_name:'원주 단계동 한우타운',    category:'한우',     address_name:'강원 원주시 단계동',     tag:'지방 행사 뒤풀이',   rating:4.7 },
  ],
  '제주': [
    { place_name:'제주 흑돼지 연동 본점',   category:'흑돼지',   address_name:'제주 제주시 연동',       tag:'제주 공연 후 필수', rating:4.9 },
    { place_name:'서귀포 갈치조림 명가',    category:'한식',     address_name:'제주 서귀포시 정방동',   tag:'제주 일정 단골',  rating:4.8 },
    { place_name:'애월 해안도로 브런치',    category:'카페',     address_name:'제주 제주시 애월읍',     tag:'촬영 대기 추천',    rating:4.7 },
  ]
});

