// ── 🎨 아티스트 고유 활동 유형별 라인 SVG 아이콘 헬퍼 ──
function getArtistTypeIcon(art, size = 14) {
  if (!art) return `<svg width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>`;
  const nameStr = (typeof art === 'string' ? art : (art.name || '')).toLowerCase();
  const typeStr = (art.type || '').toLowerCase();
  
  if (typeStr.includes('배우') || typeStr.includes('actor') || nameStr.includes('은호') || nameStr.includes('eunho')) {
    return `<svg width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m4 4 3 4"/><path d="m11 4 3 4"/><path d="m18 4 3 4"/><line x1="2" y1="8" x2="22" y2="8"/></svg>`;
  }
  if (typeStr.includes('솔로') || typeStr.includes('solo') || typeStr.includes('보컬') || nameStr.includes('유나') || nameStr.includes('yuna')) {
    return `<svg width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`;
  }
  if (typeStr.includes('보이') || typeStr.includes('boy') || nameStr.includes('에이펙스') || nameStr.includes('apex')) {
    return `<svg width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
  }
  return `<svg width="${esc(size)}" height="${esc(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
}

const Home = {
  selectedDate: new Date(),
  calMonth: new Date().getMonth(),
  calYear: new Date().getFullYear(),
  currentTab: 'timeline', // 'schedule' (회사 일정표) | 'timeline' (매니저 동선 타임라인)
  broadcastBound: false,

  init() { 
    this.selectedDate = window._selectedDateForRegister || this._todayOrOvernight();
    window._selectedDateForRegister = null;
    this.calMonth = this.selectedDate.getMonth();
    this.calYear = this.selectedDate.getFullYear();
    
    // BroadcastChannel 실시간 리스너 등록 (본사 웹에서 일정 추가/수정 시 즉시 리렌더링)
    if (!this.broadcastBound && window.hqStore && window.hqStore.broadcast) {
      window.hqStore.broadcast.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'MANAGER_ASSIGNED') {
          const mgrId = localStorage.getItem('bp_manager_id');
          const managers = typeof window.hqStore.getManagersSync === 'function' ? window.hqStore.getManagersSync() : window.hqStore.getManagers();
          const myMgr = managers.find(m => m.id === mgrId);
          if (myMgr) {
            localStorage.setItem('bp_assigned_artists', JSON.stringify(myMgr.assignedArtists || []));
          }
        }
        this.updateLeftCal();
        this.updateRightTimeline();
      });
      this.broadcastBound = true;
    }

    this.render(); 
  },

  copyBriefing() {
    if (!this.currentEvents || this.currentEvents.length === 0) {
      U.toast('복사할 일정이 없어요.');
      return;
    }
    
    // Group events by schedule ID to generate briefing per schedule
    const schedulesMap = new Map();
    
    this.currentEvents.forEach(ev => {
      const id = ev.hqScheduleId || 'custom';
      if (!schedulesMap.has(id)) {
        schedulesMap.set(id, {
          title: ev.hqScheduleId ? (ev.artistName || '아티스트') : '개인 일정',
          vehicle: ev.vehicleName,
          shop: ev.shopName,
          outfit: ev.outfit,
          supplies: ev.supplies,
          steps: []
        });
      }
      schedulesMap.get(id).steps.push(ev);
    });

    let text = '';
    
    schedulesMap.forEach((info, id) => {
      text += `[오늘 ${info.title} 일정 안내]\n`;
      info.steps.forEach(t => {
        let label = t.title.replace(/🎬 |🏁 |💄 |🚗 |📌 /g, '');
        if (label.includes('픽업')) label = `숙소 픽업 (${info.vehicle || '차량 미지정'})`;
        else if (label.includes('메이크업') || label.includes('샵')) label = `${info.shop || '샵'} (헤어/메이크업)`;
        else if (label.includes('도착') || label.includes('이동')) label = `${t.location || '현장'} 도착`;
        text += `- ${t.time} : ${label}\n`;
      });
      if (info.outfit || info.supplies) {
        text += `\n* 준비물: ${info.outfit ? info.outfit : ''}${info.outfit && info.supplies ? ', ' : ''}${info.supplies ? info.supplies : ''}\n`;
      }
      text += '\n';
    });
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text.trim()).then(() => {
        U.toast('📋 카카오톡 일정 브리핑 텍스트가 복사됐어요!');
      }).catch(err => {
        U.toast('텍스트 복사에 실패했어요.');
      });
    } else {
      U.toast('클립보드 API를 지원하지 않는 기기예요.');
    }
  },

  render() {
    const el = U.$('#screen-home');
    if (!el) return;

    el.innerHTML = `
      <div class="home-v3" style="display:flex; flex-direction:column; height:calc(100dvh - var(--bottom-nav-h, 0px) - env(safe-area-inset-bottom)); padding-top:var(--header-h); overflow:hidden; background:var(--bg-app); box-sizing:border-box;">
        <!-- 위: 이번 주 한 줄 (좌우 화살표로 주 이동) -->
        <nav class="wk" aria-label="날짜 고르기">
          <div class="wk-head">
            <b id="mini-cal-title">${this.selectedDate.getFullYear()}년 ${this.selectedDate.getMonth() + 1}월</b>
            <span class="wk-arrows">
              <button type="button" onclick="Home.goToday()" class="wk-today">오늘</button>
              <button type="button" onclick="Home.prevMonth()" aria-label="이전 주"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>
              <button type="button" onclick="Home.nextMonth()" aria-label="다음 주"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
            </span>
          </div>
          <div id="mini-cal-grid" class="wk-days">${this.renderMiniCal()}</div>
        </nav>
        <!-- 아래: 일정 -->
        <div class="split-right" style="flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; position:relative;">
          <div id="timeline-area" style="padding:14px 14px 96px; max-width:720px; margin:0 auto; min-height:100%; box-sizing:border-box;">
            ${this.renderTimeline()}
          </div>
        </div>
      </div>
      <button type="button" class="home-fab" onclick="Home.openScheduleRegisterModal()" aria-label="일정 추가">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    `;
    setTimeout(() => {
      this.centerSelectedDate();
    }, 80);
    this._fabAutoHide();
    this._bindWeekSwipe();
  },

  /** 12-06: 날짜 줄을 손가락으로 옆으로 밀면 민 만큼 날짜가 하루씩 따라 움직임 (빠르게 튕기면 더 멀리). 고른 날짜는 그대로, 누르면 그 날로 */
  _bindWeekSwipe() {
    const g = U.$('#mini-cal-grid');
    if (!g || g.dataset.swipe) return;
    g.dataset.swipe = '1';
    g.style.touchAction = 'pan-y';   // 위아래 스크롤은 그대로, 옆으로만 가로챔
    const BUF = Home._WK_BUF;
    let x0 = null, y0 = 0, dx = 0, horiz = null, pts = [], busy = false;
    const track = () => g.querySelector('.wk-track');
    const step = () => (g.clientWidth + 4) / 7;          // 한 칸 너비 + 사이 간격
    const base = () => -BUF * step();
    const put = (px, ms) => { const t = track(); if (!t) return; t.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.7,.3,1)` : 'none'; t.style.transform = `translateX(${px}px)`; };
    g.addEventListener('pointerdown', (e) => {
      if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; horiz = null; pts = [[e.timeStamp, e.clientX]];
    });
    g.addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0; const dy = e.clientY - y0;
      if (horiz === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        horiz = Math.abs(dx) > Math.abs(dy);
        if (horiz) { try { g.setPointerCapture(e.pointerId); } catch (_) {} }
      }
      if (!horiz) return;
      pts.push([e.timeStamp, e.clientX]); if (pts.length > 6) pts.shift();
      const lim = BUF * step();
      put(base() + Math.max(-lim, Math.min(lim, dx)), 0);   // 손가락과 1:1로 따라감
    });
    const end = (e) => {
      if (x0 === null) return;
      x0 = null;
      if (!horiz) return;
      g._swiped = true; setTimeout(() => { g._swiped = false; }, 350);   // 손을 뗄 때 날짜가 눌리지 않게
      // 손을 뗄 때 속도만큼 조금 더 굴러감
      let v = 0;
      const p0 = pts[0], p1 = pts[pts.length - 1];
      if (p0 && p1 && p1[0] - p0[0] > 0 && e && e.timeStamp - p1[0] < 100) v = (p1[1] - p0[1]) / (p1[0] - p0[0]);   // px/ms
      const st = step();
      let n = Math.round(-(dx + v * 180) / st);
      n = Math.max(-BUF, Math.min(BUF, n));
      if (n === 0) { put(base(), 180); return; }
      busy = true;
      put(base() - n * st, 220);
      setTimeout(() => {
        const s0 = new Date(this._wkStartDate());
        s0.setDate(s0.getDate() + n);
        this._wkStart = s0; this._wkFree = true;
        this.updateLeftCal();          // 새 위치로 다시 그리고 가운데로 되돌림
        busy = false;
      }, 230);
    };
    g.addEventListener('pointerup', end);
    g.addEventListener('pointercancel', () => { if (x0 !== null) { x0 = null; if (horiz) put(base(), 180); } });
    g.addEventListener('click', (e) => { if (g._swiped) { e.stopPropagation(); e.preventDefault(); } }, true);
  },

  // 타임라인 영역(오른쪽 칸)만 스크롤한다. scrollIntoView는 앱 전체 틀까지 밀어서 화면이 잘리는 문제가 있었음
  _scrollToStep(el) {
    try {
      const box = el.closest('.split-right') || document.querySelector('.split-right');
      if (!box) return;
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 8;
      box.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } catch (e) { }
  },

/** 아래로 내리는 동안에는 [+] 버튼을 숨겨서 목록의 버튼(완료·카카오·문자 초안)을 가리지 않게. 위로 올리거나 맨 위면 다시 보임 */
  _fabAutoHide() {
    const sc = document.querySelector('.split-right'), fab = document.querySelector('.home-fab');
    if (!sc || !fab || sc._fabBound) return;
    sc._fabBound = true;
    let last = sc.scrollTop;
    sc.addEventListener('scroll', () => {
      const y = sc.scrollTop, f = document.querySelector('.home-fab');
      if (!f) return;
      if (y < 24 || y < last - 6) f.classList.remove('away');
      else if (y > last + 6) f.classList.add('away');
      last = y;
    }, { passive: true });
  },

    centerSelectedDate() { },   // 주간 한 줄이라 스크롤할 것이 없음

  // 이번 주(일~토) 7칸 — 본사 웹·달력과 같은 순서. 일정 있는 날은 점, 오늘은 테두리, 고른 날은 남색
  _WK_BUF: 14,   // 화면 밖 양옆에 미리 그려 두는 날 수 (밀 때 바로 보이게)
  // 보이는 7칸의 첫날. 손으로 밀면 하루 단위로 바뀌고, 날짜를 고르거나 화살표·오늘을 누르면 그 주(일~토)로 맞춤
  _wkStartDate() {
    const sel = this.selectedDate;
    const sun = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate()); sun.setDate(sun.getDate() - sun.getDay());
    if (!this._wkStart) return sun;
    const s = this._wkStart, e = new Date(s); e.setDate(s.getDate() + 6);
    const d0 = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate());
    return (this._wkFree || (d0 >= s && d0 <= e)) ? s : sun;
  },
  renderMiniCal() {
    const sel = this.selectedDate;
    const BUF = this._WK_BUF;
    const start = new Date(this._wkStartDate());
    this._wkStart = new Date(start);
    start.setDate(start.getDate() - BUF);
    const today = new Date();
    const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    let html = '';
    for (let i = 0; i < 7 + BUF * 2; i++) {
      const c = new Date(start); c.setDate(start.getDate() + i);
      const y = c.getFullYear(), m = c.getMonth(), d = c.getDate();
      const isSel = same(c, sel), isToday = same(c, today);
      // 고른 담당 아티스트·내 일정 기준으로 점 표시 (전체 일정 점이 찍혀 눌러 보면 비어 있던 것 · 11-28)
      const has = State.getSchedulesForDate(y, m, d).filter(s => this._passFilter(s)).length > 0;
      const past = !isToday && c < today;
      let cls = 'v-cal-day';
      if (isSel) cls += ' selected';
      if (isToday && !isSel) cls += ' today';
      if (past) cls += ' past';
      if (c.getDay() === 0) cls += ' sun'; else if (c.getDay() === 6) cls += ' sat';
      html += `<button type="button" class="${cls}" onclick="Home.selectDate(${y},${m},${d})" aria-pressed="${isSel}" aria-label="${m + 1}월 ${d}일 ${U.DAYS[c.getDay()]}요일${has ? ' 일정 있음' : ''}">
        <span class="wk-w">${U.DAYS[c.getDay()]}</span><span class="wk-n">${d}</span><span class="wk-dot${has ? ' on' : ''}"></span></button>`;
    }
    return `<div class="wk-track">${html}</div>`;
  },

  // 오늘 일정이 없을 때 내일 기상·출발 시각을 미리 보여 준다
  renderTomorrowPeek() {
    try {
      const t = new Date(this.selectedDate); t.setDate(t.getDate() + 1);
      const all = window.hqStore?.getSchedules?.() || [];
      const evs = (State.calculateDailyEvents(t.getFullYear(), t.getMonth(), t.getDate()) || []).filter(ev => !ev || !ev.hqScheduleId || this._passFilter(all.find(s => s.id === ev.hqScheduleId)));
      if (!evs.length) return '';
      const pick = (re) => evs.find(ev => ev.time && re.test(String(ev.title || '')));
      const wake = pick(/^\[기상/), go = pick(/출발|이동|픽업/);
      const when = (ev) => `${(ev.dayOffset || 0) < 0 ? '오늘 ' : ''}${ev.time}`;
      const parts = [];
      if (wake) parts.push(`기상 ${when(wake)}`);
      if (go) parts.push(`출발 ${when(go)}`);
      if (!parts.length) { const first = evs.find(ev => ev.time); if (first) parts.push(`첫 일정 ${first.time}`); }
      if (!parts.length) return '';
      const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      return `<button type="button" class="tomorrow-peek" onclick="Home.selectDate && Home.selectDate(${t.getFullYear()}, ${t.getMonth()}, ${t.getDate()})">
        <span class="tp-k">내일 미리보기</span>
        <span class="tp-v">${esc(parts.join(' · '))}</span>
        <span class="tp-go">내일 보기</span>
      </button>`;
    } catch (e) { return ''; }
  },

  // 화살표: 한 주씩 이동 (이름은 예전 그대로)
  prevMonth() { const d = new Date(this.selectedDate); d.setDate(d.getDate() - 7); this.selectDate(d.getFullYear(), d.getMonth(), d.getDate()); },
  nextMonth() { const d = new Date(this.selectedDate); d.setDate(d.getDate() + 7); this.selectDate(d.getFullYear(), d.getMonth(), d.getDate()); },
  goToday() { const d = this._todayOrOvernight(); this.selectDate(d.getFullYear(), d.getMonth(), d.getDate()); },
  // 대표 결정(12-19): 자정 넘김 촬영(22:00~01:00 등)이 아직 안 끝났으면 '오늘'은 그 전날 일정을 보여 줌
  //  끝 시각 + 2시간이 지나거나, 마지막 [현장 철수]를 누르면 진짜 오늘로
  _overnightSch(now = new Date()) {
    try {
      const st = window.hqStore; if (!st || !st.getSchedules) return null;
      const y = new Date(now); y.setDate(y.getDate() - 1);
      const ymdY = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      const toMin = (v) => { const k = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return k ? +k[1] * 60 + +k[2] : NaN; };
      const nowMin = now.getHours() * 60 + now.getMinutes();
      return (st.getSchedules() || []).find(s => {
        if (!s || s.date !== ymdY || ['취소', 'cancelled'].includes(s.status) || !this._passFilter(s)) return false;
        const a = toMin(s.startTime), e = toMin(s.endTime);
        if (!Number.isFinite(a) || !Number.isFinite(e) || e >= a) return false;   // 자정 넘김만
        if (nowMin >= e + 120) return false;
        const tl = Array.isArray(s.timeline) ? s.timeline : [];
        const wrap = [...tl].reverse().find(t => t && /^\[현장 철수\]/.test(String(t.label || '')));
        return !(wrap && wrap.done);
      }) || null;
    } catch (e) { return null; }
  },
  _todayOrOvernight() {
    const now = new Date();
    if (!this._overnightSch(now)) return now;
    const y = new Date(now); y.setDate(y.getDate() - 1); return y;
  },
  // 전날 밤 일정을 보여 주는 중이면 맨 위 한 줄 + [오늘 보기]
  _overnightNote() {
    const now = new Date(); const s = this._overnightSch(now); if (!s) return '';
    const sd = this.selectedDate; const y = new Date(now); y.setDate(y.getDate() - 1);
    if (!(sd.getFullYear() === y.getFullYear() && sd.getMonth() === y.getMonth() && sd.getDate() === y.getDate())) return '';
    const nm = s.isSecret ? '비공개 일정' : (s.title || '전날 일정'), endHm = String(s.endTime || '').slice(0, 5), md = `${y.getMonth() + 1}/${y.getDate()}`;
    const em = /^(\d{1,2}):(\d{2})/.exec(endHm);
    const ended = !!em && now.getHours() * 60 + now.getMinutes() >= +em[1] * 60 + +em[2];   // 끝난 뒤(철수 전)에는 '진행 중'이라고 하지 않음 (12-24)
    const txt = ended ? `${endHm}에 끝난 ${md} 일정을 보여 드려요 · ${nm}` : `${nm}(~${endHm})이 아직 진행 중이라 ${md} 일정을 보여 드려요`;
    return `<div class="home-note" style="display:flex; align-items:center; gap:8px; margin:0 0 10px; padding:10px 12px; border-radius:12px; background:#EEF0FD; color:#2B338F; font-size:14px; font-weight:700;">
      <span style="flex:1; line-height:1.4; word-break:keep-all;">🌙 ${esc(txt)}</span>
      <button type="button" onclick="const d=new Date(); Home.selectDate(d.getFullYear(), d.getMonth(), d.getDate());" style="flex-shrink:0; min-height:36px; padding:0 10px; border:1px solid #C7CCF5; border-radius:8px; background:#fff; color:#2B338F; font-size:13px; font-weight:800;">오늘 보기</button>
    </div>`;
  },

  syncMonthChange() {
    const today = new Date();
    if (this.calYear === today.getFullYear() && this.calMonth === today.getMonth()) {
      this.selectedDate = today;
    } else {
      this.selectedDate = new Date(this.calYear, this.calMonth, 1);
    }
    this.updateLeftCal();
    this.updateRightTimeline();
    setTimeout(() => {
      this.centerSelectedDate();
    }, 50);
  },
  
  selectDate(y, m, d) {
    this.selectedDate = new Date(y, m, d);
    this._wkFree = false;   // 고른 날이 보이는 칸 밖이면 그 주로 맞춤
    this.calYear = y;
    this.calMonth = m;
    this.updateLeftCal();
    this.updateRightTimeline();
  },
  
  updateLeftCal() {
    const title = U.$('#mini-cal-title');
    const grid = U.$('#mini-cal-grid');
    if(grid) grid.innerHTML = this.renderMiniCal();
    // 제목: 고른 날이 보이면 그 달, 밀어서 다른 주를 보고 있으면 보이는 줄 가운데 날의 달
    const s = this._wkStart, sel = this.selectedDate;
    let t = sel;
    if (s) { const e = new Date(s); e.setDate(s.getDate() + 6); const d0 = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate());
      if (d0 < s || d0 > e) { t = new Date(s); t.setDate(s.getDate() + 3); } }
    if(title) title.textContent = `${t.getFullYear()}년 ${t.getMonth() + 1}월`;
  },
  
  updateRightTimeline() {
    const area = U.$('#timeline-area');
    if (area) area.innerHTML = this.renderTimeline();
  },

  setTab(tabName) {
    this.currentTab = tabName;
    this.render();

    // 탭을 바꿀 때는 자동 스크롤하지 않고 맨 위에서 시작 (완료를 눌렀을 때만 다음 단계로 이동)
    setTimeout(() => { const box = document.querySelector('.split-right'); if (box) box.scrollTop = 0; }, 0);
  },

  setManager(mgrId) {
    State.setManagerFilter(mgrId);
    this.updateLeftCal();
    this.updateRightTimeline();
  },

  // ── 홈 보기 필터: 담당 아티스트 한 팀 / (소속 매니저) 내 일정·본사 전체 ──
  artistFilter: 'ALL',
  scope() {
    try { return localStorage.getItem('rp_home_scope') === 'all' ? 'all' : 'mine'; } catch (e) { return 'mine'; }
  },
  setScope(v) {
    try { localStorage.setItem('rp_home_scope', v === 'all' ? 'all' : 'mine'); } catch (e) { }
    this.updateLeftCal();
    this.updateRightTimeline();
  },
  _passFilter(s) {
    if (!s) return true;
    const role = localStorage.getItem('bp_user_role') || 'manager';
    const indie = typeof Plan !== 'undefined' && Plan.isIndie();
    if (role === 'manager' && !indie && this.scope() === 'mine') {
      const me = localStorage.getItem('bp_manager_id');
      if (me && s.managerId && s.managerId !== me) return false;
    }
    const a = this.artistFilter;
    // '전체 아티스트(전원)' 일정(회의 등)은 어느 팀을 골라도 보임
    if (a && a !== 'ALL' && s.artistId && s.artistId !== 'ALL' && s.artistId !== a && !(Array.isArray(s.artistIds) && s.artistIds.includes(a))) return false;
    return true;
  },
  openArtistPicker() {
    const all = window.hqStore?.getArtists?.() || [];
    const role = localStorage.getItem('bp_user_role') || 'manager';
    const indie = typeof Plan !== 'undefined' && Plan.isIndie();
    let ids = []; try { ids = JSON.parse(localStorage.getItem('bp_assigned_artists') || '[]') || []; } catch (e) { }
    let list = all.filter(a => ids.includes(a.id));
    if (!list.length && (role !== 'manager' || indie)) list = all;
    const clean = (n) => String(n || '').replace(/\s*\([^)]*\)/g, '').trim();
    const cur = this.artistFilter || 'ALL';
    const item = (id, name, color) => `<button type="button" class="hf-pick${cur === id ? ' on' : ''}" onclick="Home.pickArtist(${escJs(id)})"><span class="hf-dot" style="background:${esc(color)}"></span><span style="flex:1;">${esc(name)}</span>${cur === id ? '✓' : ''}</button>`;
    App.showModal(indie ? '내 아티스트' : '담당 아티스트', `<div style="display:flex; flex-direction:column; gap:6px;">${item('ALL', `전체 (${list.length}팀)`, '#94a3b8')}${list.map(a => item(a.id, clean(a.name), a.color || '#3B45C4')).join('')}</div>`);
  },
  pickArtist(id) {
    this.artistFilter = id || 'ALL';
    App.closeModal();
    this.updateLeftCal();
    this.updateRightTimeline();
  },

  renderTimeline() {
    const y = this.selectedDate.getFullYear();
    const m = this.selectedDate.getMonth();
    const d = this.selectedDate.getDate();
    const dateStr = `${m+1}월 ${d}일 (${U.DAYS[this.selectedDate.getDay()]})`;
    const managers = (typeof window.hqStore !== 'undefined' && Array.isArray(window.hqStore.getManagers())) ? window.hqStore.getManagers() : [];
    const currentMgr = State.currentManagerFilter || 'ALL';
    const userName = localStorage.getItem('bp_user_name') || '';
    const userRole = localStorage.getItem('bp_user_role') || 'manager';
    const assignedJson = localStorage.getItem('bp_assigned_artists');
    
    // 담당 아티스트명 추출 (없으면 전체 소속 아티스트 명단 표출)
    const allArtists = (typeof window.hqStore !== 'undefined') ? window.hqStore.getArtists() : [];
    const cleanArtName = (name) => (name || '').replace(/\s*\([^)]*\)/g, '').trim();
    let artistSummary = '';
    if (assignedJson) {
      try {
        const assignedIds = JSON.parse(assignedJson) || [];
        const myArts = allArtists.filter(a => assignedIds.includes(a.id));
        if (myArts.length > 0) {
          artistSummary = myArts.map(a => cleanArtName(a.name)).join(', ');
        }
      } catch(e) {}
    }
    if (!artistSummary && allArtists.length > 0 && userRole !== 'manager') {
      artistSummary = allArtists.map(a => cleanArtName(a.name)).join(', ');
    }
    if (!artistSummary) artistSummary = '아직 담당 아티스트가 없어요';

    const events = State.calculateDailyEvents(y, m, d).filter(ev => !ev || !ev.hqScheduleId || this._passFilter((window.hqStore?.getSchedules?.() || []).find(s => s.id === ev.hqScheduleId)));
    const rawSchedules = State.getSchedulesForDate(y, m, d).filter(s => this._passFilter(s));

    // 배차 차량 정보 추출 (당일 일정의 차량 -> 사용자 지정 차량 -> 기본값)
    const foundVehicle = events.find(e => e.vehicleName)?.vehicleName || 
                         rawSchedules.find(s => s.vehicleName)?.vehicleName || 
                         localStorage.getItem('bp_user_vehicle') || 
                         '';
    const vehicleSummary = foundVehicle;

    const indieMode = typeof Plan !== 'undefined' && Plan.isIndie();
    const companyMgr = userRole === 'manager' && !indieMode;
    const myArts = (() => { try { const ids = JSON.parse(assignedJson || '[]') || []; const l = allArtists.filter(a => ids.includes(a.id)); return l.length ? l : (userRole === 'manager' && !indieMode ? [] : allArtists); } catch (e) { return allArtists; } })();
    const selArt = this.artistFilter && this.artistFilter !== 'ALL' ? allArtists.find(a => a.id === this.artistFilter) : null;
    const pillLabel = selArt ? cleanArtName(selArt.name) : (myArts.length === 1 ? cleanArtName(myArts[0].name) : `${indieMode ? '내 아티스트' : '담당'} ${myArts.length}팀`);
    const scope = this.scope();
    // [퇴근합시다]는 오늘 할 일이 남아 있으면 목록 아래에, 다 끝났거나 이미 퇴근했으면 위에 (위쪽에 배너가 겹겹이 쌓이지 않게)
    const _now = new Date();
    // 퇴근 카드는 '오늘(근무일)'을 볼 때만, 그리고 그날 일정이 있었던 날에만 (쉬는 날·다른 날짜에는 안 보임 · 11-28)
    //  새벽 6시 전에는 전날이 근무일 (밤샘 촬영)
    const _same = (a) => y === a.getFullYear() && m === a.getMonth() && d === a.getDate();
    const _wd = window.WorkEnd ? WorkEnd._workDate() : _now;
    const _hadWork = (dt) => (State.getSchedulesForDate(dt.getFullYear(), dt.getMonth(), dt.getDate()) || [])
      .some(s => this._passFilter(s) && !['취소', 'cancelled'].includes(s.status));
    const weShow = !!window.WorkEnd && (WorkEnd.today() ? (_same(_now) || _same(_wd)) : ((_same(_now) || _same(_wd)) && _hadWork(_wd)));
    const weBusy = weShow && !WorkEnd.today() && this.currentTab !== 'schedule'
      && y === _now.getFullYear() && m === _now.getMonth() && d === _now.getDate()
      && events.some(ev => ev && !ev.done && !ev.forNextDay && ev.stepCategory !== 'rest')
      // 12-18: 그날 마지막 단계(철수)까지 눌렀으면 안 누른 앞 단계가 남아도 끝난 날 — [퇴근합시다]를 위로 ('오늘 일정이 모두 끝났어요'와 같은 기준)
      && !this._dayClosed(events);
    let html = `
      <!-- 상단: 담당 아티스트 버튼 + (소속 매니저) 내 일정 / 본사 전체 -->
      <div class="home-filters">
        ${indieMode && !myArts.length
          ? `<button type="button" class="hf-add" onclick="App.navigate('artists'); setTimeout(() => Artists.openForm(), 350);">+ 아티스트 등록하기</button>`
          : myArts.length ? `<button type="button" class="hf-artist" onclick="Home.openArtistPicker()" aria-label="담당 아티스트 고르기"><span class="hf-dot" style="background:${esc(selArt?.color || '#3B45C4')}"></span>${esc(pillLabel)}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`
          : `<span class="hf-none">${esc(artistSummary)}</span>`}
        ${companyMgr ? `<div class="hf-scope" role="group" aria-label="보기 범위">
          <button type="button" aria-pressed="${scope === 'mine'}" class="${scope === 'mine' ? 'on' : ''}" onclick="Home.setScope('mine')">내 일정</button>
          <button type="button" aria-pressed="${scope === 'all'}" class="${scope === 'all' ? 'on' : ''}" onclick="Home.setScope('all')">본사 전체</button>
        </div>` : ''}
        <!-- 작은 화면: 떠 있는 [+] 대신 여기에 (목록 버튼을 가리지 않게) -->
        <button type="button" class="hf-new" onclick="Home.openScheduleRegisterModal()">+ 일정</button>
      </div>

      <!-- 보기 바꾸기: 내 동선 / 일정표 -->
      <div class="seg" role="group" aria-label="보기">
        <button type="button" onclick="Home.setTab('timeline')" aria-pressed="${this.currentTab === 'timeline'}" class="${this.currentTab === 'timeline' ? 'on' : ''}">동선 타임라인</button>
        <button type="button" onclick="Home.setTab('schedule')" aria-pressed="${this.currentTab === 'schedule'}" class="${this.currentTab === 'schedule' ? 'on' : ''}">${indieMode ? '내 일정표' : '회사 일정표'}</button>
      </div>
      ${this._overnightNote()}
      ${weShow && !weBusy && !this._overnightSch() ? WorkEnd.homeHtml() : ''}
      ${window.AutoNav?.promoHtml ? AutoNav.promoHtml() : ''}
    `;

    // 본사가 바꾼 일정 중 아직 '확인했습니다'를 안 누른 것 (오늘 이후 전체)
    // 대표·본사 계정으로 매니저 앱에 들어와 있으면 알려 주고, 바로 계정을 바꿀 수 있게
    try {
      const role = localStorage.getItem('bp_user_role');
      if ((role === 'ceo' || role === 'hq_admin') && window.SupabaseClient?.currentUser?.id) {
        html += `<div style="display:flex; align-items:center; gap:10px; background:#EEF0FD; border:1px solid #D5D9F7; border-radius:12px; padding:10px 12px; margin:0 0 12px;">
          <span style="flex:1; font-size:13.5px; font-weight:700; color:#2B338F; line-height:1.4;">${esc(localStorage.getItem('bp_user_name') || '대표')} (${role === 'ceo' ? '대표' : '본사'}) 계정으로 보는 중</span>
          <button type="button" onclick="Profile.switchAccount()" style="flex-shrink:0; border:0; background:#3B45C4; color:#fff; font-size:13.5px; font-weight:800; padding:8px 12px; border-radius:9px; cursor:pointer;">매니저로 로그인</button>
        </div>`;
      }
    } catch (e) { }
    const band = this.renderChangeBand();
    html += band.html;
    html += this.renderAckCards(band.ids);
    html += this.renderAdjustCards();
    html += this.renderPushCard();

    if (events.length === 0 && rawSchedules.length === 0) {
      // 12/23 정밀 점검: 본사가 취소한 일정은 세지 않음 (취소된 것만 있는 날 '1건 있어요 · 본사 전체 보기'로 보내던 것)
      // 소속 매니저가 '내 일정'으로 볼 때 내 일정은 없어도, 담당 아티스트·회사 일정이 있으면 알려 주고 바로 '본사 전체'로 (12-22)
      if (companyMgr && scope === 'mine') {
        let ids = []; try { ids = JSON.parse(assignedJson || '[]') || []; } catch (e) { }
        const a = this.artistFilter;
        const dayAll = (State.getSchedulesForDate(y, m, d) || []).filter(s => s && !['취소', 'cancelled'].includes(s.status)).filter(s => !(a && a !== 'ALL' && s.artistId && s.artistId !== 'ALL' && s.artistId !== a && !(Array.isArray(s.artistIds) && s.artistIds.includes(a))));
        const isMine = (s) => s.artistId === 'ALL' || ids.includes(s.artistId) || (Array.isArray(s.artistIds) && s.artistIds.some(x => ids.includes(x)));
        const myArtCnt = dayAll.filter(isMine).length;
        if (dayAll.length) {
          const msg = myArtCnt ? `내 담당 아티스트 일정이 ${myArtCnt}건 있어요` : `회사 일정이 ${dayAll.length}건 있어요`;
          const names = [...new Set((myArtCnt ? dayAll.filter(isMine) : dayAll).map(s => s.managerName).filter(Boolean))];
          const who = names.length ? `${names.slice(0, 2).join(', ')}${names.length > 2 ? ` 외 ${names.length - 2}명` : ''} 담당이에요.` : '다른 매니저가 맡은 일정이에요.';
          html += `
        <div class="tl-empty">
          <b>이 날은 내 일정이 없어요.</b>
          <span>${msg}. ${esc(who)}</span>
          <button type="button" onclick="Home.setScope('all')">본사 전체 일정 보기</button>
        </div>
      `;
          html += this.renderTomorrowPeek();
          return html;
        }
      }
      html += `
        <div class="tl-empty">
          <b>이 날은 일정이 없어요.</b>
          <span>새 일정이 생기면 여기에 보여요.</span>
          <button type="button" onclick="Home.openScheduleRegisterModal()">+ 새 일정 등록하기</button>
        </div>
      `;
      html += this.renderTomorrowPeek();
      return html;
    }

    if (this.currentTab === 'schedule') {
      html += this.renderScheduleGrid(rawSchedules, y, m, d);
    } else {
      html += this.renderManagerRoute(events);
      if (weBusy) html += `<div style="margin:-26px 4px 24px;">${WorkEnd.homeHtml()}</div>`;
    }

    return html;
  },

  expandedScheduleId: null, // 제자리 상세 보기 토글용 ID

  toggleScheduleDetail(schId) {
    if (this.expandedScheduleId === schId) {
      this.expandedScheduleId = null; // 이미 열려있으면 닫기
    } else {
      this.expandedScheduleId = schId; // 열기
    }
    this.updateRightTimeline();
  },

  renderScheduleGrid(schedules, y, m, d) {
    // 일정 시작/종료 시(hour) 파싱
    const timeToHour = (tStr, defaultH = 9) => {
      if (!tStr) return defaultH;
      const [h] = tStr.split(':').map(Number);
      return isNaN(h) ? defaultH : Math.min(23, Math.max(0, h));
    };

    // 시간 순 정렬
    const sortedSchedules = [...schedules].sort((a, b) => {
      const aStart = a.teeOff || a.startTime || '09:00';
      const bStart = b.teeOff || b.startTime || '09:00';
      return aStart.localeCompare(bStart);
    });

    let html = `<div style="padding: 4px 0 40px; position:relative; max-width:340px;">`;

    // 단일 일정 카드 렌더링 헬퍼
    const renderCard = (activeSched, hourLabel) => {
      const schId = activeSched.id || `sch_${sortedSchedules.indexOf(activeSched)}`;
      const isExpanded = this.expandedScheduleId === schId;
      const isHQ = activeSched.isHQ;

      const startTime = activeSched.teeOff || activeSched.startTime || '07:30';
      const endTime = activeSched.endTime || '17:00';

      let departureText = '';
      if (activeSched.departure) {
        if (typeof activeSched.departure === 'string') {
          departureText = activeSched.departure;
        } else if (typeof activeSched.departure === 'object') {
          departureText = activeSched.departure.place || activeSched.departure.name || activeSched.departure.address || '';
        }
      }

      const isSecret = activeSched.isSecret === true;
      const isCancelled = ['취소', 'cancelled'].includes(activeSched.status);
      const canViewSecret = window.AuthPersona ? window.AuthPersona.canViewSecret(activeSched) : true;
      const currentRole = localStorage.getItem('bp_user_role') || 'manager';
      const isStaff = currentRole === 'staff';
      const rawTitle = (activeSched.title || '').replace(/^[🎬🔒📌🏁\s]+/g, '').trim();

      const displayTitle = (isSecret && !canViewSecret) 
        ? '비공개 일정 (보안 일정 - 열람 제한)' 
        : (isSecret ? `[극비 보안] ${rawTitle}` : rawTitle);
      
      const displayLocation = (isSecret && !canViewSecret) 
        ? '[비공개 보안 대상]' 
        : (activeSched.location || activeSched.course?.name || '장소 미정');

      const cardBg = isSecret ? (canViewSecret ? 'linear-gradient(135deg, #ffffff, #faf5ff)' : '#f8fafc') : '#ffffff';
      // 취소된 일정은 왼쪽 굵은 줄·테두리를 회색으로 (파란 줄이면 살아 있는 일정처럼 보여서)
      const cardBorderColor = isCancelled ? '#CBD5E1' : isExpanded ? (isSecret ? '#9333ea' : '#3B45C4') : (isSecret ? '#d8b4fe' : '#cbd5e1');
      const cardBorderLeft = isCancelled ? 'border-left:4px solid #CBD5E1;' : isSecret ? 'border-left:4px solid #9333ea;' : 'border-left:4px solid #3B45C4;';

      const allArtists = (typeof window.hqStore !== 'undefined') ? window.hqStore.getArtists() : [];
      const artObj = allArtists.find(a => a.id === activeSched.artistId) || { name: activeSched.artistName || '아티스트' };

      return `
        <div style="margin-bottom:12px; position:relative; ${Home._selDay() === 'past' ? 'filter:grayscale(1); opacity:0.55;' : ''}">
          <!-- 시작 시간 텍스트 -->
          <div style="font-size:13px; font-weight:700; color:${isSecret ? '#9333ea' : '#3B45C4'}; margin-bottom:6px;">
            ${esc(hourLabel)}
          </div>

          <!-- 일정 카드 -->
          <div onclick="Home.toggleScheduleDetail(${escJs(schId)})" 
               style="width:100%; background:${esc(cardBg)}; border-radius:14px; padding:14px 14px 16px; border:1px solid ${esc(cardBorderColor)}; ${esc(cardBorderLeft)} box-shadow:0 2px 10px rgba(0,0,0,0.04); cursor:pointer; transition:all 0.2s ease; box-sizing:border-box;">
            
            <!-- 상단: 시간 & 아티스트 태그 & 상세보기 -->
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
              <div style="display:flex; flex-direction:column; gap:4px;">
                <div style="font-size:12px; font-weight:700; color:${isSecret ? '#9333ea' : '#3B45C4'}; display:flex; align-items:center; gap:4px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                  <span>${esc(startTime)} ~ ${esc(endTime)}</span>
                </div>
                <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                  <span style="background:${esc(artObj.color || '#1e293b')}; color:#fff; font-size:12px; font-weight:700; padding:2px 7px; border-radius:5px; display:inline-flex; align-items:center; gap:4px;">
                    ${getArtistTypeIcon(artObj, 11)}
                    <span>${esc(activeSched.artistName || '아티스트')}</span>
                  </span>
                  ${isHQ && !(typeof Plan !== 'undefined' && Plan.isIndie()) ? '<span style="background:rgba(59, 69, 196,0.1); color:#3B45C4; font-size:12px; font-weight:700; padding:1px 6px; border-radius:4px; display:inline-flex; align-items:center; gap:3px;"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="22" x2="9" y2="22.01"/><line x1="15" y1="22" x2="15" y2="22.01"/><line x1="12" y1="22" x2="12" y2="22.01"/></svg>HQ연동</span>' : ''}
                  ${isSecret ? '<span style="background:#f3e8ff; color:#9333ea; font-size:12px; font-weight:700; padding:1px 6px; border-radius:4px; border:1px solid #d8b4fe; display:inline-flex; align-items:center; gap:3px;"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>비공개</span>' : ''}
                </div>
              </div>

              <div style="font-size:12px; font-weight:700; color:${isExpanded ? (isSecret ? '#9333ea' : '#3B45C4') : '#5B616E'}; text-align:right; line-height:1; white-space:nowrap; flex-shrink:0; padding-top:2px;">
                ${isExpanded ? '상세접기 ▲' : '상세보기 ▼'}
              </div>
            </div>

            <!-- 일정 타이틀 -->
            <div style="font-size:14px; font-weight:700; color:${isSecret ? '#581c87' : 'var(--text-100)'}; margin-bottom:6px; line-height:1.35; word-break:keep-all;">
              ${isCancelled ? '<span style="background:#fef2f2; color:#dc2626; border:1px solid #fecaca; font-size:12px; font-weight:800; padding:1px 6px; border-radius:4px; margin-right:4px;">취소됨</span>' : ''}<span style="${isCancelled ? 'text-decoration:line-through; color:#8A909C;' : ''}">${esc(displayTitle)}</span>
            </div>
            
            <!-- 장소 -->
            <div style="font-size:12px; color:#5B616E; font-weight:600; line-height:1.3; word-break:keep-all; display:flex; align-items:center; gap:4px;">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#5B616E" stroke-width="2.2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${esc(displayLocation)}</span>
            </div>

            <!-- 클릭 시 제자리 확장 상세 정보 -->
            ${isExpanded ? `
              <div style="margin-top:12px; padding-top:12px; border-top:1px dashed ${isSecret ? '#e9d5ff' : '#e2e8f0'}; animation:fadeIn 0.2s ease-in-out;">
                <div style="background:${isSecret ? '#faf5ff' : '#f8fafc'}; border-radius:8px; padding:10px 12px; font-size:12px; color:var(--text-200); display:flex; flex-direction:column; gap:6px; border:1px solid ${isSecret ? '#f3e8ff' : '#f1f5f9'};">
                  ${(isSecret && !canViewSecret) ? `
                    <div style="color:#dc2626; font-weight:700; display:flex; align-items:center; gap:4px;">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      <span>본 일정은 비공개 보안 일정으로, 담당 배정자 및 경영진 외에는 열람이 제한돼요.</span>
                    </div>
                  ` : `
                    <div style="display:flex; align-items:center; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#3B45C4" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> <strong style="white-space:nowrap;flex-shrink:0;">매니저:</strong> ${esc(activeSched.managerName || '미지정')}</div>
                    ${!isStaff ? `<div style="display:flex; align-items:center; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2"><path d="M5 11l2-6h10l2 6"/><rect x="3" y="11" width="18" height="8" rx="2"/><circle cx="7.5" cy="15.5" r="1.5"/><circle cx="16.5" cy="15.5" r="1.5"/></svg> <strong style="white-space:nowrap;flex-shrink:0;">배차:</strong> ${esc(activeSched.vehicleName || '미지정')}</div>` : ''}
                    ${activeSched.shop && activeSched.shop.needed ? `<div style="display:flex; align-items:center; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="2"><path d="m14 4 6 6-9 9H5v-6l9-9z"/><path d="M18 8l-2-2"/></svg> <strong style="white-space:nowrap;flex-shrink:0;">샵:</strong> ${esc(activeSched.shop.name)} (${esc(activeSched.shop.durationMin || 90)}분)</div>` : ''}
                    ${departureText ? `<div style="display:flex; align-items:center; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg> <strong style="white-space:nowrap;flex-shrink:0;">픽업:</strong> ${esc(departureText)}</div>` : ''}
                    ${activeSched.outfit ? `<div style="display:flex; align-items:center; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" stroke-width="2"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg> <strong style="white-space:nowrap;flex-shrink:0;">의상:</strong> ${esc(activeSched.outfit)}</div>` : ''}
                    ${activeSched.notes ? `<div style="color:#475569; background:#fff; padding:6px 8px; border-radius:4px; border:1px solid #e2e8f0; margin-top:2px; display:flex; align-items:flex-start; gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5B616E" stroke-width="2" style="flex-shrink:0; margin-top:2px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> <span><strong>특이사항:</strong> ${esc(activeSched.notes)}</span></div>` : ''}
                  `}
                </div>
                ${!isSecret && (isHQ || (typeof Plan !== 'undefined' && Plan.isIndie())) ? `<button type="button" onclick="event.stopPropagation(); window.ScheduleShare && ScheduleShare.open(${escJs(activeSched.id)})" style="margin-top:8px; width:100%; height:38px; border-radius:10px; border:1px solid #e2e8f0; background:#f8fafc; color:#334155; font-size:13.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
                  메이크업·스타일리스트에게 일정 공유
                </button>` : ''}
                <button type="button" onclick="event.stopPropagation(); window.Expenses && Expenses.openForm(null, { scheduleId: ${escJs(activeSched.id)}, date: ${escJs(activeSched.date || '')} })" style="margin-top:8px; width:100%; height:38px; border-radius:10px; border:1px dashed #cbd5e1; background:#fff; color:#475569; font-size:13.5px; font-weight:700; cursor:pointer;">💳 이 일정 경비 기록 (주유·주차·식비)</button>
                ${['ceo', 'hq_admin'].includes(currentRole) || (typeof Plan !== 'undefined' && Plan.isIndie()) ? `<div style="display:flex; gap:8px; margin-top:8px;">
                  <button type="button" onclick="event.stopPropagation(); Home.openScheduleRegisterModal(${escJs(activeSched.id)})" style="flex:1; height:40px; border-radius:10px; border:1px solid #D5D9F7; background:#EEF0FD; color:#2B338F; font-size:14px; font-weight:700;">✏️ 수정</button>
                  <button type="button" onclick="event.stopPropagation(); Home.deleteScheduleFromApp(${escJs(activeSched.id)})" style="flex:1; height:40px; border-radius:10px; border:1px solid #fecaca; background:#fef2f2; color:#dc2626; font-size:14px; font-weight:700;">🗑️ 삭제</button>
                </div>` : window.hqStore?.canEditOwnSchedule?.((window.hqStore.getSchedules() || []).find(x => x.id === activeSched.id)) ? `<button type="button" onclick="event.stopPropagation(); Home.openScheduleRegisterModal(${escJs(activeSched.id)})" style="margin-top:8px; width:100%; height:44px; border-radius:10px; border:1px solid #D5D9F7; background:#EEF0FD; color:#2B338F; font-size:14px; font-weight:700;">수정 (내가 등록한 일정)</button>
                <div style="margin-top:6px; font-size:12.5px; color:#5B616E; text-align:center;">고치면 본사에 알려요 · 삭제는 본사에 요청해 주세요 (로드톡)</div>` : `<div style="margin-top:8px; font-size:12.5px; color:#5B616E; text-align:center;">일정 수정·삭제는 본사에 요청해 주세요 (로드톡)</div>`}
              </div>
            ` : ''}

          </div>
        </div>
      `;
    };

    // 첫 일정의 시작 시간(Hour)부터 타임라인 시작 (이전 새벽 시간 00:00~06:00 등은 숨김)
    const firstStartHour = sortedSchedules.length > 0 ? timeToHour(sortedSchedules[0].teeOff || sortedSchedules[0].startTime, 7) : 7;
    const renderedIds = new Set();
    let currentHour = firstStartHour;

    while (currentHour <= 23) {
      const hourStr = String(currentHour).padStart(2, '0') + ':00';

      // 현재 시간에 시작하는 일정 목록
      const matchingScheds = sortedSchedules.filter(s => {
        const sHour = timeToHour(s.teeOff || s.startTime);
        return sHour === currentHour;
      });

      if (matchingScheds.length > 0) {
        // 해당 시간에 시작하는 모든 일정 렌더링
        matchingScheds.forEach(s => {
          renderedIds.add(s.id);
          html += renderCard(s, hourStr);
        });
        currentHour++;
      } else {
        // 현재 시간에 시작하는 일정이 없는 경우
        // 진행 중인 다른 일정의 시간대인지 확인
        const isCovered = sortedSchedules.some(s => {
          const sHour = timeToHour(s.teeOff || s.startTime);
          const eHour = timeToHour(s.endTime, sHour + 1);
          return sHour < currentHour && currentHour < eHour;
        });

        // 남은 일정이 없으면 빈 시간은 한 줄로 접는다
        const anyLater = sortedSchedules.some(s => timeToHour(s.teeOff || s.startTime) >= currentHour);
        if (!isCovered && !anyLater) {
          const lastEnd = sortedSchedules.reduce((mx, s) => (s.endTime || '') > mx ? (s.endTime || '') : mx, '');
          html += `<div class="grid-rest" style="font-size:13px; color:#3c3c43; padding:6px 2px 4px; border-top:1px dashed #e2e8f0;">${esc(lastEnd || hourStr)} 이후 일정 없음</div>`;
          break;
        }
        // 진행 중인 일정이 없을 때만 빈 시간 표시선 렌더링
        if (!isCovered) {
          html += `
            <div style="margin-bottom:8px; position:relative;">
              <div style="font-size:12px; font-weight:700; color:#5B616E; margin-bottom:4px;">
                ${esc(hourStr)}
              </div>
              <div style="border-bottom:1px solid #f1f5f9; margin-bottom:6px;"></div>
            </div>
          `;
        }
        currentHour++;
      }
    }

    // 24시 이후 또는 예외적인 시간으로 인해 누락된 일정이 있다면 추가 렌더링
    sortedSchedules.forEach(s => {
      if (!renderedIds.has(s.id)) {
        const startTime = s.teeOff || s.startTime || '09:00';
        html += renderCard(s, startTime);
      }
    });

    html += `</div>`;

    return html;
  },

  // 고른 날짜가 오늘보다 앞(past) / 오늘 / 뒤(future)
  _selDay() {
    const ymd = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const a = ymd(this.selectedDate || new Date()), t = ymd(new Date());
    return a < t ? 'past' : a > t ? 'future' : 'today';
  },

  renderManagerRoute(events) {
    // 단계마다 실제 날짜(지난/오늘/앞으로)를 붙이고, 아직 오지 않은 단계의 완료·이동중 표시는 무시 (잘못 눌린 기록 방지)
    const selDay = this._selDay();
    events = (events || []).map(ev => {
      if (!ev) return ev;
      const day = ev.isHQ && ev.hqScheduleId ? Home._stepDay(ev.hqScheduleId, ev.timelineIdx) : selDay;
      return day === 'future' ? { ...ev, done: false, doneAt: null, moving: false, _day: day } : { ...ev, _day: day };
    });
    this.currentEvents = events;
    let html = '<div style="padding: 8px 4px 40px;">';
    
    // 아티스트/차량 요약 칸은 일정표와 겹쳐서 없앰. [+ 일정 추가]는 '지금 할 일' 카드 오른쪽 위(시계 옆)에 둔다
    const addRow = `
      <div style="display:flex; justify-content:flex-end; margin:0 0 8px;">
        <button type="button" onclick="Home.openScheduleRegisterModal()" style="display:inline-flex; align-items:center; gap:5px; background:#3B45C4; color:#fff; border:0; padding:8px 12px; border-radius:9px; font-size:13px; font-weight:700; cursor:pointer;">+ 일정 추가</button>
      </div>`;

    // 타임라인 동일 시간 및 동일 라벨 단계 중복 제거 (Deduplication)
    const seenEvents = new Set();
    const uniqueEvents = (events || []).filter(ev => {
      if (!ev) return false;
      const key = `${ev.time}_${(ev.title || '').trim()}`;
      if (seenEvents.has(key)) return false;
      seenEvents.add(key);
      return true;
    });

    // 실사용 2차 ①: 오늘 내 일정이 본사에서 모두 취소돼 '휴식' 칸만 남으면 → '끝났어요' 대신 '취소됐어요', 휴식 칸은 숨김
    //   12/15 정밀 점검: 그날 일정이 하나뿐이라 취소되면 남는 칸이 없어 화면이 통째로 비던 것 → 빈 경우에도 '취소됐어요' (다른 날짜도)
    if ((selDay === 'today' || !uniqueEvents.length) && uniqueEvents.every(e => e.stepCategory === 'rest')) {
      try {
        const t = new Date(this.selectedDate || new Date());
        const ymd = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
        const me = window.SupabaseClient?.currentUser?.id;
        const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const cx = ((window.hqStore && window.hqStore.getSchedules && window.hqStore.getSchedules()) || [])
          .filter(s => s && s.date === ymd && ['취소', 'cancelled'].includes(s.status) && (!me || !s.managerId || s.managerId === me));
        if (cx.length) {
          const names = cx.slice(0, 2).map(s => `${esc(String(s.title || '').replace(/^[🎬🔒📌🏁\s]+/g, ''))} ${esc(s.startTime || '')}`).join(' · ') + (cx.length > 2 ? ` 외 ${cx.length - 2}개` : '');
          html += `<div class="home-note cancel">${selDay === 'today' ? '오늘' : `${t.getMonth() + 1}/${t.getDate()}`} 일정이 취소됐어요<small>${names}</small></div>`;
          uniqueEvents.length = 0;
        }
      } catch (e) { }
    }

    // ── 지금 할 일 카드: 이동중인 단계가 있으면 그것, 없으면 아직 안 끝난 첫 단계를 크게 보여 준다 ──
    const allPast = uniqueEvents.length > 0 && uniqueEvents.every(e => e._day === 'past');
    let nowShown = null;   // 지금 할 일 카드에 크게 나온 단계 — 아래 목록에서는 빼서 겹치지 않게
    let prepShown = null;  // 출발 카드가 위로 올라와 한 줄로 접힌 [기상·준비]
    try {
      // 12-14 실사용 점검: 뒤 단계를 이미 '완료'했으면, 그 앞에서 안 누른 단계(새벽 기상·출발 등)는 '지금 할 일'로 되돌아오지 않음
      //   (사전녹화 끝나고 '완료'를 누른 매니저에게 06:08 출발 '3시간 지남' + 지금 있는 방송국 길안내가 다시 뜨던 문제. 아래 목록엔 그대로 남음)
      //   시각이 이미 지난 단계만 넘기고, 넘기면 남는 단계가 없으면 예전처럼 안 누른 단계를 보여 줌 (단, 마지막 철수를 끝날 무렵 눌렀으면 끝)
      // [기상·준비]는 안 눌러도, 다음 단계 시간이 되면 자동으로 넘어감 (하루 종일 'N시간 지남'으로 남지 않게)
      const evAt = (e) => {
        const mm = /^(\d{1,2}):(\d{2})/.exec(String((e && e.time) || '')); if (!mm) return NaN;
        const b = new Date(this.selectedDate); b.setHours(+mm[1], +mm[2], 0, 0); b.setDate(b.getDate() + (e.dayOffset || 0));
        return b.getTime();
      };
      const ordered = uniqueEvents.filter(e => e.stepCategory !== 'rest' && !e.forNextDay);
      let lastDoneIdx = -1;
      ordered.forEach((e, i) => { if (e.done) lastDoneIdx = i; });
      const pendingAll = uniqueEvents.filter(e => !e.done && e.stepCategory !== 'rest');
      const pendingAfterDone = pendingAll.filter(e => e.moving === true || e.forNextDay
        || ordered.indexOf(e) > lastDoneIdx || !(evAt(e) <= Date.now()));
      // 12-18 실사용 점검: 그날 마지막 단계(철수)를 끝날 무렵 실제로 눌렀으면 안 누른 앞 단계로 되돌아가지 않고 '오늘 일정이 모두 끝났어요'
      //   (가요대전 생방송 끝나고 밤 11시 주차장에서 철수 '완료'를 누른 매니저에게 생방송→리허설→라디오→샵→기상 카드가 차례로 떠 5번 더 눌러야 퇴근 화면이 나오던 것)
      const pending = pendingAfterDone.length || this._dayClosed(uniqueEvents) ? pendingAfterDone : pendingAll;
      // 11/18: 같은 날 여러 곳 — 버튼을 안 눌러도 다음 단계 시각이 이미 지났으면 그 단계는 넘김
      //        (뒤 일정 단계가 시작됐으면 앞 일정 단계는 넘어가고, 지금 해야 할 단계가 카드에 나옴)
      // 12/26 정밀 점검: [출발]만 누르고 [도착]을 안 누른 채 그 뒤 단계(메인 끝 철수·다음 일정 출발)까지 시각이 지났으면
      //   이동 카드를 붙잡지 않음 (18:06 이동 카드가 밤새 '도착 예상 01:50 · 7시간 늦음'으로 남고 22:49 다음 출발이 안 보이던 것)
      const seqAll = uniqueEvents.filter(e => !e.forNextDay);   // 쉬는 단계('다음 일정으로 이동 준비' 등)도 메인이 끝났다는 표시라 포함
      const mvStale = (e) => { const nx2 = seqAll[seqAll.indexOf(e) + 2]; return !!(nx2 && evAt(nx2) <= Date.now()); };
      const mvLive = (e) => e.moving === true && !mvStale(e);
      // 12/26 정밀 점검: 오늘 밤 기상·출발(내일 새벽 일정, 장거리 등)은 둘 다 오늘 밤 단계라 출발 시각이 되면 기상을 넘겨 출발 카드로
      let first = 0;
      while (first < pending.length - 1 && !mvLive(pending[first]) && (!pending[first + 1].forNextDay || pending[first].forNextDay) && evAt(pending[first + 1]) <= Date.now()) first++;
      let nowEv = allPast ? null : (pending.find(mvLive) || pending[first]);
      // 11/23 R15: [기상·준비]를 안 눌렀어도 다음 단계가 출발(픽업·현장 이동)이고 30분 안이면 출발 카드를 위로,
      //            기상·준비는 카드 아래 한 줄('지남' + 완료)로 접음
      const plain = (e) => String((e && e.title) || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
      if (nowEv && !nowEv.moving && /^\[기상/.test(plain(nowEv))) {
        const nx = pending[pending.indexOf(nowEv) + 1];
        const nt = plain(nx);
        const isMove = nx && (!nx.forNextDay || nowEv.forNextDay) && nx.stepCategory !== 'rest' && !/^\[(대기|식사|기상)/.test(nt) && (/^\[(픽업|현장 이동)/.test(nt) || nt.includes('출발'));
        if (isMove && evAt(nx) - Date.now() <= 30 * 60000) { prepShown = nowEv; nowEv = nx; }
      }
      // 11/24: 앞 일정 단계를 완료 안 누른 채 1시간 넘게 지났고, 뒤 출발(자정 넘는 내일 일정 포함)이 30분 안이면
      //        출발 카드를 위로, 지난 단계는 카드 아래 한 줄('OO · 16:00 끝 · 완료 안 함' + 완료)로 접음
      if (nowEv && !prepShown && !nowEv.moving && !nowEv.forNextDay && Date.now() - evAt(nowEv) >= 60 * 60000) {
        const isMv = (e) => { const t = plain(e); return e.stepCategory !== 'rest' && !/^\[(대기|식사|기상)/.test(t) && (/^\[(픽업|현장 이동)/.test(t) || t.includes('출발')); };
        const nx = pending.slice(pending.indexOf(nowEv) + 1).find(isMv);
        if (nx && evAt(nx) - Date.now() <= 30 * 60000) { prepShown = nowEv; prepShown._stale = true; nowEv = nx; }
      }
      // 12/25 대표 결정: 내일 새벽 일정의 '오늘 밤 기상' 카드는 그 시각 3시간 전부터 (18시에 끝났는데 23:54 기상이 바로 '지금 할 일'로 뜨던 것)
      //   그 전에는 '오늘 일정이 모두 끝났어요' + 내일 첫 출발 줄('오늘 밤 기상 23:54')
      if (nowEv && nowEv.forNextDay && !nowEv.moving && selDay === 'today' && evAt(nowEv) - Date.now() > 3 * 3600000) nowEv = null;
      if (allPast) {
        const d = this.selectedDate;
        html += `<div class="home-note">지난 일정이에요 · ${d.getMonth() + 1}/${d.getDate()}(${U.DAYS[d.getDay()]}) — 기록으로 흐리게 보여요</div>`;
      } else if (uniqueEvents.length && !nowEv) {
        // 12-21 실사용 점검: 자정 넘어 끝난 날(전날 화면)은 '오늘'이 아니라 그 날짜로 (새벽 3시 숙소 도착 매니저가 '오늘 일정'·'내일 12/31'을 봄)
        const sdE = this.selectedDate, nwE = new Date();
        const prevDayE = new Date(sdE.getFullYear(), sdE.getMonth(), sdE.getDate()) < new Date(nwE.getFullYear(), nwE.getMonth(), nwE.getDate());
        const eveOnly = !ordered.length;   // 오늘은 일정이 없고 내일 새벽 일정의 밤 단계만 있는 날
        html += `<div class="home-note ok">${eveOnly ? '오늘은 일정이 없어요.' : `${prevDayE ? `${sdE.getMonth() + 1}/${sdE.getDate()}(${U.DAYS[sdE.getDay()]})` : '오늘'} 일정이 모두 끝났어요. 수고하셨습니다.`}${this._tomorrowLine()}</div>`;
      } else if (nowEv) {
        const raw = String(nowEv.title || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
        const bm = raw.match(/^\[([^\]]+)\]\s*(.*)$/);
        const tag = bm ? bm[1] : '다음 일정';
        const name = (bm ? bm[2] : raw) || raw;
        const tt = raw;
        let dest = '';
        if (tt.includes('숙소 픽업') || tt.includes('픽업 및 출발')) dest = nowEv.shopAddress || nowEv.shopName || nowEv.locationAddress || nowEv.location || '';
        else if (tt.includes('복귀') || tt.includes('철수')) dest = nowEv.departureAddress || nowEv.departurePlace || '';
        // 12/25 대표 결정: 샵 단계(헤어·메이크업) 카드의 주소·길안내는 현장이 아니라 샵
        else if (/^\[(헤어|메이크업)/.test(tt)) dest = nowEv.shopAddress || nowEv.shopName || nowEv.locationAddress || nowEv.location || '';
        else dest = nowEv.locationAddress || nowEv.location || '';
        if (/^\[(대기|식사|기상)/.test(tt) || nowEv.stepCategory === 'rest') dest = '';   // 기상·대기 단계는 길안내 없음
        // 12/27 실무 일정 점검: 같은 건물에서 이어지는 일정(드라이 → 카메라 리허설, 연습 → 레슨)의 메인 카드엔 길안내가 필요 없음
        //  (이벤트의 출발지는 복귀 길안내용으로 첫 출발지까지 거슬러 올라가 있어서, 일정에 저장된 바로 앞 출발지로 봄)
        if (/^\[메인/.test(tt) && typeof samePlace === 'function') {
          try {
            const hs = nowEv.hqScheduleId ? (window.hqStore?.getSchedules?.() || []).find(x => x && x.id === nowEv.hqScheduleId) : null;
            const d = hs && hs.departure && typeof hs.departure === 'object' ? hs.departure : null;
            if (d && samePlace(`${d.address || ''} ${d.place || ''}`, `${hs.locationAddress || ''} ${hs.location || ''}`)) dest = '';
          } catch (e) { }
        }
        const nowWrapNoDrive = tt.includes('철수') && (/같은 장소|숙소 도착|탑승 완료|다음 일정으로/.test(tt) || (typeof samePlace === 'function' && samePlace(`${nowEv.departureAddress || ''} ${nowEv.departurePlace || ''}`, `${nowEv.locationAddress || ''} ${nowEv.location || ''}`)));
        const isDrive = !nowWrapNoDrive && nowEv.stepCategory !== 'rest' && !/^\[(대기|식사|기상)/.test(tt) && (tt.includes('출발') || tt.includes('이동') || tt.includes('픽업') || tt.includes('철수') || nowEv.moving === true);
        const canAct = nowEv.isHQ && nowEv.hqScheduleId;
        // 12/05 (12/04 점검 R25): 이동 카드에 탈 차와 번호판 — 본사가 차를 바꿔도 주차장에서 바로 찾게
        let vehLine = '';
        if (isDrive && nowEv.vehicleName) {
          try {
            const vs = (window.hqStore && window.hqStore.getVehicles ? window.hqStore.getVehicles() : []) || [];
            const v = Array.isArray(vs) ? vs.find(x => x && ((nowEv.vehicleId && x.id === nowEv.vehicleId) || x.name === nowEv.vehicleName)) : null;
            vehLine = nowEv.vehicleName + (v && v.number ? ` · ${v.number}` : '');
          } catch (e) { vehLine = nowEv.vehicleName; }
        }
        const nowDay = canAct ? Home._stepDay(nowEv.hqScheduleId, nowEv.timelineIdx) : 'today';
        let contact = null;
        try {
          const sch = window.hqStore?.getSchedules().find(s => s.id === nowEv.hqScheduleId);
          const ph = sch && (sch.contactPhone || sch.contact?.phone);
          if (ph) contact = { name: sch.contactName || sch.contact?.name || '현장 담당자', phone: String(ph) };
        } catch (e) { }
        const B = 'min-height:40px; border-radius:10px; font-size:14.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; border:0;';
        const idx = nowEv.timelineIdx;
        // 시간이 지났는데 아직 출발(이동중)·완료를 안 눌렀으면 빨간 'N분 지남'
        let lateMin = 0;
        try {
          const mm = /^(\d{1,2}):(\d{2})/.exec(String(nowEv.time || ''));
          if (mm && !nowEv.moving && !nowEv.forNextDay && nowDay !== 'future') {
            const base = new Date(this.selectedDate); base.setHours(+mm[1], +mm[2], 0, 0);
            base.setDate(base.getDate() + (nowEv.dayOffset || 0));
            lateMin = Math.floor((Date.now() - base.getTime()) / 60000);
            if (lateMin > 1440 || lateMin < 1) lateMin = 0;   // 하루 넘게 지난 기록만 표시 안 함 (오래 지난 앞 단계는 위에서 넘김)
          }
        } catch (e) { lateMin = 0; }
        let lateTxt = lateMin >= 60 ? `${Math.floor(lateMin / 60)}시간 ${lateMin % 60}분 지남` : `${lateMin}분 지남`;
        // 12-14: 끝난 [메인 일정]의 '지남'은 시작이 아니라 끝 시각부터 셈 (16:00에 끝난 리허설이 16:05에 '3시간 5분 지남'으로 나오던 것)
        try {
          if (lateMin && tag === '메인 일정' && !nowEv.dayOffset) {
            const sch0 = window.hqStore?.getSchedules().find(s => s.id === nowEv.hqScheduleId);
            const em0 = /^(\d{1,2}):(\d{2})/.exec(String((sch0 && sch0.endTime) || ''));
            const sm0 = /^(\d{1,2}):(\d{2})/.exec(String(nowEv.time || ''));
            if (em0 && sm0) {
              const end0 = new Date(this.selectedDate); end0.setHours(+em0[1], +em0[2], 0, 0);
              if (+em0[1] * 60 + +em0[2] <= +sm0[1] * 60 + +sm0[2]) end0.setDate(end0.getDate() + 1);
              const after0 = Math.floor((Date.now() - end0.getTime()) / 60000);
              if (after0 >= 1) {
                lateMin = after0;
                const endHm0 = `${String(em0[1]).padStart(2, '0')}:${em0[2]}`;
                lateTxt = `${endHm0} 끝 · ${after0 >= 60 ? `${Math.floor(after0 / 60)}시간 ${after0 % 60}분` : `${after0}분`} 지남`;
              }
            }
          }
        } catch (e) { }
        // 11/24: [메인 일정]이 시작~끝 사이면 '지남'이 아니라 '진행 중' + 'HH:MM 끝 · 다음 출발 HH:MM' 한 줄 (끝 시각이 지나면 원래대로 '지남')
        let inProg = null;
        try {
          // 자정 넘김 촬영을 전날 일정으로 보여 주는 중이면(12-19) 그것도 '진행 중'으로
          if (lateMin && tag === '메인 일정' && (nowDay === 'today' || this._overnightSch()?.id === nowEv.hqScheduleId) && !nowEv.dayOffset) {
            const sch = window.hqStore?.getSchedules().find(s => s.id === nowEv.hqScheduleId);
            const em = /^(\d{1,2}):(\d{2})/.exec(String((sch && sch.endTime) || ''));
            const sm = /^(\d{1,2}):(\d{2})/.exec(String(nowEv.time || ''));
            if (em && sm) {
              const endAt = new Date(this.selectedDate); endAt.setHours(+em[1], +em[2], 0, 0);
              if (+em[1] * 60 + +em[2] <= +sm[1] * 60 + +sm[2]) endAt.setDate(endAt.getDate() + 1);   // 자정 넘김
              if (Date.now() < endAt.getTime()) {
                const endHm = `${String(em[1]).padStart(2, '0')}:${em[2]}`;
                // 다음 출발 = 끝난 뒤의 첫 이동 단계 (다음 일정 출발·픽업 또는 오늘 남은 이동 단계)
                const after = uniqueEvents.slice(uniqueEvents.indexOf(nowEv) + 1);
                const nx = after.find(e => {
                  const t = plain(e);
                  if (e.done || e.forNextDay || e.dayOffset || e.stepCategory === 'rest' || /^\[(대기|식사|기상)/.test(t)) return false;
                  if (!(/^\[(픽업|현장 이동)/.test(t) || t.includes('출발'))) return false;
                  return evAt(e) > endAt.getTime();
                });
                inProg = { endHm, next: nx ? String(nx.time || '').slice(0, 5) : '' };
              }
            }
          }
        } catch (e) { inProg = null; }
        // 제목은 장소 이름만, 주소는 아래 줄로 — 안쪽 괄호(주소)만 빼요. '현장(MBC 상암 (서울 … 267))으로 출발'이 '현장 )으로 출발'로 깨지던 것 (12/05 실사용 점검)
        const shortName = String(name).replace(/\s*\((?=[^()]*\d)[^()]*\)/g, '').replace(/픽업(\s*\([^()]*\))?\s+픽업 및 출발/, '픽업$1 출발').replace(/\s{2,}/g, ' ').trim() || name;
        const SB = 'min-height:46px; border-radius:12px; font-size:14.5px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; font-family:inherit;';
        // 11/25: 내일 새벽 일정의 오늘 밤 단계는 '오늘 밤'으로 (예전 '내일 일정 · 23:35'는 내일 밤으로 읽혔음)
        //        제목 아래에 '내일 00:30 <일정> · 출발까지 N분' 한 줄
        const nightHr = parseInt(String(nowEv.time || ''), 10);
        const dayTag = nowEv.forNextDay ? (nightHr >= 18 || nowEv.dayOffset === 1 ? '오늘 밤 · ' : '오늘 · ') : nowEv.dayOffset === -1 ? '전날 ' : nowEv.dayOffset === 1 ? '다음날 ' : '';
        let nextDayLine = '';
        if (nowEv.forNextDay) {
          try {
            const hs = window.hqStore?.getSchedules().find(s => s.id === nowEv.hqScheduleId);
            if (hs) {
              const tl = Array.isArray(hs.timeline) ? hs.timeline : [];
              const offs = State.stepDayOffsets(tl, hs.startTime);
              const di = tl.findIndex(st => { const t = String((st && st.label) || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim(); return /^\[(픽업|현장 이동)/.test(t) || (/출발/.test(t) && !/^\[(기상|대기|식사)/.test(t)); });
              let left = '';
              const dm = di >= 0 ? /^(\d{1,2}):(\d{2})/.exec(String(tl[di].time || '')) : null;
              const dd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(hs.date || ''));
              if (dm && dd) {
                const at = new Date(+dd[1], +dd[2] - 1, +dd[3] + (offs[di] || 0), +dm[1], +dm[2], 0, 0);
                const mins = Math.ceil((at.getTime() - Date.now()) / 60000);
                if (mins > 0) left = ` · 출발까지 ${mins >= 60 ? `${Math.floor(mins / 60)}시간${mins % 60 ? ` ${mins % 60}분` : ''}` : `${mins}분`}`;
              }
              nextDayLine = `내일 ${String(hs.startTime || '').slice(0, 5)} ${hs.title || ''}${left}`.replace(/\s{2,}/g, ' ');
            }
          } catch (e) { nextDayLine = ''; }
        }
        // 12-19 (12/18 점검 적용): 이동 카드 한 줄 — 본사가 시각을 바꾼 뒤에도 '실제 07:26 출발'(대표 결정 ②),
        //   이동 중이면 '도착 목표 13:50 · 가요대전 리허설 14:00' (정체 중 휴게소·신호에서 연 매니저가 맞는지 바로 봄)
        let driveLine = '', driveLate = '';
        const others = canAct ? this._othersMgr(nowEv.hqScheduleId) : '';
        if (isDrive && canAct) {
          try {
            const hs0 = window.hqStore?.getSchedules().find(s => s.id === nowEv.hqScheduleId);
            const tl0 = hs0 && Array.isArray(hs0.timeline) ? hs0.timeline : [];
            const st0 = tl0[nowEv.timelineIdx], nx0 = tl0[nowEv.timelineIdx + 1];
            const hmOf = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
            const parts = [];
            const act = st0 && (st0.moving || st0.done) && st0.movingAtIso ? hmOf(st0.movingAtIso) : '';
            if (act && act !== String(st0.time || '').slice(0, 5)) parts.push(`실제 ${act} 출발`);
            if (nowEv.moving && nx0 && nx0.time) {
              const main = /^\[메인/.test(String(nx0.label || ''));
              const tgt = (main && (/분 전\((\d{1,2}:\d{2})\)/.exec(String(nx0.desc || '')) || [])[1]) || String(nx0.time).slice(0, 5);
              const nm0 = String(nx0.label || '').replace(/^\[[^\]]+\]\s*/, '').replace(/\s*\([^()]*\)\s*/g, ' ').trim().slice(0, 18);
              parts.push(`도착 목표 ${tgt}${main ? ` · ${nm0} ${String(nx0.time).slice(0, 5)}` : ''}`);
              // 12-24: 실제 출발 + 이동(+휴게소) 시간이 도착 목표를 넘거나, 이미 목표가 지났으면 '도착 예상 약 18:12 · 22분 늦음'
              const tm = /^(\d{1,2}):(\d{2})/.exec(tgt), at = Date.parse(st0.movingAtIso || '');
              if (tm && at) {
                const dsc = String(st0.desc || ''), mv = /이동 약 (\d+)분/.exec(dsc), rs = /휴게소 (\d+)분/.exec(dsc);
                const est = new Date(Math.max(Date.now(), mv ? at + (+mv[1] + (rs ? +rs[1] : 0)) * 60000 : 0));
                const lateBy = ((est.getHours() * 60 + est.getMinutes() - (+tm[1] * 60 + +tm[2])) % 1440 + 2160) % 1440 - 720;
                if (lateBy > 0) driveLate = `도착 예상 약 ${hmOf(est)} · ${lateBy >= 60 ? `${Math.floor(lateBy / 60)}시간${lateBy % 60 ? ` ${lateBy % 60}분` : ''}` : `${lateBy}분`} 늦음`;
              }
            }
            driveLine = parts.join(' · ');
          } catch (e) { driveLine = ''; driveLate = ''; }
        }
        // 12-17 점검: 이동 단계는 다음에 누를 버튼만 파랗게 — 출발 전엔 [출발], 이동중이면 [도착] (전엔 출발 전에도 [도착]이 파래서 습관적으로 도착을 누름)
        const ncActs = others ? `<div class="nc-acts"><div class="nc-wait">${esc(others)} 담당 일정이에요</div></div>` : canAct ? `<div class="nc-acts">
              ${nowDay === 'future' ? `<div class="nc-wait">일정 당일에 출발·도착을 누를 수 있어요</div>` : nowDay === 'past' ? `<button type="button" onclick="Home.setHQRouteStatus(${escJs(nowEv.hqScheduleId)}, ${idx}, '완료')" class="nc-btn pri" style="${SB}">완료</button>` : `
              ${isDrive ? `<button type="button" onclick="Home.setHQRouteStatus(${escJs(nowEv.hqScheduleId)}, ${idx}, '이동중')" class="nc-btn ${nowEv.moving ? 'moving' : 'pri'}" style="${SB}">${nowEv.moving ? '● 이동중' : '출발'}</button>` : ''}
              <button type="button" onclick="${isDrive ? `Home.arriveStep(${escJs(nowEv.hqScheduleId)}, ${idx}, ${escJs(name)})` : `Home.setHQRouteStatus(${escJs(nowEv.hqScheduleId)}, ${idx}, '완료')`}" class="nc-btn${isDrive && !nowEv.moving ? '' : ' pri'}" style="${SB}">${isDrive ? '도착' : '완료'}</button>
              `}
            </div>` : '';
        const ncNavs = dest ? `<div class="nc-navs">
              <button type="button" onclick="U.openNavigation(${escJs(dest)}, '', 'tmap')" class="nc-nav"><span class="nc-sq" style="background:#14161A"></span>티맵 길안내</button>
              <button type="button" onclick="U.openNavigation(${escJs(dest)}, '', 'kakao')" class="nc-nav"><span class="nc-sq" style="background:#FEE500; box-shadow:inset 0 0 0 1px #E5CF00"></span>카카오내비</button>
            </div>` : '';
        html += `
          <section class="now-card${lateMin ? ' late' : ''}${inProg ? ' in-prog' : ''}" aria-label="지금 할 일">
            <div class="nc-top">
              <span class="nc-kicker">지금 할 일 · ${esc(tag)}</span>
              ${lateMin ? `<span class="now-late">${esc(inProg ? '진행 중' : lateTxt)}</span>` : ''}
            </div>
            <div class="nc-main">
              <span class="nc-time">${dayTag ? `<small>${esc(dayTag)}</small>` : ''}${esc(nowEv.time || '')}</span>
              <span class="nc-info"><b class="nc-name">${esc(shortName)}</b>${nextDayLine ? `<span class="nc-nextday">${esc(nextDayLine)}</span>` : ''}${dest ? `<span class="nc-dest">${esc(dest)}</span>` : ''}${driveLine ? `<span class="nc-target" style="display:block; margin-top:4px; font-size:13.5px; font-weight:700; color:#3B45C4;">${esc(driveLine)}</span>` : ''}${driveLate ? `<span class="nc-latearr" style="display:block; margin-top:2px; font-size:14px; font-weight:800; color:#B42318;">${esc(driveLate)}</span>` : ''}${vehLine ? `<span class="nc-veh">🚗 ${esc(vehLine)}</span>` : ''}</span>
            </div>
            ${dest ? `<div data-venue="${esc(dest)}" data-venue-compact style="margin:-4px 0 0;"></div>` : ''}
            ${inProg ? `<div class="nc-endline">${esc(inProg.endHm)} 끝${inProg.next ? ` · 다음 출발 ${esc(inProg.next)}` : ''}</div>
            ${ncNavs}${ncActs}` : `${ncActs}${ncNavs}`}
            ${contact && !inProg ? `<div class="nc-contact"><a href="tel:${esc(contact.phone.replace(/[^0-9+]/g, ''))}" class="nc-tel">${esc(contact.name)} 전화 · ${esc(contact.phone)}</a>${window.DraftSheet && canAct ? `<button type="button" class="nc-tel nc-sms" onclick="DraftSheet.forSchedule(${escJs(nowEv.hqScheduleId)})">문자 초안</button>` : ''}</div>` : ''}
          </section>`;
        nowShown = nowEv;   // 카드가 다 만들어진 뒤에만 아래 목록에서 뺌
        if (prepShown) {
          const pp = prepShown, pAct = pp.isHQ && pp.hqScheduleId && nowDay !== 'future' && !this._othersMgr(pp.hqScheduleId);
          const pState = pp.done ? '완료' : evAt(pp) <= Date.now() ? '지남' : '';
          html += `<div class="home-note prep-fold" style="display:flex; align-items:center; gap:8px; margin-top:-6px; padding:8px 12px;">
            <span style="flex:1;">${pp._stale ? (() => { const sc = window.hqStore?.getSchedules().find(x => x.id === pp.hqScheduleId); return `${esc((sc && sc.title) || plain(pp))}${sc && sc.endTime ? ' · ' + esc(String(sc.endTime).slice(0, 5)) + ' 끝' : ''} · 완료 안 함`; })() : `기상·준비 ${esc(pp.time || '')}${pState ? ' · ' + pState : ''}`}</span>
            ${pAct ? `<button type="button" class="rs-btn" onclick="Home.setHQRouteStatus(${escJs(pp.hqScheduleId)}, ${pp.timelineIdx}, '완료')">완료</button>` : ''}
          </div>`;
        }
      }
    } catch (e) { console.warn('지금 할 일 카드 오류', e); prepShown = null; }

    // 이미 끝난 앞쪽 단계는 접어 두고(지우지 않음), 다음에 할 단계가 맨 위에 오게 한다
    const firstPending = uniqueEvents.findIndex(e => !e.done);
    const foldCount = firstPending > 0 ? firstPending : 0;
    const listStart = html.length;
    let foldEnd = -1;
    uniqueEvents.forEach((ev, idx) => {
      if (idx === foldCount && foldCount > 0) foldEnd = html.length;
      if (ev === nowShown || (nowShown && ev === prepShown)) return;   // 위 카드(와 접힌 한 줄)와 같은 단계는 한 번만
      const isLast = idx === uniqueEvents.length - 1 || (idx === uniqueEvents.length - 2 && uniqueEvents[uniqueEvents.length - 1] === nowShown);
      const isDone = ev.done || false;
      const isHQ = ev.isHQ;
      
      // 이동중: 단계별 개별 상태 (ev.moving) 사용 — 전체 일정 상태 아님
      const isMoving = (ev.moving === true) && !isDone;

      let dotBg = isDone ? '#10b981' : isMoving ? '#f59e0b' : '#3B45C4';
      let cardBorder = isDone ? 'border-left: 4px solid #10b981;' : isMoving ? 'border-left: 4px solid #f59e0b;' : 'border-left: 4px solid #3B45C4;';

      // 운전/이동 단계 여부 판별 (체류/스타일링/메인 행사 단계에서는 네비 버튼 숨김)
      const titleText = (ev.title || '');
      const isStayStep = ev.stepCategory === 'rest' || /^\[(대기|식사|기상)/.test(titleText) || titleText.includes('도착 및 스타일링') || titleText.includes('스타일링') || titleText.includes('[메인 일정]') || titleText.includes('녹음') || titleText.includes('레슨');
      // 끝 단계인데 운전할 일이 없는 경우(같은 장소 대기·숙소 도착·탑승 완료·다음 일정 준비, 출발지가 곧 현장)는 길안내 버튼 없음 (12-14)
      const wrapNoDrive = titleText.includes('철수') && (/같은 장소|숙소 도착|탑승 완료|다음 일정으로/.test(titleText)
        || (typeof samePlace === 'function' && samePlace(`${ev.departureAddress || ''} ${ev.departurePlace || ''}`, `${ev.locationAddress || ''} ${ev.location || ''}`)));
      const isDriveStep = !isStayStep && !wrapNoDrive && (titleText.includes('출발') || titleText.includes('이동') || titleText.includes('픽업') || titleText.includes('철수') || ev.moving === true);

      // 목적지 추정 (길안내용)
      let destinationTarget = '';
      if (titleText.includes('숙소 픽업') || titleText.includes('픽업 및 출발')) {
        destinationTarget = ev.shopAddress || ev.shopName || ev.locationAddress || ev.location || '';
      } else if (titleText.includes('현장') || titleText.includes('이동 출발')) {
        destinationTarget = ev.locationAddress || ev.location || ev.title.replace(/.*현장\(/, '').replace(/\).*/, '') || '행사장';
      } else if (titleText.includes('복귀') || titleText.includes('철수')) {
        destinationTarget = ev.departureAddress || ev.departurePlace || '숙소';
      } else {
        destinationTarget = ev.locationAddress || ev.location || ev.title;
      }

      // 1. 타이틀 및 태그 스마트 분류 사전 처리
      let rawTitle = (ev.title || '').trim();
      const cleanTitle = rawTitle.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '').trim()
        // 제목에는 장소 이름만: 괄호 속 '주소'(…로 13, …동 824-1, …구 …)만 빼고 '(1회차)'·'(2부)' 같은 구분은 남김,
        // '픽업 … 픽업 및 출발'처럼 겹친 말은 한 번만
        .replace(/\s*\((?=[^()]*\d)(?=[^()]*(?:[가-힣](?:로|길|동|읍|면|리|가)\s*\d|\d+-\d+|번지|[가-힣](?:시|구|군)\s))[^()]*\)/g, '').replace(/픽업(\s*\([^()]*\))?\s+픽업 및 출발/, '픽업$1 출발').replace(/\s{2,}/g, ' ').trim();
      
      const getLineIcon = (type) => {
        const strokeStyle = 'width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle;"';
        if (type === 'shop') return `<svg ${strokeStyle}><path d="m14 4 6 6-9 9H5v-6l9-9z"/><path d="M18 8l-2-2"/></svg>`;
        if (type === 'car') return `<svg ${strokeStyle}><path d="M5 11l2-6h10l2 6"/><rect x="3" y="11" width="18" height="8" rx="2"/><circle cx="7.5" cy="15.5" r="1.5"/><circle cx="16.5" cy="15.5" r="1.5"/></svg>`;
        if (type === 'main') return `<svg ${strokeStyle}><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9"/></svg>`;
        if (type === 'finish') return `<svg ${strokeStyle}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`;
        if (type === 'rest') return `<svg ${strokeStyle}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
        return `<svg ${strokeStyle}><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
      };

      let tag = '';
      let restText = cleanTitle;
      let badgeStyle = 'background:#f1f5f9; color:#475569; border:1px solid #cbd5e1;';
      let iconType = 'info';

      const bracketMatch = cleanTitle.match(/^\[([^\]]+)\]\s*(.*)$/);
      if (bracketMatch) {
        tag = bracketMatch[1];
        restText = bracketMatch[2] || '';
      }

      const lowerText = cleanTitle.toLowerCase();
      if (tag.includes('헤어') || tag.includes('메이크업') || lowerText.includes('도착 및 스타일링') || lowerText.includes('헤메') || lowerText.includes('스타일링')) {
        tag = '헤어·메이크업';
        badgeStyle = 'background:rgba(139, 92, 246, 0.15); color:#7c3aed; border:1px solid rgba(139, 92, 246, 0.35);';
        iconType = 'shop';
        restText = restText.replace(/^\[?헤어[\/·]메이크업\]?\s*/, '');
      } else if (tag.includes('픽업') || lowerText.includes('픽업 및 출발')) {
        tag = '픽업 출발';
        badgeStyle = 'background:rgba(59, 130, 246, 0.15); color:#2563eb; border:1px solid rgba(59, 130, 246, 0.35);';
        iconType = 'car';
        restText = restText.replace(/^\[?픽업 출발\]?\s*/, '');
      } else if (ev.stepCategory !== 'rest' && !/^(대기|식사)/.test(tag) && (tag.includes('이동') || tag.includes('출발') || lowerText.includes('이동 출발') || lowerText.includes('출발 및 이동'))) {
        tag = '현장 이동';
        badgeStyle = 'background:rgba(59, 130, 246, 0.15); color:#2563eb; border:1px solid rgba(59, 130, 246, 0.35);';
        iconType = 'car';
        restText = restText.replace(/^\[?현장 이동\]?\s*/, '');
      } else if (tag.includes('철수') || tag.includes('복귀') || lowerText.includes('철수') || lowerText.includes('복귀 이동')) {
        tag = '현장 철수';
        badgeStyle = 'background:rgba(16, 185, 129, 0.15); color:#059669; border:1px solid rgba(16, 185, 129, 0.35);';
        iconType = 'finish';
        restText = restText.replace(/^\[?현장 철수\]?\s*/, '');
      } else if (tag.includes('휴식') || tag.includes('식사') || tag.includes('대기') || lowerText.includes('대기/휴식') || lowerText.includes('식사 및 이동')) {
        tag = '대기·휴식';
        badgeStyle = 'background:rgba(245, 158, 11, 0.15); color:#d97706; border:1px solid rgba(245, 158, 11, 0.35);';
        iconType = 'rest';
        restText = restText.replace(/^\[?(대기\/휴식|식사\/정비|대기·휴식)\]?\s*/, '');
      } else if (tag.includes('메인') || lowerText.includes('메인 일정') || lowerText.includes('방송') || lowerText.includes('공연') || lowerText.includes('촬영')) {
        tag = '메인 일정';
        badgeStyle = 'background:rgba(59, 69, 196, 0.2); color:#3B45C4; border:1px solid rgba(59, 69, 196, 0.4);';
        iconType = 'main';
        restText = restText.replace(/^\[?메인 일정\]?\s*/, '');
      }
      if (!tag) tag = '일정';

      // 설명 줄 (이동 단계는 '이동 약 N분 + 버퍼' 형식으로)
      let descLine = '';
      if (ev.desc) {
        let cleanDesc = ev.desc;
        if (isDriveStep) {
          cleanDesc = cleanDesc.replace(/담당:\s*[^()]+\s*\(/g, '(').replace(/배차:\s*[^()]+\s*\(/g, '(').trim();
          const travelMatch = cleanDesc.match(/이동\s*약\s*(\d+)분/);
          const bufferMatch = cleanDesc.match(/버퍼\s*(\d+)분/);
          const restMatch = cleanDesc.match(/휴게소\s*(\d+)분/);
          if (travelMatch) {
            const tMin = parseInt(travelMatch[1], 10) || 0;
            const bMin = bufferMatch ? parseInt(bufferMatch[1], 10) : 0;
            const basis = (cleanDesc.match(/·\s*([^·]+?)\)\s*$/) || [])[1];
            cleanDesc = `이동 약 ${typeof fmtMinKo === 'function' ? fmtMinKo(tMin) : tMin + '분'}${bMin > 0 ? ` + 버퍼 ${bMin}분` : ''}${restMatch ? ` + 휴게소 ${restMatch[1]}분` : ''}${basis ? ' · ' + basis.trim().replace(/^.*도착 기준 교통 예측$/, '그날 교통 예측') : ''}`;
          }
        }
        descLine = cleanDesc;
      }
      const venuePlace = titleText.includes('[메인 일정]') ? (ev.locationAddress || ev.location || '')
        : (titleText.includes('헤어') || titleText.includes('메이크업')) ? (ev.shopAddress || ev.shopName || '') : '';
      const dayState = isHQ && ev.hqScheduleId ? Home._stepDay(ev.hqScheduleId, ev.timelineIdx) : 'today';
      // 12-19 (12/18 점검): 일정 사이 '휴식·대기' 칸은 끝난 단계가 아니라 안내 — 아침부터 취소선으로 보여 쉬는 시간이 없어진 것처럼 읽히던 것
      const stCls = isDone && ev.stepCategory !== 'rest' ? 'done' : isMoving ? 'moving' : iconType === 'main' ? 'main' : '';
      // [메인 일정] 단계에 작은 [공유] (메이크업·스타일리스트에게 링크 — 상세를 안 열어도 2번 만에)
      let canShare = false;
      try {
        if (iconType === 'main' && ev.hqScheduleId && !ev.isSecretHidden && window.ScheduleShare && (isHQ || (typeof Plan !== 'undefined' && Plan.isIndie()))) {
          const shSch = (window.hqStore?.getSchedules?.() || []).find(s => s.id === ev.hqScheduleId);
          canShare = !!shSch && !shSch.isSecret;
        }
      } catch (e) { canShare = false; }
      const stepOthers = isHQ && ev.hqScheduleId ? this._othersMgr(ev.hqScheduleId) : '';
      html += `
        <div id="route-step-${esc(ev.hqScheduleId || '')}-${esc(ev.timelineIdx ?? idx)}" class="rs${ev._day === 'past' ? ' step-past' : ''} ${stCls}">
          <div class="rs-time">
            <b>${esc(ev.time)}</b>
            ${ev.forNextDay ? '<small>내일 일정</small>' : ev.dayOffset === -1 ? '<small>전날</small>' : ev.dayOffset === 1 ? '<small>다음날</small>' : ''}
          </div>
          <div class="rs-rail" aria-hidden="true"><span class="rs-dot"></span>${!isLast ? '<span class="rs-line"></span>' : ''}</div>
          <div class="rs-body">
            <div class="rs-head">
              <span class="rs-tag">${esc(tag)}</span>
              ${isDone && ev.doneAt ? `<span class="rs-done">${esc(ev.doneAt)} 완료</span>` : isMoving ? '<span class="rs-moving">이동 중</span>' : ''}
            </div>
            <div class="rs-title">${esc(restText || cleanTitle)}</div>
            ${descLine ? `<div class="rs-desc">${esc(descLine)}</div>` : ''}
            ${venuePlace && !ev.isSecretHidden ? `<div data-venue="${esc(venuePlace)}"></div>` : ''}
            ${(isHQ && ev.hqScheduleId) || isDriveStep || canShare ? `<div class="rs-acts">
              ${isHQ && ev.hqScheduleId && dayState === 'future' ? '<span class="rs-wait">당일에 표시</span>' : ''}
              ${stepOthers && dayState !== 'future' ? `<span class="rs-wait">${esc(stepOthers)} 담당</span>` : isHQ && ev.hqScheduleId && dayState !== 'future' ? `
                ${isDriveStep && dayState === 'today' ? `<button type="button" class="rs-btn${isMoving ? ' on-move' : ''}" onclick="Home.setHQRouteStatus(${escJs(ev.hqScheduleId)}, ${ev.timelineIdx}, '이동중')">${isMoving ? '● 이동중' : '출발'}</button>` : ''}
                <button type="button" class="rs-btn${isDone ? ' on-done' : ''}" onclick="Home.setHQRouteStatus(${escJs(ev.hqScheduleId)}, ${ev.timelineIdx}, '완료')">${isDriveStep && !isDone ? '도착' : '완료'}</button>` : ''}
              ${isDriveStep ? `<span class="rs-navs">
                <button type="button" class="rs-btn ghost" onclick="U.openNavigation(${escJs(destinationTarget)}, '', 'tmap')" title="티맵 길안내">티맵</button>
                <button type="button" class="rs-btn ghost" onclick="U.openNavigation(${escJs(destinationTarget)}, '', 'kakao')" title="카카오내비 길안내">카카오</button>
              </span>` : ''}
              ${canShare ? `<button type="button" class="rs-btn ghost rs-share" onclick="event.stopPropagation(); ScheduleShare.open(${escJs(ev.hqScheduleId)})" title="메이크업·스타일리스트에게 일정 공유">공유</button>` : ''}
            </div>` : ''}
          </div>
        </div>
      `;
    });

    if (foldCount > 0 && foldEnd > listStart) {
      const doneHtml = html.slice(listStart, foldEnd);
      const open = !!this._showDoneSteps;
      const realDone = uniqueEvents.slice(0, foldCount).filter(e => e.stepCategory !== 'rest').length || foldCount;
      html = html.slice(0, listStart) + `
        <button type="button" class="rs-fold" onclick="Home._showDoneSteps=!Home._showDoneSteps; Home.updateRightTimeline ? Home.updateRightTimeline() : Home.render();">
          <span class="rs-fold-dot" aria-hidden="true"></span>
          <span style="flex:1;">완료된 단계 ${realDone}개</span>
          <span class="rs-fold-more">${open ? '접기' : '보기'}</span>
        </button>
        <div style="${open ? '' : 'display:none;'}">${doneHtml}</div>` + html.slice(foldEnd);
    }

    html += '</div>';
    return html;
  },

  // 지금 할 일 카드의 [도착]: 단계 완료 + 본사에 도착 보고(로드톡 → 본사 푸시)
  // ── "확인했습니다" 카드 ──
  // ── 알림 켜기 안내: 알림을 받는 매니저가 없으면 출발·변경 알림이 아무에게도 안 감 ──
  renderPushCard() {
    setTimeout(() => this.fillPushCard(), 0);
    return '<div id="home-push-card"></div>';
  },
  async fillPushCard() {
    const box = document.getElementById('home-push-card');
    if (!box) return;
    box.innerHTML = '';
    try {
      // 아이폰·안드로이드 앱은 앱이 직접 알림을 예약하므로 안내 불필요
      if (window.webkit?.messageHandlers?.roadplanner || window.RoadPlannerAndroid) return;
      if (!window.SupabaseClient?.currentUser || !window.Chat?.pushState) return;
      const indie = typeof Plan !== 'undefined' && Plan.isIndie();
      try { if (Date.now() - Number(localStorage.getItem('rp_push_card_later') || 0) < 3 * 86400e3) return; } catch (e) { }
      const st = await window.Chat.pushState();
      const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
      const standalone = window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
      let body = '', btn = '';
      if (st === 'off') {
        body = indie ? '기상·출발 15분 전 알림을 앱을 닫아도 알려 드려요.' : '출발 15분 전·본사 일정 변경·로드톡 메시지를 앱을 닫아도 알려 드려요.';
        btn = '<button type="button" onclick="Home.enablePushFromCard(this)" style="flex:1; min-height:42px; border:0; border-radius:10px; background:#3B45C4; color:#fff; font-size:15px; font-weight:800;">알림 켜기</button>';
      } else if (st === 'unsupported' && ios && !standalone) {
        body = '아이폰은 사파리 아래쪽 <b>공유 버튼 → 홈 화면에 추가</b>로 설치한 뒤, 그 앱에서 알림을 켤 수 있어요.';
      } else if (st === 'denied') {
        body = '알림이 막혀 있어요. 휴대폰 <b>설정 → 알림</b>에서 이 앱(또는 브라우저)의 알림을 허용해 주세요.';
      } else return;
      // 차 길안내 홍보 줄이 같이 있으면 한 줄로 접어 '지금 할 일'이 첫 화면에 보이게 (실사용 점검 E)
      const promo = document.querySelector('.an-promo');
      if (promo && !this._setupOpen) {
        promo.style.display = 'none';
        box.innerHTML = `<button type="button" class="setup-row" onclick="Home.openSetupRow()"><span>🔔 설정할 것 2개 <small>알림 · 차 길안내</small></span><span aria-hidden="true">›</span></button>`;
        return;
      }
      if (promo) promo.style.display = '';
      box.innerHTML = `
        <div style="background:#EEF0FD; border:1.5px solid #D5D9F7; border-radius:14px; padding:12px 14px; margin:0 0 12px;">
          <div style="font-size:15px; font-weight:800; color:#312e81;">🔔 알림을 켜 주세요</div>
          <div style="font-size:13.5px; color:#2B338F; margin-top:4px; line-height:1.5; word-break:keep-all;">${body}</div>
          <div style="display:flex; gap:8px; margin-top:10px;">
            ${btn}
            <button type="button" onclick="Home.laterPushCard()" style="${btn ? 'width:88px;' : 'flex:1;'} min-height:42px; border:1px solid #D5D9F7; border-radius:10px; background:#fff; color:#2B338F; font-size:14px; font-weight:700;">나중에</button>
          </div>
        </div>`;
    } catch (e) { box.innerHTML = ''; }
  },
  openSetupRow() { this._setupOpen = true; this.fillPushCard(); },
  async enablePushFromCard(btn) {
    if (btn) { btn.disabled = true; btn.textContent = '켜는 중…'; }
    await window.Chat?.enablePush?.();
    this.fillPushCard();
  },
  laterPushCard() {
    try { localStorage.setItem('rp_push_card_later', String(Date.now())); } catch (e) { }
    const box = document.getElementById('home-push-card'); if (box) box.innerHTML = '';
    document.querySelectorAll('.an-promo').forEach(el => { el.style.display = ''; });
  },

  // ── 오늘 일정을 본사가 고쳤으면 한 줄 띠 (서버 로그인 없이도): '본사 변경 08:42 · 시작 11:00→10:30 · 출발 09:32→09:02'
  //  누르면 이 기기에서 본 것으로 표시 + 일정 기록에 '[변경 확인] 08:45' (ackOf = 그 변경 기록 → 본사 확인 요청도 같이 풀림)
  _CHG_SEEN: 'rp_chg_seen',
  _chgSeen() { try { const v = JSON.parse(localStorage.getItem(this._CHG_SEEN) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
  _todayChanges() {
    const st = window.hqStore;
    if (!st || !st.getSchedules) return [];
    const t = new Date();
    const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    const seen = this._chgSeen();
    const toMin = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
    const hm = (n) => `${String(Math.floor(((n % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((n % 60) + 60) % 60).padStart(2, '0')}`;
    const out = [];
    (st.getSchedules() || []).forEach(s => {
      if (!s || s.date !== today || ['취소', 'cancelled'].includes(s.status) || !this._passFilter(s)) return;
      const logs = Array.isArray(s.statusLogs) ? s.statusLogs : [];
      const log = logs[0];   // 가장 최근 기록이 본사의 일정 수정일 때만
      if (!log || !log.id || !/^\[일정 수정\]/.test(log.label || '') || !(log.ack || /\(본사\)\s*$/.test(log.managerName || ''))) return;
      if (seen.includes(log.id)) return;
      let detail = String(log.label).replace(/^\[[^\]]+\]\s*/, '');
      const sm = /시작\s*(\d{1,2}:\d{2})\s*→\s*(\d{1,2}:\d{2})/.exec(detail);
      if (sm && !/출발\s*\d/.test(detail)) {
        // 기록에 출발이 없으면 지금 동선의 첫 출발(픽업·현장 이동)에서 바뀐 만큼 거꾸로 계산
        const tl = Array.isArray(s.timeline) ? s.timeline : [];
        const dep = tl.find(x => x && x.time && /^\[(픽업|현장 이동)/.test(String(x.label || '')));
        const delta = toMin(sm[2]) - toMin(sm[1]);
        if (dep && Number.isFinite(delta) && delta) detail += ` · 출발 ${hm(toMin(dep.time) - delta)}→${String(dep.time).slice(0, 5)}`;
      }
      out.push({ s, log, detail: s.isSecret ? '비공개 일정 시간 변경' : detail });
    });
    return out;
  },
  renderChangeBand() {
    try {
      const list = this._todayChanges();
      if (!list.length) return { html: '', ids: [] };
      const html = list.slice(0, 3).map(x => `<button type="button" class="home-note chg-band" onclick="Home.seeChange(${escJs(x.s.id)}, ${escJs(x.log.id)}, this)" style="display:flex; align-items:center; gap:8px; width:100%; text-align:left; font:inherit; font-size:14px; font-weight:700; color:#9a3412; background:#fff7ed; border-color:#fed7aa; cursor:pointer; margin-bottom:10px;">
          <span style="flex:1; line-height:1.4; word-break:keep-all;">본사 변경 ${esc(x.log.time || '')} · ${esc(x.detail)}</span>
          <span style="flex-shrink:0; font-size:13px; color:#3B45C4;">확인</span>
        </button>`).join('');
      return { html, ids: list.map(x => x.log.id) };
    } catch (e) { console.warn('변경 띠 표시 실패', e); return { html: '', ids: [] }; }
  },
  async seeChange(schId, logId, btn) {
    if (btn) btn.disabled = true;
    try { const v = this._chgSeen().filter(x => x !== logId).concat([logId]).slice(-50); localStorage.setItem(this._CHG_SEEN, JSON.stringify(v)); } catch (e) { }
    try {
      const n = new Date();
      await window.hqStore.addStatusLog(schId, {
        label: `[변경 확인] ${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`,
        ackOf: logId, byId: window.SupabaseClient?.currentUser?.id || null,
        managerName: localStorage.getItem('bp_user_name') || '담당 매니저'
      });
      U.toast('변경 내용을 확인했어요.');
    } catch (e) { U.toast(e?.localSaved ? '확인을 저장했어요. 연결되면 본사에 전달돼요.' : '확인을 이 기기에 남겼어요.'); }
    this.render && this.render();
  },

  renderAckCards(skipLogIds) {
    try {
      const me = window.SupabaseClient?.currentUser?.id;
      const skip = Array.isArray(skipLogIds) ? skipLogIds : [];
      const list = (me && window.hqStore?.getPendingAcks ? window.hqStore.getPendingAcks(me) : []).filter(s => !skip.includes(window.hqStore.ackState(s)?.request?.id));
      if (!list.length) return '';
      const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
      const cards = list.slice(0, 5).map(s => {
        const st = window.hqStore.ackState(s);
        const d = new Date(s.date + 'T00:00:00');
        const when = (isNaN(d) ? s.date : `${d.getMonth() + 1}/${d.getDate()}(${DAYS[d.getDay()]})`) + (s.startTime ? ' ' + s.startTime : '');
        const isNew = /^\[일정 등록\]/.test(st.request.label || '');
        const cancel = ['취소', 'cancelled'].includes(s.status);
        const tag = cancel ? '일정 취소' : isNew ? '새 일정' : '일정 변경';
        const detail = isNew ? (s.location || '') : String(st.request.label || '').replace(/^\[[^\]]+\]\s*/, '');
        const title = s.isSecret ? '🔒 비공개 일정' : `${s.artistName ? s.artistName + ' · ' : ''}${s.title || '일정'}`;
        return `
          <div style="background:#fff; border:1.5px solid ${cancel ? '#fecaca' : '#fdba74'}; border-radius:14px; padding:12px 14px; margin-bottom:8px;">
            <div style="display:flex; align-items:center; gap:6px; font-size:12.5px; font-weight:800; color:${cancel ? '#dc2626' : '#c2410c'};">
              <span style="background:${cancel ? '#fee2e2' : '#ffedd5'}; padding:2px 8px; border-radius:6px;">${tag}</span>
              <span style="color:#5B616E; font-weight:700;">${esc(when)}</span>
            </div>
            <div style="font-size:15.5px; font-weight:800; color:#14161A; margin-top:6px; line-height:1.35;">${esc(title)}</div>
            ${detail && !s.isSecret ? `<div style="font-size:13.5px; color:#475569; margin-top:4px; line-height:1.45; word-break:keep-all;">${esc(detail)}</div>` : ''}
            <button type="button" onclick="Home.ackSchedule(${escJs(s.id)}, this)" style="margin-top:10px; width:100%; min-height:42px; border:0; border-radius:10px; background:#3B45C4; color:#fff; font-size:15px; font-weight:800; cursor:pointer;">확인했습니다</button>
          </div>`;
      }).join('');
      return `
        <div style="margin:0 0 12px;">
          <div style="font-size:14px; font-weight:800; color:#14161A; margin:0 2px 8px; display:flex; align-items:center; gap:6px;">📢 본사 변경 확인 <span style="background:#f97316; color:#fff; font-size:12px; padding:1px 8px; border-radius:999px;">${list.length}</span></div>
          ${list.length >= 2 ? `<button type="button" class="ack-all" onclick="Home.ackAll(this)" style="width:100%; min-height:46px; margin:0 0 8px; border:0; border-radius:12px; background:#14161A; color:#fff; font-size:15px; font-weight:800; cursor:pointer;">모두 확인했습니다 (${list.length}건)</button>` : ''}
          ${cards}
          ${list.length > 5 ? `<div style="font-size:12.5px; color:#5B616E; text-align:center;">외 ${list.length - 5}건</div>` : ''}
        </div>`;
    } catch (e) { console.warn('확인 카드 표시 실패', e); return ''; }
  },

  async ackSchedule(id, btn) {
    if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
    try {
      await window.hqStore.ackSchedule(id);
      U.toast('본사에 확인을 보냈어요.');
      U.haptic && U.haptic();
    } catch (e) {
      U.toast(e?.localSaved ? '확인을 저장했어요. 연결되면 본사에 전달돼요.' : '확인을 보내지 못했어요. 다시 눌러 주세요.');
    }
    this.render && this.render();
  },

  // ── 겹치는 일정 → 본사에 조정 요청 (요청함 → 본사 확인 중 → 조정됨) ──
  //  같은 날 내 일정 중, 앞 일정이 끝나기 전에 다음 일정 첫 출발(픽업·현장 이동)이 잡힌 것
  _overlaps(date) {
    const me = window.SupabaseClient?.currentUser?.id;
    const st = window.hqStore;
    if (!me || !st || !st.getSchedules) return [];
    const toMin = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
    const mine = st.getSchedules().filter(s => s && s.date === date && s.managerId === me && !['취소', 'cancelled'].includes(s.status))
      .sort((a, b) => toMin(a.startTime) - toMin(b.startTime));
    const out = [];
    for (let i = 1; i < mine.length; i++) {
      const b = mine[i];
      const tl = Array.isArray(b.timeline) ? b.timeline : [];
      const offs = State.stepDayOffsets ? State.stepDayOffsets(tl, b.startTime) : [];
      const fi = tl.findIndex((x, k) => x && /^\[(픽업|현장 이동)/.test(x.label || '') && !(offs[k] < 0) && x.time);
      const dep = fi >= 0 ? toMin(tl[fi].time) : toMin(b.startTime);
      // 바로 앞이 아니라 앞의 모든 일정 중 가장 늦게 끝나는 것
      const prev = mine.slice(0, i).filter(a => toMin(a.endTime) > toMin(a.startTime)).sort((x, y) => toMin(y.endTime) - toMin(x.endTime))[0];
      if (prev && Number.isFinite(dep) && toMin(prev.endTime) > dep) out.push({ a: prev, b, dep: fi >= 0 ? tl[fi].time : b.startTime, over: toMin(prev.endTime) - dep });
    }
    return out;
  },
  renderAdjustCards() {
    try {
      if (typeof Plan !== 'undefined' && Plan.isIndie && Plan.isIndie()) return '';
      const d = this.selectedDate || new Date();
      const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (date < (() => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; })()) return '';
      const st = window.hqStore;
      const nm = (s) => s.isSecret ? '비공개 일정' : `${s.artistName ? String(s.artistName).replace(/\s*\([^)]*\)\s*$/, '') + ' ' : ''}${s.title || '일정'}`;
      const list = this._overlaps(date);
      const busy = new Set(list.map(x => x.b.id));
      let html = list.map(x => {
        const a = st.adjustState ? st.adjustState(x.b) : null;
        const stage = a ? a.stage : '';
        const right = stage === 'seen' ? `<span class="adj-stage seen">✓ ${esc(String(a.seen.managerName || '본사').replace(/\s*\(본사\)$/, ''))} 확인 중</span>`
          : stage === 'asked' ? '<span class="adj-stage">조정 요청함 · 본사 확인 기다리는 중</span>'
          : `<button type="button" class="adj-btn" onclick="Home.askAdjust(${escJs(x.b.id)}, ${escJs(x.a.id)}, this)">본사에 조정 요청</button>`;
        return `<div class="adj-card">
          <div class="adj-k">⚠️ 일정이 ${x.over}분 겹쳐요</div>
          <div class="adj-l"><b>${esc(nm(x.a))}</b> ~${esc(String(x.a.endTime).slice(0, 5))} 끝</div>
          <div class="adj-l"><b>${esc(nm(x.b))}</b> ${esc(x.dep)} 출발</div>
          ${right}
        </div>`;
      }).join('');
      // 요청했는데 이제 겹치지 않음 → 조정됨
      (st.getSchedules() || []).filter(s => s.date === date && !busy.has(s.id) && !['취소', 'cancelled'].includes(s.status) && s.managerId === window.SupabaseClient?.currentUser?.id && st.adjustState && st.adjustState(s)).forEach(s => {
        html += `<div class="adj-card done"><div class="adj-k">✓ 조정됨</div><div class="adj-l"><b>${esc(nm(s))}</b> 이제 겹치지 않아요</div></div>`;
      });
      return html ? `<div class="adj-wrap">${html}</div>` : '';
    } catch (e) { return ''; }
  },
  async askAdjust(bId, aId, btn) {
    const st = window.hqStore;
    const all = st.getSchedules();
    const a = all.find(s => s.id === aId), b = all.find(s => s.id === bId);
    if (!a || !b) return;
    const x = this._overlaps(b.date).find(o => o.b.id === bId) || { dep: b.startTime, over: 0 };
    const nm = (s) => s.isSecret ? '비공개 일정' : `${s.artistName ? String(s.artistName).replace(/\s*\([^)]*\)\s*$/, '') + ' ' : ''}${s.title || '일정'}`;
    const text = `앞 일정(${nm(a)} ~${String(a.endTime).slice(0, 5)})이 끝나기 전에 ${x.dep} 출발이에요 · ${x.over}분 겹침`;
    if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
    try {
      await st.requestAdjust(bId, text);
      try { if (window.Chat && Chat.available && Chat.available() && !Chat.isHq()) await Chat.sendNotice({ title: '🔁 일정 조정 요청', content: `${b.date.slice(5).replace('-', '/')} ${nm(b)}\n${text}` }); } catch (e) { }
      U.toast('본사에 조정 요청을 보냈어요.');
    } catch (e) { U.toast(e?.localSaved ? '요청을 저장했어요. 연결되면 본사에 전달돼요.' : '보내지 못했어요. 다시 눌러 주세요.'); }
    this.render && this.render();
  },

  // 여러 건을 한 번에 '확인했습니다' (밤에 내일 일정 변경을 한 번에 확인)
  async ackAll(btn) {
    const me = window.SupabaseClient?.currentUser?.id;
    const list = me && window.hqStore?.getPendingAcks ? window.hqStore.getPendingAcks(me) : [];
    if (!list.length) return;
    if (btn) { btn.disabled = true; btn.textContent = `보내는 중… (0/${list.length})`; }
    let ok = 0, saved = 0;
    for (const s of list) {
      try { await window.hqStore.ackSchedule(s.id); ok++; } catch (e) { if (e?.localSaved) saved++; }
      if (btn) btn.textContent = `보내는 중… (${ok + saved}/${list.length})`;
    }
    U.toast(ok + saved === list.length ? (saved ? `${list.length}건 확인을 저장했어요. 연결되면 본사에 전달돼요.` : `${list.length}건 모두 본사에 확인을 보냈어요.`) : `${ok + saved}건 보냈어요. 나머지는 다시 눌러 주세요.`);
    U.haptic && U.haptic();
    this.render && this.render();
  },

  async arriveStep(hqId, stepIdx, name) {
    this.setHQRouteStatus(hqId, stepIdx, '완료');
    try {
      if (!window.Chat || !window.Chat.available() || window.Chat.isHq()) return;
      const now = new Date();
      const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      let artist = '';
      try { artist = (window.hqStore.getSchedules().find(s => s.id === hqId) || {}).artistName || ''; } catch (e) { }
      await window.Chat.sendNotice({ title: '도착 보고', content: `${name}${artist ? ' · ' + artist : ''} (${hm} 도착)` });
      U.toast('📍 본사에 도착 보고를 보냈어요.');
    } catch (e) { U.toast('도착은 기록됐지만 본사 알림은 보내지 못했어요.'); }
  },

  // 12-19 (12/18 점검): 하루 끝 화면에 내일 첫 출발 한 줄 — 밤 11시 퇴근하는 매니저가 날짜를 다시 누르지 않고 내일 기상·출발을 봄
  //   '내일 12/25(금) · 기상 07:48 · 08:48 숙소 출발 → 청담 샵' + 둘째 줄 '13:00 가요대전 2일차 리허설'
  _tomorrowLine() {
    try {
      const sel = this.selectedDate || new Date();
      const t = new Date(sel.getFullYear(), sel.getMonth(), sel.getDate() + 1);
      const all = (window.hqStore && window.hqStore.getSchedules ? window.hqStore.getSchedules() : []) || [];
      const list = (State.getSchedulesForDate(t.getFullYear(), t.getMonth(), t.getDate()) || [])
        .filter(s => s && this._passFilter(s) && !['취소', 'cancelled'].includes(s.status))
        .map(s => all.find(h => h.id === (s.hqScheduleId || s.id)) || s)
        .filter(s => s && s.startTime)
        .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
      const first = list[0];
      if (!first) return '';
      const e = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      const tl = Array.isArray(first.timeline) ? first.timeline : [];
      const wake = tl.find(x => /^\[기상/.test(String(x.label || '')));
      const dep = tl.find(x => /^\[(픽업|현장 이동)/.test(String(x.label || '')));
      const strip = (l) => String(l || '').replace(/^\[[^\]]+\]\s*/, '');
      const from = dep ? ((strip(dep.label).match(/^(.+?)\s*(픽업|출발)/) || [])[1] || '').replace(/^현장\(.*$/, '') : '';
      const to = first.shop && first.shop.needed && first.shop.name ? first.shop.name : String(first.location || '').replace(/\s*\([^)]*\)\s*$/, '');
      // 자정이 지나 이미 그 날이면 '내일'이 아니라 '오늘' (12-21 실사용 점검)
      const nw = new Date();
      const dayWord = (t.getFullYear() === nw.getFullYear() && t.getMonth() === nw.getMonth() && t.getDate() === nw.getDate()) ? '오늘' : '내일';
      // 12/25 정밀 점검: 기상이 전날 밤(23:54 등)이면 '내일 · 기상 23:54'가 내일 밤으로 읽힘 → '오늘 밤 기상 23:54'
      const offs = State.stepDayOffsets ? State.stepDayOffsets(tl, first.startTime) : [];
      const wakeEve = wake && offs[tl.indexOf(wake)] < 0 ? (dayWord === '내일' ? '오늘 밤 ' : '전날 밤 ') : '';
      const head = [`<b>${dayWord} ${t.getMonth() + 1}/${t.getDate()}(${U.DAYS[t.getDay()]})</b>`, wake ? `${wakeEve ? '<b>' + wakeEve + '</b>' : ''}기상 ${e(String(wake.time).slice(0, 5))}` : '',
        dep ? `<b>${e(String(dep.time).slice(0, 5))} ${from ? e(from) + ' ' : ''}출발</b>${to ? ' → ' + e(to) : ''}` : ''].filter(Boolean).join(' · ');
      const sub = `${e(String(first.startTime).slice(0, 5))} ${first.isSecret ? '비공개 일정' : e(String(first.title || '').replace(/^[🎬🔒📌🏁\s]+/g, ''))}${list.length > 1 ? ` 외 ${list.length - 1}개` : ''}`;
      return `<span class="home-tmr" style="display:block; margin-top:8px; padding:8px 10px; background:#fff; border-radius:10px; text-align:left; font-size:14px; font-weight:600; color:#1d2330; line-height:1.5;">${head}<br><span style="font-weight:500; color:#5B616E;">${sub}</span></span>`;
    } catch (e) { return ''; }
  },

  // 12-18 실사용 점검: 그날 마지막 단계(철수)를 그 시각 무렵(1시간 전부터)에 실제로 눌렀으면 하루가 끝난 것
  //   → 안 누른 앞 단계(생방송·리허설·라디오·샵·기상)로 '지금 할 일'이 되돌아가지 않고, [퇴근합시다]가 위로
  _dayClosed(events) {
    try {
      const o = (events || []).filter(e => e && e.stepCategory !== 'rest' && !e.forNextDay);
      const last = o[o.length - 1];
      if (!last || !last.done || !last.hqScheduleId) return false;
      const sch = (window.hqStore?.getSchedules?.() || []).find(s => s.id === last.hqScheduleId);
      const st = sch && Array.isArray(sch.timeline) ? sch.timeline[last.timelineIdx] : null;
      const mm = /^(\d{1,2}):(\d{2})/.exec(String(last.time || ''));
      if (!st || !st.doneAtIso || !mm || !sch.date) return false;
      const at = new Date(sch.date + 'T00:00:00'); at.setHours(+mm[1], +mm[2], 0, 0); at.setDate(at.getDate() + (last.dayOffset || 0));
      return Date.parse(st.doneAtIso) >= at.getTime() - 60 * 60000;
    } catch (e) { return false; }
  },

  // 동선 타임라인에서 [이동중] 또는 [완료] 선택 시 본사 포털과 실시간 연동 및 타임스탬프 기록
  // 이 단계의 실제 날짜가 오늘보다 앞(past) / 오늘(today) / 뒤(future)인지 (전날 밤 픽업 같은 단계도 반영)
  _stepDay(hqId, stepIdx) {
    try {
      const sch = (window.hqStore?.getSchedules?.() || []).find(s => s.id === hqId);
      if (!sch || !sch.date) return 'today';
      const offs = State.stepDayOffsets(sch.timeline || [], sch.startTime);
      const d = new Date(sch.date + 'T12:00:00');
      d.setDate(d.getDate() + (offs[stepIdx] || 0));
      const ymd = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
      const a = ymd(d), t = ymd(new Date());
      // 12/27 정밀 점검: 내일 새벽 단계라도 3시간 안이면 오늘처럼 누를 수 있게 (23:50에 00:10 출발 [출발]이 '아직 그날이 아니에요'로 막히던 것)
      if (a > t) {
        const mm = /^(\d{1,2}):(\d{2})/.exec(String(((sch.timeline || [])[stepIdx] || {}).time || ''));
        if (mm) { const at = new Date(d); at.setHours(+mm[1], +mm[2], 0, 0); if (at.getTime() - Date.now() <= 3 * 3600000) return 'today'; }
      }
      return a < t ? 'past' : a > t ? 'future' : 'today';
    } catch (e) { return 'today'; }
  },

  // 실제 지연을 쌓기 위한 기록: 구간 종류 + 계획 시각(ISO, 자정 넘는 단계도 날짜 포함) + 실제 시각
  _track(sch, stepIdx, now) {
    try {
      const st = (sch.timeline || [])[stepIdx] || {};
      const label = String(st.label || st.title || '');
      const kind = st.stepCategory === 'rest' || /대기|식사|기상/.test(label) ? 'rest'
        : /복귀|귀가|퇴근|사옥/.test(label) ? 'return'
        : /샵|헤어|메이크업|스타일링/.test(label) ? 'shop'
        : /픽업|출발|숙소|자택/.test(label) ? 'pickup'
        : /현장|도착|메인|방송|녹화|촬영|공연|행사/.test(label) ? 'venue' : 'other';
      let plannedAt = null;
      const t = String(st.time || '').slice(0, 5);
      if (/^\d{2}:\d{2}$/.test(t) && sch.date) {
        const offs = State.stepDayOffsets(sch.timeline || [], sch.startTime);
        const d = new Date(`${sch.date}T${t}:00+09:00`);
        d.setDate(d.getDate() + (offs[stepIdx] || 0));
        plannedAt = d.toISOString();
      }
      return { kind, plannedAt, at: now.toISOString(), late: plannedAt ? Math.round((now - new Date(plannedAt)) / 60000) : null };
    } catch (e) { return null; }
  },

  setHQRouteStatus(hqId, stepIdx, targetStatus) {
    if (typeof window.hqStore === 'undefined') return;
    const day = Home._stepDay(hqId, stepIdx);
    if (day === 'future') { U.toast('아직 그날이 아니에요. 이동중·완료는 일정 당일에 누를 수 있어요.'); return; }
    if (day === 'past' && targetStatus !== '완료') { U.toast('지난 일정은 [완료]만 누를 수 있어요.'); return; }

    const schedules = window.hqStore.getSchedules();
    const sch = schedules.find(s => s.id === hqId);
    if (!sch) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    if (targetStatus === '완료') {
      if (sch.timeline && sch.timeline[stepIdx] !== undefined) {
        sch.timeline[stepIdx].done = true;
        sch.timeline[stepIdx].moving = false; // 완료 시 이동중 해제
        sch.timeline[stepIdx].doneAt = timeStr; // 현장 완료 시각 기록
        sch.timeline[stepIdx].doneAtIso = now.toISOString();   // 날짜까지 (자정 넘는 일정)
      }
      // 모든 단계가 완료되었으면 일정 전체 상태도 '완료'
      const allDone = sch.timeline && sch.timeline.every(t => t.done);
      const newStatus = allDone ? '완료' : (sch.status === '예정' ? '진행중' : sch.status);
      window.hqStore.updateSchedule(hqId, { timeline: sch.timeline, status: newStatus });
      
      // 타임스탬프 히스토리 로그 저장
      const stepName = sch.timeline?.[stepIdx]?.label || `${stepIdx + 1}단계`;
      window.hqStore.addStatusLog(hqId, {
        label: `[${stepName}] 현장 완료 (${timeStr})`,
        status: newStatus,
        stepIdx: stepIdx,
        track: Home._track(sch, stepIdx, now)
      });

      U.toast(`✅ [${stepName}] 단계 완료 (${timeStr}) 기록 완료`);
    } else if (targetStatus === '이동중') {
      if (sch.timeline) {
        const isAlreadyMoving = sch.timeline[stepIdx]?.moving === true;

        if (isAlreadyMoving) {
          // ★ 이미 이동중이면 → 토글 OFF (비활성화)
          sch.timeline[stepIdx].moving = false;
          // 다른 이동중 단계도 없으면 전체 일정 상태를 '예정'으로 되돌림
          const anyMoving = sch.timeline.some(t => t.moving);
          const newOverallStatus = anyMoving ? '이동중' : '예정';
          window.hqStore.updateSchedule(hqId, { timeline: sch.timeline, status: newOverallStatus });
          U.toast(`⏸ 이동중 상태가 해제됐어요.`);
        } else {
          // ★ 비활성 → 토글 ON (이 단계만 이동중, 나머지 해제)
          sch.timeline.forEach((step, i) => {
            step.moving = (i === stepIdx);
          });
          sch.timeline[stepIdx].done = false;
          sch.timeline[stepIdx].doneAt = null;
          sch.timeline[stepIdx].doneAtIso = null;
          sch.timeline[stepIdx].movingAtIso = now.toISOString();
          window.hqStore.updateSchedule(hqId, { timeline: sch.timeline, status: '이동중' });
          
          const stepName = sch.timeline[stepIdx]?.label || `${stepIdx + 1}단계`;
          window.hqStore.addStatusLog(hqId, {
            label: `[${stepName}] 이동 출발 (${timeStr})`,
            status: '이동중',
            stepIdx: stepIdx,
            track: Home._track(sch, stepIdx, now)
          });

          U.toast(`🚗 [${stepName}] 이동중으로 기록됐어요. (${timeStr})`);
        }
      }
    }

    this.updateRightTimeline();
    if (window.AutoNav && AutoNav.clearNotice) AutoNav.clearNotice(hqId);   // [출발]·[완료] → 남겨 둔 '다음 일정' 알림 지움

    // [완료]를 눌렀을 때만 → 다음에 할 단계(아직 안 끝난 첫 단계)를 맨 위로 올림. [이동중]은 화면을 그대로 둠
    if (targetStatus !== '완료') return;
    setTimeout(() => {
      const updatedSch = window.hqStore.getSchedules().find(s => s.id === hqId);
      if (!updatedSch?.timeline) return;
      let targetIdx = updatedSch.timeline.findIndex((t, i) => i > stepIdx && !t.done);
      // 12/25 정밀 점검: 그 일정의 마지막 단계(현장 철수)를 눌렀으면 안 누른 앞 단계(메인 [완료] 등)로 되돌려 내리지 않음
      //  → 맨 위 '오늘 일정이 모두 끝났어요 · 내일 첫 출발' / '지금 할 일'이 보이게 맨 위로 (12/24 저녁 실사용 점검 #2)
      if (targetIdx === -1 && stepIdx === updatedSch.timeline.length - 1) {
        const box = document.querySelector('.split-right');
        if (box) box.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (targetIdx === -1) targetIdx = updatedSch.timeline.findIndex(t => !t.done);
      if (targetIdx === -1) return;   // 모두 끝났으면 그대로
      const el = document.getElementById(`route-step-${hqId}-${targetIdx}`);
      if (el) Home._scrollToStep(el);
    }, 120);
  },

  // 본사 일정 상태 변경 (이동중, 샵진행, 완료 등)
  changeHQStatus(hqId, newStatus) {
    if (typeof window.hqStore !== 'undefined') {
      window.hqStore.updateSchedule(hqId, { status: newStatus });
      U.toast(`상태가 [${newStatus}]으로 변경됐어요. (본사 실시간 반영)`);
      this.updateRightTimeline();
    }
  },

  // 동선 체크박스 완료 토글
  toggleHQStep(hqId, stepIdx) {
    if (typeof window.hqStore !== 'undefined') {
      const sch = window.hqStore.getSchedules().find(s => s.id === hqId);
      if (sch && sch.timeline && sch.timeline[stepIdx] !== undefined) {
        sch.timeline[stepIdx].done = !sch.timeline[stepIdx].done;
        window.hqStore.updateSchedule(hqId, { timeline: sch.timeline });
        this.updateRightTimeline();
      }
    }
  },

  async logout() {
    if ((await Ask.confirm('로그아웃 할까요?', { okLabel: '로그아웃' }))) {
      if (window.SupabaseClient) {
        try {
          await window.SupabaseClient.signOut();
        } catch (e) {}
      }
      if (window.AuthPersona) {
        await window.AuthPersona.logout('index.html');
      } else {
        localStorage.removeItem('bp_user_role');
        localStorage.removeItem('bp_user_name');
        localStorage.removeItem('bp_user_email');
        localStorage.removeItem('bp_company_name');
        localStorage.removeItem('bp_manager_id');
        localStorage.removeItem('bp_assigned_artists');
        localStorage.removeItem('bp_logged_in');
        localStorage.removeItem('bp_manager_filter');
        localStorage.removeItem('bp_onboarded');
        if (typeof App !== 'undefined' && App.navigate) {
          App.navigate('login');
        } else {
          window.location.href = 'index.html';
        }
      }
    }
  },

  openCustomScheduleModal() {
    const y = this.selectedDate.getFullYear();
    const m = this.selectedDate.getMonth();
    const d = this.selectedDate.getDate();

    const html = `
      <div style="padding:16px 0;">
        <div class="field" style="margin-bottom:16px;">
           <label class="field-label" style="font-size:14px; color:var(--text-400); display:block; margin-bottom:6px;">메모/일정 제목</label>
           <input type="text" id="cs-title" placeholder="예: 현장 간식 구매, 의상 픽업" style="width:100%; padding:12px; border:1px solid var(--border-default); border-radius:8px; background:var(--bg-input); font-size:15px;" />
        </div>
        <div class="field" style="margin-bottom:16px;">
           <label class="field-label" style="font-size:14px; color:var(--text-400); display:block; margin-bottom:6px;">시간 (HH:MM)</label>
           <input type="time" id="cs-time" value="12:00" style="width:100%; padding:12px; border:1px solid var(--border-default); border-radius:8px; background:var(--bg-input); font-size:15px;" />
        </div>
        <div class="field" style="margin-bottom:16px;">
           <label class="field-label" style="font-size:14px; color:var(--text-400); display:block; margin-bottom:6px;">예상 소요 시간 (분)</label>
           <input type="number" id="cs-dur" value="30" style="width:100%; padding:12px; border:1px solid var(--border-default); border-radius:8px; background:var(--bg-input); font-size:15px;" />
        </div>
        <button class="btn btn-primary" onclick="Home.saveCustomSchedule(${y}, ${m}, ${d})" style="width:100%; padding:14px; margin-top:16px; border-radius:8px; font-weight:bold;">일정 저장하기</button>
      </div>
    `;
    App.showModal('매니저 일정 추가', html);
  },

  saveCustomSchedule(y, m, d) {
    const title = document.getElementById('cs-title').value.trim();
    const time = document.getElementById('cs-time').value;
    const durMin = parseInt(document.getElementById('cs-dur').value, 10) || 30;

    if (!title || !time) {
      U.toast('이름과 시간을 모두 입력해 주세요.');
      return;
    }

    State.addCustomSchedule({
      date: new Date(y, m, d),
      title: title,
      time: time,
      durMin: durMin,
      icon: '📌'
    });

    App.closeModal();
    U.toast('매니저 일정이 추가됐어요.');
    this.updateRightTimeline();
  },

  // 🌟 웹과 100% 동일한 '일정 등록' 모달 앱 내 팝업 렌더링
  // ── 일정 등록·수정 창 (editId 가 있으면 수정) ──
  openScheduleRegisterModal(editId = null) {
    const ymd = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const edit = editId && window.hqStore ? (window.hqStore.getSchedules() || []).find(s => s.id === editId) : null;
    const role = localStorage.getItem('bp_user_role') || 'manager';
    const isHQRole = role === 'ceo' || role === 'hq_admin';
    const me = window.SupabaseClient?.currentUser?.id || '';

    const artists = (window.hqStore ? window.hqStore.getArtists() : []) || [];
    const indie = typeof Plan !== 'undefined' && Plan.isIndie();
    if (indie && !artists.length && !edit) {
      App.showModal('아티스트를 먼저 등록해 주세요', `
        <div style="text-align:center; padding:4px 0;">
          <p style="font-size:15px; color:var(--text-200); margin-bottom:16px; line-height:1.6;">일정은 담당 아티스트별로 저장돼요.<br>아티스트를 등록한 뒤 다시 눌러 주세요.</p>
          <button class="btn-primary" style="width:100%; padding:14px; font-weight:800;" onclick="App.closeModal(); App.navigate('artists'); setTimeout(() => Artists.openForm(), 350);">아티스트 등록하기</button>
        </div>`);
      return;
    }
    const vehicles = (window.hqStore ? window.hqStore.getVehicles() : []) || [];
    const managers = (window.hqStore ? window.hqStore.getManagers() : []) || [];
    const meMgr = managers.find(m => m.id === me);
    const ownEdit = !!edit && !!window.hqStore?.canEditOwnSchedule?.(edit);   // 매니저가 본인이 등록한 일정을 고치는 중 (담당·비공개는 못 바꿈)
    // 현장 매니저는 자기 담당 아티스트만 고를 수 있음 (담당이 없으면 전체)
    const myArtists = !isHQRole && meMgr && Array.isArray(meMgr.assignedArtists) && meMgr.assignedArtists.length
      ? artists.filter(a => meMgr.assignedArtists.includes(a.id) || (ownEdit && a.id === edit.artistId)) : artists;

    let dep = '';
    try { dep = localStorage.getItem('rp_default_departure') || ''; } catch (e) { }
    const v = {
      title: edit?.title || '', artistId: edit?.artistId || (myArtists[0]?.id || 'ALL'), category: edit?.category || 'music_show',
      date: edit?.date || ymd(this.selectedDate), start: edit?.startTime || '10:00', end: edit?.endTime || '12:00',
      loc: edit?.location || '', addr: edit?.locationAddress && edit.locationAddress !== edit.location ? edit.locationAddress : '',
      shopNeeded: !!edit?.shop?.needed, shopName: edit?.shop?.needed ? (edit.shop.name || '') : '', shopAddr: edit?.shop?.needed ? (edit.shop.address || '') : '',
      dep: edit ? ((typeof edit.departure === 'object' ? (edit.departure?.address || edit.departure?.place) : edit.departure) || '') : dep,
      veh: edit?.vehicleId || '', mgr: edit?.managerId || (meMgr ? me : (managers[0]?.id || '')), secret: !!edit?.isSecret,
      flight: typeof edit?.flight === 'boolean' ? edit.flight : null,
    };
    const opt = (val, label, sel) => `<option value="${esc(val)}"${sel ? ' selected' : ''}>${esc(label)}</option>`;
    const artistOptions = (!indie && (isHQRole || myArtists === artists || (ownEdit && edit.artistId === 'ALL')) ? opt('ALL', '전체 아티스트 (전원)', v.artistId === 'ALL') : '') + myArtists.map(a => opt(a.id, a.name, a.id === v.artistId)).join('');
    const vehicleOptions = opt('', '선택 안 함', !v.veh) + vehicles.map(x => opt(x.id, `${x.name}${x.number ? ' (' + x.number + ')' : ''}`, x.id === v.veh)).join('');
    const managerOptions = managers.map(m => opt(m.id, `${m.name}${m.id === me ? ' (나)' : ''}`, m.id === v.mgr)).join('');
    const cats = [['music_show', '음악방송 / 생방송'], ['broadcast', '예능 / 라디오 / 인터뷰'], ['shooting', '화보 / 촬영 / 광고'], ['event', '행사 / 콘서트 / 페스티벌'], ['fansign', '팬미팅 / 팬사인회'], ['recording', '녹음 / 안무레슨 / 연습'], ['overseas', '해외 투어 / 출국'], ['meeting', '미팅 / 기획회의 / 기타']];
    const I = 'width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:8px; font-size:16px; background:#fff; box-sizing:border-box;';
    const L = 'font-size:13px; font-weight:700; color:#334155; display:block; margin-bottom:4px;';
    const BOX = 'background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px;';
    const chip = (on) => Home._chipStyle(on);
    const modalHtml = `
      <div id="app-schedule-form-container" style="padding:4px 0 20px; max-height:75vh; overflow-y:auto; -webkit-overflow-scrolling:touch;">
        <form id="app-schedule-form" onsubmit="event.preventDefault(); if (event.submitter === null) return; Home.submitScheduleFromModal(${edit ? escJs(edit.id) : 'null'});" style="display:flex; flex-direction:column; gap:14px;">
          <div style="${BOX}">
            <div style="font-size:14px; font-weight:700; color:#3B45C4; margin-bottom:10px;">기본 일정 정보</div>
            <div style="margin-bottom:12px;"><label style="${L}">일정명 <span style="color:#ef4444;">*</span></label>
              <input type="text" id="m-sch-title" required maxlength="80" value="${esc(v.title)}" placeholder="예: 뮤직뱅크 사전녹화" style="${I}" /></div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px;">
              <div><label style="${L}">아티스트 <span style="color:#ef4444;">*</span></label><select id="m-sch-artist" required style="${I} padding:10px 8px;">${artistOptions}</select></div>
              <div><label style="${L}">분류 <span style="color:#ef4444;">*</span></label><select id="m-sch-category" required onchange="Home._flightRow()" style="${I} padding:10px 8px;">${cats.map(c => opt(c[0], c[1], c[0] === v.category)).join('')}</select></div>
            </div>
            <div id="m-sch-flight-row" style="display:${v.category === 'overseas' ? 'flex' : 'none'}; gap:8px; margin:-4px 0 12px;">
              <input type="hidden" id="m-sch-flight" value="${v.flight === true ? 'true' : v.flight === false ? 'false' : ''}" />
              <button type="button" data-flight="true" onclick="Home._pickFlight('true')" style="${chip(v.flight === true)}">✈️ 비행기 탑승</button>
              <button type="button" data-flight="false" onclick="Home._pickFlight('false')" style="${chip(v.flight === false)}">🎤 현지 일정</button>
            </div>
            <div style="margin-bottom:12px;"><label style="${L}">날짜 <span style="color:#ef4444;">*</span></label>
              <input type="date" id="m-sch-date" value="${esc(v.date)}" required style="${I} font-weight:700;" /></div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <div><label style="${L}">시작 <span style="color:#ef4444;">*</span></label>
                <input type="time" id="m-sch-start" value="${esc(v.start)}" required onchange="Home._autoEnd(this.value)" style="${I} padding:10px 8px; font-weight:700;" /></div>
              <div><label style="${L}">종료 <span style="color:#ef4444;">*</span></label>
                <input type="time" id="m-sch-end" value="${esc(v.end)}" required oninput="this.dataset.touched='1'"${edit ? ` data-dur="${esc(String(Home._durMin(v.start, v.end)))}"` : ''} style="${I} padding:10px 8px; font-weight:700;" /></div>
            </div>
            <div style="font-size:12px; color:#5B616E; margin-top:6px;">현장 도착은 시작 ${Number(localStorage.getItem('bp_buffer_wait') ?? 10)}분 전 기준으로 출발·기상 시각을 계산해요. (비행기 탑승은 국제선 2시간 30분 · 국내선 50분 전 공항 도착)</div>
          </div>

          <div style="${BOX}">
            <div style="font-size:14px; font-weight:700; color:#2563eb; margin-bottom:10px;">장소 · 출발지</div>
            <div style="margin-bottom:10px;"><label style="${L}">행사장 / 촬영 위치 <span style="color:#ef4444;">*</span></label>
              <input type="text" id="m-sch-loc" required value="${esc(v.loc)}" placeholder="이름을 치면 검색돼요 (예: SBS 프리즘타워)" style="${I}" /></div>
            <div style="margin-bottom:10px;"><label style="${L}">상세 주소 (길안내용)</label>
              <input type="text" id="m-sch-addr" value="${esc(v.addr)}" placeholder="예: 서울 마포구 상암산로 82" style="${I}" />
              <div id="m-sch-venue"></div></div>
            <div><label style="${L}">출발지 (숙소·사옥 등)</label>
              <input type="text" id="m-sch-dep" value="${esc(v.dep)}" data-default="${esc(dep)}" placeholder="예: 청담동 숙소 (비우면 미정)" onfocus="const t = this; setTimeout(() => { try { t.setSelectionRange(0, t.value.length); } catch (e) { } }, 0)" style="${I}" />
              <div id="m-sch-chain-hint" style="display:none; font-size:12px; color:#2B338F; margin-top:4px; font-weight:700;"></div>
              <div style="font-size:12px; color:#5B616E; margin-top:4px;">출발 시간을 이 주소 기준으로 계산해요. 다음 등록 때 자동으로 채워져요.</div></div>
          </div>

          <div style="${BOX}">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div style="font-size:14px; font-weight:700; color:#ec4899;">헤어 / 메이크업(샵) 경유</div>
              <label style="display:flex; align-items:center; gap:6px; font-size:14px; font-weight:700; cursor:pointer;">
                <input type="checkbox" id="m-sch-shop-needed" ${v.shopNeeded ? 'checked' : ''} onchange="document.getElementById('m-sch-shop-fields').style.display = this.checked ? 'block' : 'none';" style="width:18px; height:18px; accent-color:#ec4899;" /> 경유함</label>
            </div>
            <div id="m-sch-shop-fields" style="display:${v.shopNeeded ? 'block' : 'none'}; padding-top:10px;">
              <label style="${L}">샵 이름</label><input type="text" id="m-sch-shop-name" value="${esc(v.shopName)}" placeholder="예: 청담 헤어샵" style="${I} margin-bottom:8px;" />
              <label style="${L}">샵 주소</label><input type="text" id="m-sch-shop-addr" value="${esc(v.shopAddr)}" placeholder="예: 서울 강남구 도산대로 ..." style="${I}" />
            </div>
          </div>

          <div style="${BOX}">
            <div style="font-size:14px; font-weight:700; color:#14161A; margin-bottom:10px;">차량 · 담당 매니저</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <div><label style="${L}">배차 차량</label><select id="m-sch-veh" style="${I} padding:10px 8px;">${vehicleOptions}</select></div>
              <div><label style="${L}">담당 매니저</label><select id="m-sch-mgr"${ownEdit ? ' disabled title="담당은 본사에서만 바꿀 수 있어요"' : ''} style="${I} padding:10px 8px;">${managerOptions}</select></div>
            </div>
            <div style="margin-top:12px; padding-top:10px; border-top:1px dashed #cbd5e1; display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:13px; font-weight:700; color:#5B616E;">🔒 비공개 보안 일정</span>
              <input type="checkbox" id="m-sch-secret" ${v.secret ? 'checked' : ''}${ownEdit ? ' disabled' : ''} style="width:18px; height:18px; accent-color:#9333ea;" />
            </div>
          </div>

          <div style="display:flex; gap:8px; margin-top:8px;">
            <button type="button" onclick="Home._cancelRegister();" style="flex:1; padding:14px 0; border:1px solid #cbd5e1; background:#fff; color:#475569; border-radius:10px; font-size:15px; font-weight:700;">취소</button>
            <button type="submit" id="m-sch-submit" style="flex:2; padding:14px 0; border:none; background:#3B45C4; color:#fff; border-radius:10px; font-size:15px; font-weight:700;">${edit ? '수정 저장' : '일정 등록 완료'}</button>
          </div>
        </form>
      </div>`;
    App.showModal(edit ? '✏️ 일정 수정' : '📅 신규 일정 등록', modalHtml);
    // 폰 키보드의 엔터(이동/완료)를 눌러도 창이 저장·닫히지 않게 — 저장은 아래 저장 버튼으로만
    document.getElementById('app-schedule-form')?.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing || e.target.tagName === 'TEXTAREA' || e.target.type === 'submit') return;
      e.preventDefault();
      if (!e.target.dataset.suggest) e.target.blur();
    });
    // 본사에 등록된 샵·숙소·사옥을 서버에서 다시 받아 둠 (출발지 칸에서 바로 고를 수 있게)
    try { window.hqStore?.refreshPlaces?.().catch(() => { }); } catch (e) { }
    // 장소 이름을 치면 카카오 장소 검색 → 고르면 이름·주소 채움
    this._placeSuggest('m-sch-loc', 'm-sch-addr');
    this._placeSuggest('m-sch-shop-name', 'm-sch-shop-addr');
    this._placeSuggest('m-sch-dep', null);
    // 주소가 정해지면 그 장소의 현장 메모(출입구·주차)를 바로 아래에 — 같은 주소로 다음에 등록할 때도 자동으로 보임
    const venueBox = document.getElementById('m-sch-venue');
    const syncVenue = () => {
      if (!venueBox || !window.VenueNotes) return;
      const key = (document.getElementById('m-sch-addr')?.value || '').trim();
      if (key === (venueBox.getAttribute('data-venue') || '')) return;
      venueBox._vHtml = ''; venueBox.innerHTML = '';
      if (!key) { venueBox.removeAttribute('data-venue'); return; }
      venueBox.setAttribute('data-venue', key);
      VenueNotes.hydrate(venueBox.parentElement);
    };
    ['m-sch-loc', 'm-sch-addr'].forEach(id => document.getElementById(id)?.addEventListener('change', syncVenue));
    syncVenue();
    // 같은 날 앞 일정이 있으면 그 현장을 출발지로 미리 채움 (날짜·시작·매니저·아티스트를 바꾸면 다시 봄)
    this._chainEditId = edit ? edit.id : null;
    const depEl = document.getElementById('m-sch-dep');
    if (depEl) depEl.addEventListener('input', () => { depEl.dataset.auto = ''; });
    ['m-sch-date', 'm-sch-start', 'm-sch-mgr', 'm-sch-artist'].forEach(id => document.getElementById(id)?.addEventListener('change', () => this._chainFill()));
    if (!edit) this._chainFill();
    else if (edit.departure && edit.departure.chained) this._chainFill(true);
    // 12/26 정밀 점검: 쓰다가 [취소]를 누르면 묻지 않고 닫혀 쓴 내용이 사라지던 것 → 열 때 값을 기억해 두고 바뀌었으면 한 번 묻기
    this._regSnap = this._regValues();
  },

  _regValues() {
    return [...document.querySelectorAll('#app-modal input, #app-modal select, #app-modal textarea')]
      .filter(e => e.id && e.type !== 'hidden').map(e => e.id + '=' + (e.type === 'checkbox' ? e.checked : e.value)).join('|');
  },
  async _cancelRegister() {
    const now = this._regValues();
    if (this._regSnap != null && now !== this._regSnap
      && !(await Ask.confirm('쓰던 내용이 있어요. 지우고 닫을까요?', { okLabel: '지우고 닫기', cancelLabel: '계속 쓰기' }))) return;
    this._regSnap = null;
    App.closeModal();
  },

  // 칩 모양 (등록 창 '해외 투어' 아래 비행기 탑승 / 현지 일정)
  _chipStyle(on) {
    return `flex:1; padding:9px 6px; border-radius:999px; font-size:13.5px; font-weight:700; cursor:pointer; border:1px solid ${on ? '#3B45C4' : '#cbd5e1'}; background:${on ? '#EEF0FD' : '#fff'}; color:${on ? '#2B338F' : '#475569'};`;
  },
  _flightRow() {
    const row = document.getElementById('m-sch-flight-row');
    const cat = document.getElementById('m-sch-category')?.value;
    if (row) row.style.display = cat === 'overseas' ? 'flex' : 'none';
  },
  _pickFlight(val) {
    const h = document.getElementById('m-sch-flight');
    if (!h) return;
    h.value = h.value === val ? '' : val;   // 다시 누르면 고르지 않음 (글자 규칙으로)
    document.querySelectorAll('#m-sch-flight-row [data-flight]').forEach(b => { b.style.cssText = this._chipStyle(b.dataset.flight === h.value); });
  },

  // 같은 날·같은 매니저(또는 아티스트)의 바로 앞 일정 (끝 시각 ≤ 이 일정 시작)
  // 같은 날 바로 앞 일정 (이어서 출발 후보, 규칙을 거르기 전)
  _prevSameDay({ date, start, managerId, artistId, excludeId }) {
    if (!date || !start) return null;
    const list = (window.hqStore?.getSchedules?.() || []).filter(s => s && s.id !== excludeId && s.date === date
      && !['취소', 'cancelled'].includes(s.status) && s.location && s.startTime && s.endTime
      && s.endTime >= s.startTime && s.endTime <= start
      && ((managerId && s.managerId === managerId) || (artistId && artistId !== 'ALL' && (s.artistId === artistId || (Array.isArray(s.artistIds) && s.artistIds.includes(artistId))))));
    list.sort((a, b) => String(b.endTime).localeCompare(String(a.endTime)));
    return list[0] || null;
  },
  _chainPrevFor(args) {
    const prev = this._prevSameDay(args);
    // 대표 결정(12-24): 바로 앞이 출국(비행기 탑승) 배웅이면 이어서 출발하지 않음 — 배웅 뒤엔 복귀하니 공항이 출발지가 아님
    if (prev && typeof isDepartureSchedule === 'function' && isDepartureSchedule(prev)) return null;
    // 대표 결정(12-26): 국내선 탑승 다음 일정도 이어서 안 함 — 비행기로 옮겨 갔으니 떠난 공항이 출발지가 아님 (현지 출발지를 넣게)
    if (prev && typeof isDomesticFlight === 'function' && isDomesticFlight(prev)) return null;
    return prev;
  },
  // 대표 결정(12-24): 소속 매니저가 [본사 전체]로 보는 남의 일정이면 담당 이름 (내 일정·본사·개인 매니저는 '')
  //  → 출발·도착·완료 버튼 대신 'OOO 담당'만 보여 실수로 남의 기록을 바꾸지 않게
  _othersMgr(hqId) {
    try {
      if ((localStorage.getItem('bp_user_role') || 'manager') !== 'manager' || (typeof Plan !== 'undefined' && Plan.isIndie())) return '';
      const me = localStorage.getItem('bp_manager_id');
      const s = (window.hqStore?.getSchedules?.() || []).find(x => x && x.id === hqId);
      return me && s && s.managerId && s.managerId !== me ? (s.managerName || '다른 매니저') : '';
    } catch (e) { return ''; }
  },
  _chainFromForm() {
    const g = (id) => document.getElementById(id);
    return this._chainPrevFor({ date: g('m-sch-date')?.value, start: g('m-sch-start')?.value, managerId: g('m-sch-mgr')?.value || '', artistId: g('m-sch-artist')?.value || '', excludeId: this._chainEditId });
  },
  _chainFill(keep = false) {
    const dep = document.getElementById('m-sch-dep'), hint = document.getElementById('m-sch-chain-hint');
    if (!dep) return;
    const g = (id) => document.getElementById(id);
    const args = { date: g('m-sch-date')?.value, start: g('m-sch-start')?.value, managerId: g('m-sch-mgr')?.value || '', artistId: g('m-sch-artist')?.value || '', excludeId: this._chainEditId };
    const raw = this._prevSameDay(args);
    const p = this._chainPrevFor(args);
    const def = dep.dataset.default || '';
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const show = (html) => { if (!hint) return; hint.style.display = html ? 'block' : 'none'; hint.innerHTML = html || ''; };
    // 대표 결정(12-26): 앞 일정이 국내선 탑승이면 출발지를 비우고 현지 출발지를 넣게 (서울 숙소가 채워져 차로 바다를 건너던 것)
    if (!p && raw && typeof isDomesticFlight === 'function' && isDomesticFlight(raw)) {
      if (['1', 'flight', 'pick'].includes(dep.dataset.auto) || !dep.value.trim() || dep.value === def) { dep.value = ''; dep.dataset.auto = 'flight'; }
      show(`✈️ 앞 일정 '${esc(raw.title)}'(${esc(raw.startTime)})이 국내선 탑승이라 이어서 출발하지 않아요. 도착 공항·현지 숙소처럼 이 일정의 출발지를 넣어 주세요.`);
      return;
    }
    if (p) {
      // 대표 결정(12-26): 앞 일정과 4시간 넘게 떨어져 있으면 자동으로 채우지 않고 물어봄 (그 사이 숙소에 다녀오는 일이 많음)
      const toMin = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
      const gap = toMin(args.start) - toMin(p.endTime);
      const longGap = Number.isFinite(gap) && gap >= 240;
      if (dep.dataset.auto === 'flight') { dep.value = def; dep.dataset.auto = ''; }
      if (keep || (!longGap && (dep.dataset.auto === '1' || !dep.value.trim() || dep.value === def))) { dep.value = p.location; dep.dataset.auto = '1'; }
      else if (longGap && dep.dataset.auto === '1' && dep.value === p.location) { dep.value = def; dep.dataset.auto = ''; }
      if (dep.value === p.location) show(`↪ 앞 일정 '${esc(p.title)}'(${esc(p.endTime)} 끝) 현장에서 이어서 출발해요 · 기상 단계는 빼요`);
      else if (longGap) show(`앞 일정 '${esc(p.title)}'(${esc(p.endTime)} 끝)에서 ${typeof fmtMinKo === 'function' ? fmtMinKo(gap) : gap + '분'} 떨어져 있어요. 그 사이 숙소에 다녀오면 출발지를 그대로 두세요.
        <button type="button" onclick="Home._chainApply()" style="display:block; margin-top:6px; min-height:36px; padding:0 12px; border:1px solid #3B45C4; border-radius:8px; background:#fff; color:#3B45C4; font-size:13px; font-weight:800;">↪ '${esc(p.location)}'에서 바로 출발</button>`);
      else show('');
    } else {
      if (['1', 'flight', 'pick'].includes(dep.dataset.auto)) { dep.value = def; dep.dataset.auto = ''; }
      show('');
    }
  },
  _chainApply() {
    const dep = document.getElementById('m-sch-dep'), p = this._chainFromForm();
    if (!dep || !p) return;
    dep.value = p.location; dep.dataset.auto = 'pick';   // 버튼으로 고른 것 (4시간 넘어도 그대로 둠)
    this._chainFill();
  },

  // 입력칸 아래 장소 검색 목록 (nameId: 이름 칸, addrId: 주소 칸 — 없으면 '이름 (주소)'로 한 칸에)
  _placeSuggest(nameId, addrId) {
    const input = document.getElementById(nameId);
    if (!input || input.dataset.suggest) return;
    input.dataset.suggest = '1';
    input.setAttribute('autocomplete', 'off');
    const wrap = document.createElement('div');
    wrap.style.position = 'relative';
    input.parentElement.insertBefore(wrap, input);
    wrap.appendChild(input);
    const list = document.createElement('div');
    list.className = 'place-suggest';
    list.hidden = true;
    wrap.appendChild(list);
    let timer = null, seq = 0, items = [];
    const close = () => { list.hidden = true; };
    // 최근 쓴 장소 (이 기기, 최대 8곳) — 칸을 누르거나 1글자 이하일 때 먼저 보여 줌
    const RK = 'rp_recent_places';
    const recent = () => { try { const a = JSON.parse(localStorage.getItem(RK) || '[]'); return Array.isArray(a) ? a.filter(x => x && x.n) : []; } catch (e) { return []; } };
    const remember = (n, a) => {
      if (!n) return;
      try { localStorage.setItem(RK, JSON.stringify([{ n, a: a || '' }, ...recent().filter(x => x.n !== n || (x.a || '') !== (a || ''))].slice(0, 8))); } catch (e) { }
    };
    // 최근 장소가 모자라면 최근 30일 내 일정에서 이 칸에 맞는 장소를 자주 간 순서로 (새 폰·새 매니저도 첫날부터)
    const kind = /shop/.test(nameId) ? 'shop' : /dep/.test(nameId) ? 'dep' : 'loc';
    const split = (v) => { const m = String(v || '').match(/^(.*?)\s*\(([^()]*)\)\s*$/); return m ? { n: m[1].trim(), a: m[2].trim() } : { n: String(v || '').trim(), a: '' }; };
    // 본사에 등록된 거점 (샵 / 아티스트 숙소 / 사옥) — 출발지·샵 칸의 기준 목록
    const PLACE_TYPES = { dep: ['dorm', 'office', 'etc'], shop: ['shop'], loc: [] };
    const registered = () => {
      const want = PLACE_TYPES[kind] || [];
      if (!want.length) return [];
      let all = []; try { all = window.hqStore?.getPlaces?.() || []; } catch (e) { all = []; }
      return all.filter(p => p && p.name && want.includes(p.type || 'etc'))
        .map(p => ({ n: String(p.name).trim(), a: String(p.address || '').trim() }));
    };
    // 내가 정해 둔 기본 출발지
    const defaultDep = () => {
      if (kind !== 'dep') return [];
      try { const d = split(localStorage.getItem('rp_default_departure')); return d.n ? [d] : []; } catch (e) { return []; }
    };
    const fromSchedules = () => {
      const out = new Map();
      const add = (n, a) => { n = String(n || '').trim(); if (!n || n.length > 60) return; const k = n + '|' + (a || ''); const o = out.get(k) || { n, a: a || '', c: 0 }; o.c++; out.set(k, o); };
      const since = new Date(); since.setDate(since.getDate() - 30);
      const from = `${since.getFullYear()}-${String(since.getMonth() + 1).padStart(2, '0')}-${String(since.getDate()).padStart(2, '0')}`;
      let list = []; try { list = window.hqStore?.getSchedules?.() || []; } catch (e) { }
      list.filter(s => s && String(s.date || '') >= from && s.status !== '취소').forEach(s => {
        // 주소 칸이 따로 있으면 장소 글자 그대로 ('문화콘텐츠센터 (상암동 1605)' 의 괄호를 떼지 않게)
        if (kind === 'loc') { const v = s.locationAddress ? { n: String(s.location || '').trim(), a: '' } : split(s.location); add(v.n, s.locationAddress || v.a); }
        else if (kind === 'shop') { const sh = s.shop || {}; if (sh.needed && sh.name) add(sh.name, sh.address); }
        else { const d = typeof s.departure === 'object' ? (s.departure || {}) : { place: s.departure }; const v = split(d.place); add(v.n, d.address || v.a); }
      });
      return [...out.values()].sort((x, y) => y.c - x.c);
    };
    // 출발지·샵은 '본사에 등록된 거점'이 기준이에요. 행사장만 지난 일정에서 끌어옵니다.
    const showRecent = () => {
      const q = input.value.trim();
      const hit = (x) => !q || x.n.includes(q) || (x.a || '').includes(q);
      const seen = new Set();
      const pick = (arr, max) => {
        const out = [];
        for (const x of arr) {
          if (!x || !x.n || seen.has(x.n) || !hit(x)) continue;
          seen.add(x.n); out.push(x);
          if (out.length >= max) break;
        }
        return out;
      };
      const groups = [
        ['내 기본 출발지', pick(defaultDep(), 1)],
        ['등록된 샵 · 숙소 · 사옥', pick(registered(), 6)],
        ['최근 쓴 장소', kind === 'dep' ? [] : pick(recent(), 4)],
        ['지난 일정에서', kind === 'loc' ? pick(fromSchedules(), 4) : []],
      ].filter(g => g[1].length);
      if (!groups.length) { close(); return; }
      seq++;
      items = [];
      const H = 'padding:8px 14px 2px;font-size:12px;font-weight:700;text-align:left;color:#5B616E;';
      list.innerHTML = groups.map(([title, arr]) =>
        `<div class="ps-msg" style="${H}">${esc(title)}</div>` + arr.map((x) => {
          const i = items.length;
          items.push({ place_name: x.n, road_address_name: x.a });
          return `<button type="button" class="ps-item" data-i="${i}">
          <b>${esc(x.n)}</b>
          <span>${esc(x.a || '')}</span>
        </button>`;
        }).join('')).join('');
      list.hidden = false;
    };
    input.addEventListener('focus', () => { if (input.value.trim().length < 2) showRecent(); });
    const run = async () => {
      const q = input.value.trim();
      if (q.length < 2) { showRecent(); return; }
      if (typeof KakaoAPI === 'undefined') { close(); return; }
      const my = ++seq;
      const first = list.hidden;
      list.hidden = false;
      // 아이폰 자판에 목록이 가리지 않게 입력칸을 창 위쪽으로 올림 (목록이 처음 열릴 때만)
      // scrollIntoView 는 아이폰에서 페이지 전체까지 밀어 올려 입력칸·목록이 화면 위로 사라지므로, 창 안쪽만 올림
      if (first) {
        pinTop();
        setTimeout(() => {
          try {
            const vv = window.visualViewport;
            if (vv && vv.offsetTop > 0) { window.scrollTo(0, 0); pinTop(); if (!list.hidden && list.querySelector('.ps-item')) reveal(); }
          } catch (e) { }
        }, 350);
      }
      list.innerHTML = '<div class="ps-msg">검색 중...</div>';
      let docs = [], failed = false;
      try { docs = await KakaoAPI.searchPlace(q); failed = !!KakaoAPI.lastSearchFailed; } catch (e) { docs = []; failed = true; }
      if (my !== seq || document.activeElement !== input) return;
      items = (docs || []).slice(0, 6);
      list.innerHTML = items.length ? items.map((d, i) => `
        <button type="button" class="ps-item" data-i="${i}">
          <b>${esc(d.place_name || '')}</b>
          <span>${d.jibun_name ? '<em>도로명</em>' : ''}${esc(d.road_address_name || d.address_name || '')}</span>${d.jibun_name ? `<span><em>지번</em>${esc(String(d.jibun_name).replace(/^\S+\s+\S+[시군구]\s+/, ''))}</span>` : ''}
        </button>`).join('')
        : `<div class="ps-msg">${navigator.onLine === false ? '인터넷 연결을 확인해 주세요.' : failed ? '검색이 잠시 안 돼요. 장소 이름을 직접 입력해도 돼요.' : '검색 결과가 없어요. 직접 입력해도 돼요.'}</div>`;      reveal();
    };
    // 입력칸이 들어 있는 창(모달)의 스크롤 칸을 찾아, 입력칸이 창 맨 위에서 약 12px 아래에 오도록 맞춤
    const scrollBox = () => {
      let sc = input.parentElement;
      while (sc && sc !== document.body && sc !== document.documentElement) {
        const o = getComputedStyle(sc).overflowY;
        if (o === 'auto' || o === 'scroll') return sc;
        sc = sc.parentElement;
      }
      return null;
    };
    const pinTop = () => {
      try {
        const sc = scrollBox();
        if (!sc) return;
        const need = input.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12;
        if (Math.abs(need) < 2) return;
        if (need > 0) {
          const room = sc.scrollHeight - sc.clientHeight - sc.scrollTop;
          if (room < need) { sc.dataset.psPad = '1'; sc.style.paddingBottom = `${(parseFloat(sc.style.paddingBottom) || 0) + (need - room) + 8}px`; }
        }
        sc.scrollTop = Math.max(0, sc.scrollTop + need);
      } catch (e) { }
    };
    // 자판 위로 첫 결과(최대 2개)가 보이게 창 안쪽을 올림. 창이 더 못 올라가면 아래 여백을 붙여서 올림
    const reveal = () => {
      try {
        const vv = window.visualViewport;
        const items2 = list.querySelectorAll('.ps-item, .ps-msg');
        const tgt = items2[Math.min(1, items2.length - 1)];
        if (!vv || !tgt) return;
        const r = tgt.getBoundingClientRect();
        const visBottom = (vv.offsetTop || 0) + vv.height - 8;
        let need = r.bottom - visBottom;
        if (need <= 0) return;
        need = Math.min(need, Math.max(0, input.getBoundingClientRect().top - (vv.offsetTop || 0) - 8));   // 입력칸이 위로 사라지지 않게
        let sc = input.parentElement;
        while (sc && sc !== document.body) { const o = getComputedStyle(sc).overflowY; if ((o === 'auto' || o === 'scroll') && sc.clientHeight < sc.scrollHeight + need) break; sc = sc.parentElement; }
        if (!sc || sc === document.body) { window.scrollBy(0, need); return; }
        const room = sc.scrollHeight - sc.clientHeight - sc.scrollTop;
        if (room < need) { sc.dataset.psPad = '1'; sc.style.paddingBottom = `${(parseFloat(sc.style.paddingBottom) || 0) + (need - room) + 8}px`; }
        sc.scrollTop += need;
      } catch (e) { }
    };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 350); });
    // 엔터: 바로 검색 (목록이 이미 있으면 첫 번째를 고름)
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      const first = !list.hidden && list.querySelector('.ps-item');
      if (first) { first.click(); return; }
      clearTimeout(timer); run();
    });
    input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) close(); }, 200));   // 금방 다시 누르면 닫지 않음
    list.addEventListener('mousedown', (e) => e.preventDefault());   // 고르기 전에 입력칸 포커스가 빠지지 않게
    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.ps-item');
      if (!btn) return;
      const d = items[Number(btn.dataset.i)];
      if (!d) return;
      const addr = d.road_address_name || d.address_name || '';
      remember(d.place_name || '', addr);
      if (addrId) {
        input.value = d.place_name || '';
        const a = document.getElementById(addrId);
        if (a) a.value = addr;
      } else {
        // 주소로 고른 건 '건물 (도로명 주소)' 한 겹만 (괄호가 두 번 붙지 않게)
        const nm = d.is_addr ? (d.bld || '') : (d.place_name || '');
        input.value = addr && nm && addr !== nm ? `${nm} (${addr})` : (nm || addr);
      }
      seq++; close();
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  },

  // 시작 시간을 바꾸면 (종료를 직접 고치지 않았을 때) 종료 = 시작 + 2시간
  // 시작~종료 길이(분). 자정 넘김(22:00~01:00)은 다음날로 셈
  _durMin(a, b) {
    const f = (x) => { const k = /^(\d{1,2}):(\d{2})/.exec(String(x || '')); return k ? +k[1] * 60 + +k[2] : NaN; };
    const s0 = f(a), e0 = f(b);
    if (!Number.isFinite(s0) || !Number.isFinite(e0)) return 120;
    const d = ((e0 - s0) % 1440 + 1440) % 1440;
    return d || 120;
  },
  _autoEnd(start) {
    const el = document.getElementById('m-sch-end');
    if (!el || el.dataset.touched === '1' || !/^\d{2}:\d{2}$/.test(start || '')) return;
    const [h, m] = start.split(':').map(Number);
    // 수정할 때는 저장돼 있던 길이(예: 10:00~13:00 → 3시간)를 그대로 두고 옮김. 새 일정은 2시간 (12-19 점검)
    const dur = Number(el.dataset.dur) > 0 ? Number(el.dataset.dur) : 120;
    const t = (h * 60 + m + dur) % 1440;
    el.value = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  },

  // 같은 날 같은 차량·매니저가 겹치는 일정 찾기
  _findConflicts(sch) {
    const toMin = (t) => { const [h, m] = String(t || '').split(':').map(Number); return Number.isFinite(h) ? h * 60 + (m || 0) : null; };
    const s1 = toMin(sch.startTime); let e1 = toMin(sch.endTime);
    if (s1 == null) return [];
    if (e1 == null) e1 = s1 + 120; else if (e1 <= s1) e1 += 1440;
    return ((window.hqStore?.getSchedules?.()) || []).filter(o => {
      if (!o || o.id === sch.id || o.date !== sch.date || ['취소', 'cancelled'].includes(o.status)) return false;
      const same = (sch.vehicleId && o.vehicleId === sch.vehicleId) || (sch.managerId && o.managerId === sch.managerId);
      if (!same) return false;
      const s2 = toMin(o.startTime); let e2 = toMin(o.endTime);
      if (s2 == null) return false;
      if (e2 == null) e2 = s2 + 120; else if (e2 <= s2) e2 += 1440;
      return s1 < e2 && s2 < e1;
    }).map(o => `${o.startTime}~${o.endTime || ''} ${o.title}${sch.vehicleId && o.vehicleId === sch.vehicleId ? ' (같은 차량)' : ''}${sch.managerId && o.managerId === sch.managerId ? ' (같은 매니저)' : ''}`);
  },

  // 확인 창([그래도 저장할까요?])이 떠 있는 동안 또 눌러도 한 번만 진행
  async submitScheduleFromModal(editId = null) {
    if (this._submittingSchedule || this._checkingSchedule) return;
    this._checkingSchedule = true;
    try { return await this._submitScheduleFromModal(editId); } finally { this._checkingSchedule = false; }
  },

  async _submitScheduleFromModal(editId = null) {
    if (this._submittingSchedule) return;          // 두 번 눌러도 한 번만
    const g = (id) => document.getElementById(id);
    const val = (id) => (g(id)?.value || '').trim();
    const title = val('m-sch-title'), artistId = g('m-sch-artist')?.value, category = g('m-sch-category')?.value;
    const dateVal = val('m-sch-date'), startVal = val('m-sch-start'), endVal = val('m-sch-end');
    const locationVal = val('m-sch-loc'), addressVal = val('m-sch-addr'), depVal = val('m-sch-dep');
    const shopNeeded = !!g('m-sch-shop-needed')?.checked, shopName = val('m-sch-shop-name'), shopAddr = val('m-sch-shop-addr');
    const vehicleId = g('m-sch-veh')?.value || '', managerId = g('m-sch-mgr')?.value || '', isSecret = !!g('m-sch-secret')?.checked;

    if (!title || !dateVal || !startVal || !locationVal) { U.toast('필수 항목(일정명, 날짜, 시작시간, 장소)을 모두 입력해 주세요.'); return; }
    if (shopNeeded && !shopName && !shopAddr) { U.toast('샵 이름이나 주소를 입력해 주세요. (샵에 안 가면 "경유함"을 끄세요)'); return; }
    const today = new Date(); const todayYmd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    if (dateVal < todayYmd && !(await Ask.confirm(`지난 날짜(${dateVal})예요. 그래도 저장할까요?`, { okLabel: '저장' }))) return;
    if (endVal && endVal <= startVal && !(await Ask.confirm(`종료(${endVal})가 시작(${startVal})보다 빨라요.\n다음날 ${endVal}에 끝나는 일정인가요?`))) return;

    const artists = (window.hqStore ? window.hqStore.getArtists() : []) || [];
    const vehicles = (window.hqStore ? window.hqStore.getVehicles() : []) || [];
    const managers = (window.hqStore ? window.hqStore.getManagers() : []) || [];
    const isAll = artistId === 'ALL';
    const art = isAll ? null : artists.find(a => a.id === artistId);
    const veh = vehicles.find(x => x.id === vehicleId);
    const mgr = managers.find(m => m.id === managerId);
    const prev = editId ? (window.hqStore?.getSchedules?.() || []).find(s => s.id === editId) : null;
    const ownBefore = prev && window.hqStore?.canEditOwnSchedule?.(prev) ? JSON.parse(JSON.stringify(prev)) : null;

    const schData = {
      ...(prev || {}),
      id: editId || ('sch_' + Date.now()),
      title, artistId, artistIds: isAll ? artists.map(a => a.id) : [artistId],
      artistName: isAll ? '전체 아티스트 (전원)' : (art ? art.name : '아티스트'),
      targetMembers: 'ALL', category: category || 'music_show',
      date: dateVal, startTime: startVal, endTime: endVal || startVal,
      managerId, managerName: mgr ? mgr.name : '', vehicleId, vehicleName: veh ? veh.name : '',
      location: locationVal, locationAddress: addressVal || locationVal,
      status: prev?.status || '확정', isSecret, secretLevel: isSecret ? 'confidential' : 'public',
      shop: shopNeeded ? { needed: true, name: shopName || shopAddr, address: shopAddr || shopName, durationMin: Number(prev?.shop?.durationMin) || 90 } : { needed: false },
      departure: depVal ? { place: depVal, address: depVal } : { place: '출발지 미정', address: '' },
    };
    // 12/25: 출발지 칸을 안 바꿨으면 원래 출발지 그대로 (칸에는 주소만 보여서, 시각만 고쳐도 '압구정 숙소' 이름이 주소로 바뀌던 것)
    const pd = prev && prev.departure;
    if (pd && typeof pd === 'object' && !pd.chained && depVal && depVal === (pd.address || pd.place)) schData.departure = { ...pd };
    if (editId) delete schData.timeline;   // 수정하면 동선 다시 계산
    // '해외 투어' 칩: ✈️ 비행기 탑승(true) / 🎤 현지 일정(false) — 안 고르면 글자 규칙
    const flightVal = g('m-sch-flight')?.value || '';
    if (schData.category === 'overseas' && flightVal) schData.flight = flightVal === 'true'; else delete schData.flight;
    // 같은 날 앞 일정 현장에서 이어서 출발 → 출발지는 앞 현장 주소, 기상 단계 없음
    const chainPrev = this._chainPrevFor({ date: dateVal, start: startVal, managerId, artistId, excludeId: editId });
    const chained = !!(chainPrev && depVal && depVal === chainPrev.location);
    if (chained) schData.departure = { place: chainPrev.location, address: chainPrev.locationAddress || chainPrev.location, chained: true, fromScheduleId: chainPrev.id };

    const conflicts = this._findConflicts(schData);
    if (conflicts.length && !(await Ask.confirm(`같은 시간에 겹치는 일정이 있어요.\n\n${conflicts.slice(0, 3).join('\n')}\n\n그래도 저장할까요?`, { okLabel: '저장' }))) return;
    // 앞 일정 끝 + 이동 시간이 도착 목표보다 늦으면 저장 전에 물어봄
    if (chained) {
      const late = await this._chainLate(chainPrev, schData);
      if (late && !(await Ask.confirm(`앞 일정이 ${chainPrev.endTime}에 끝나 ${late.arrive}쯤 도착해요.\n(도착 목표 ${late.target} · 이동 약 ${typeof fmtMinKo === 'function' ? fmtMinKo(late.travel) : late.travel + '분'})\n그대로 저장할까요?`, { okLabel: '저장' }))) return;
    }

    const btn = g('m-sch-submit');
    const label = btn ? btn.textContent : '';
    // 12/25: 인터넷이 끊겨 기기에만 저장됐으면 그렇게 말하고(본사에 간 것처럼 읽히지 않게), 창을 닫음
    //   (서버 전송 실패를 '저장하지 못했어요'로 알리고 창을 남겨, 다시 누르면 새 일정이 두 개 생기던 것도 같이)
    let queued = navigator.onLine === false;
    const soft = async (fn) => { try { return await fn(); } catch (e) { if (!e || !e.localSaved) throw e; queued = true; } };
    this._submittingSchedule = true;
    if (btn) { btn.disabled = true; btn.style.opacity = '0.7'; btn.textContent = '동선 계산 중… (최대 10초)'; }
    try {
      try { if (depVal && !chained) localStorage.setItem('rp_default_departure', depVal); } catch (e) { }
      // 동선 계산은 저장 함수(saveSchedule) 안에서 한 번만 (10초 넘으면 추정값으로)
      if (window.hqStore && typeof window.hqStore.saveSchedule === 'function') {
        if (editId && window.hqStore.updateSchedule) {
          const before = (window.hqStore.getSchedules?.() || []).find(s => s.id === editId);
          schData.timeline = await window.hqStore.buildTimelineCapped(schData);
          if (before && window.hqStore.carryTimelineProgress) schData.timeline = window.hqStore.carryTimelineProgress(before, schData);   // 이미 누른 출발·완료는 그대로 (본사 저장과 같게)
          await soft(() => window.hqStore.updateSchedule(editId, schData));
          this._lastChange = Home.timeDiff(before, schData);
          // 01/02 정밀 점검: 끝 시각을 바꾸면(녹음 연장 등) 이 현장에서 이어서 출발하는 일정도 다시 계산 (본사 저장의 11/27 규칙과 같게)
          //   전엔 녹음 20:30까지인데 다음 라디오가 예전 그대로 '19:55 녹음실 출발'로 남았음
          if (before && before.date === schData.date && String(before.endTime || '') !== String(schData.endTime || '')) {
            try { this._chainFollowNote = await this._refollowChain(editId, schData); } catch (e) { this._chainFollowNote = ''; }
          }
          await soft(() => window.hqStore.addStatusLog?.(editId, { label: `[일정 수정] ${title} ${dateVal} ${startVal}`, managerName: window.SupabaseClient?.currentProfile?.name || '', ack: managerId && managerId !== window.SupabaseClient?.currentUser?.id ? { need: true, managerId } : undefined }));
        } else {
          await soft(() => window.hqStore.saveSchedule(schData));
        }
      } else {
        State.addSchedule(schData);
      }
      App.closeModal();
      const diff = editId ? this._lastChange : null; this._lastChange = null;
      const follow = this._chainFollowNote || ''; this._chainFollowNote = '';
      const gone = [follow, this._departGone(schData.id), typeof sleepGapNote === 'function' ? sleepGapNote((window.hqStore?.getSchedules?.() || []).find(x => x && x.id === schData.id) || schData, window.hqStore?.getSchedules?.() || []) : ''].filter(Boolean).join('\n');
      if (ownBefore && !queued) this._tellHqOwnEdit(ownBefore, schData);   // 매니저가 직접 고친 것은 본사에 알림 (기다리지 않음)
      const indieAcc = typeof Plan !== 'undefined' && Plan.isIndie();
      const okTxt = queued ? `기기에 저장했어요 · 인터넷이 연결되면 ${indieAcc ? '서버에 올려요' : '본사에 보내요'}` : editId ? '✅ 일정을 수정했어요' : '✅ 일정이 등록됐어요';
      // 12/27 정밀 점검: 끊긴 채 저장하면 주소를 못 찾아 이동 시간을 거리로 대충 계산함 → 한 줄 알림 (기상이 1시간쯤 이르게 잡혀도 모름)
      let rough = '';
      try {
        const tlR = ((window.hqStore?.getSchedules?.() || []).find(x => x && x.id === schData.id) || schData).timeline || [];
        if (navigator.onLine === false && tlR.some(st => /이동 약 \d+분[^]*추정/.test(String(st && st.desc || ''))))
          rough = '인터넷이 끊겨 이동 시간은 대충 계산했어요. 연결되면 이 일정을 열어 [수정 → 저장]을 한 번 눌러 주세요.';
      } catch (e) { rough = ''; }
      if (diff || gone || rough) Ask.alert([okTxt, rough, gone, diff].filter(Boolean).join('\n'), { okLabel: '확인' });
      else U.toast(okTxt);
      if (window.Ads) Ads.moment(editId ? 'schedule-edit' : 'schedule');
      const parts = dateVal.split('-').map(Number);
      if (parts.length === 3) this.selectedDate = new Date(parts[0], parts[1] - 1, parts[2]);
      this.render();
    } catch (err) {
      U.toast('저장하지 못했어요: ' + (err?.message || err));
      if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.textContent = label; }
    } finally {
      this._submittingSchedule = false;
    }
  },

  // 01/02: 앞 일정(id)의 끝 시각이 바뀌면 그 현장에서 이어서 출발하는 같은 날 일정을 다시 저장해 동선을 새로 계산 (출발 = max(계산 출발, 앞 일정 끝))
  async _refollowChain(id, cur) {
    const all = window.hqStore?.getSchedules?.() || [];
    const deps = all.filter(s => s && s.id !== id && s.date === cur.date && s.departure && typeof s.departure === 'object'
      && s.departure.chained && s.departure.fromScheduleId === id && !['취소', 'cancelled'].includes(s.status));
    const depOf = (tl) => (Array.isArray(tl) ? tl : []).find(x => x && /^\[(픽업|현장 이동)/.test(String(x.label || '')));
    const lines = [];
    for (const d of deps) {
      const before = depOf(d.timeline);
      if ((Array.isArray(d.timeline) ? d.timeline : []).some(x => x && (x.done || x.moving))) continue;   // 이미 출발한 일정은 그대로
      const next = JSON.parse(JSON.stringify(d)); delete next.chainLateMin;
      try { window.hqStore._previewTL = null; } catch (e) { }
      try { await window.hqStore.saveSchedule(next); } catch (e) { if (!(e && e.localSaved)) continue; }
      const saved = (window.hqStore.getSchedules() || []).find(x => x.id === d.id) || next;
      const a = depOf(saved.timeline);
      const ot = before ? String(before.time || '').slice(0, 5) : '', nt = a ? String(a.time || '').slice(0, 5) : '';
      const late = /(\d+)분 늦음/.exec(String((a && a.desc) || ''));
      if (ot !== nt || late) lines.push(`↪ ${String(d.startTime || '').slice(0, 5)} ${d.title || ''}: 출발 ${ot || '-'} → ${nt || '-'}${late ? ` (약 ${late[1]}분 늦게 도착)` : ''}`);
    }
    return lines.join('\n');
  },

  // 12/25 대표 결정: 매니저가 본인이 등록한 일정을 고치면 본사 로드톡으로 무엇이 바뀌었는지 보냄
  async _tellHqOwnEdit(before, after) {
    try {
      const rows = [['title', '일정명'], ['date', '날짜'], ['startTime', '시작'], ['endTime', '종료'], ['location', '장소'], ['vehicleName', '차량']]
        .filter(([k]) => String(before[k] || '') !== String(after[k] || '')).map(([k, l]) => `${l} ${before[k] || '없음'} → ${after[k] || '없음'}`);
      const depOf = (s) => (s.departure && typeof s.departure === 'object' ? s.departure.address || s.departure.place : s.departure) || '';
      const shopOf = (s) => (s.shop && s.shop.needed ? s.shop.name || '샵' : '');
      if (depOf(before) !== depOf(after)) rows.push(`출발지 ${depOf(before) || '없음'} → ${depOf(after) || '없음'}`);
      if (shopOf(before) !== shopOf(after)) rows.push(`샵 ${shopOf(before) || '없음'} → ${shopOf(after) || '없음'}`);
      if (!rows.length) return;
      if (!window.Chat?.available?.()) throw new Error('offline');
      const who = after.isSecret ? '비공개 일정' : `${after.artistName ? after.artistName + ' · ' : ''}${before.title || ''} (${before.date} ${before.startTime || ''})`;
      await window.Chat.sendNotice({ title: '매니저가 일정을 수정했어요', content: `${who}\n${after.isSecret ? '자세한 내용은 일정에서 확인해 주세요' : rows.join('\n')}` });
    } catch (e) { U.toast('일정은 고쳤지만 본사 알림은 보내지 못했어요. 로드톡으로 알려 주세요.'); }
  },

  // 12-24: 급히 등록한 일정의 첫 출발 시각이 이미 지났으면 '첫 출발 14:38이 이미 지났어요 …' (아직 시작 전이고 아무 단계도 안 눌렀을 때만)
  _departGone(id) {
    try {
      const s = (window.hqStore?.getSchedules?.() || []).find(x => x && x.id === id);
      const tl = s && Array.isArray(s.timeline) ? s.timeline : [];
      const i = tl.findIndex(x => x && x.time && /^\[(픽업|현장 이동)/.test(String(x.label || '')));
      const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String((s && s.date) || ''));
      const a = i >= 0 ? /^(\d{1,2}):(\d{2})/.exec(String(tl[i].time)) : null, b = /^(\d{1,2}):(\d{2})/.exec(String((s && s.startTime) || ''));
      if (!d || !a || !b || tl.some(x => x && (x.moving || x.done))) return '';
      const off = (State.stepDayOffsets(tl, s.startTime) || [])[i] || 0;
      const dep = new Date(+d[1], +d[2] - 1, +d[3] + off, +a[1], +a[2]).getTime(), start = new Date(+d[1], +d[2] - 1, +d[3], +b[1], +b[2]).getTime();
      const min = Math.floor((Date.now() - dep) / 60000);
      if (min < 1 || Date.now() >= start) return '';
      return `첫 출발 ${String(tl[i].time).slice(0, 5)}이 이미 지났어요 (${min >= 60 ? `${Math.floor(min / 60)}시간${min % 60 ? ` ${min % 60}분` : ''}` : `${min}분`} 전). 늦을 수 있으니 바로 출발해 주세요.`;
    } catch (e) { return ''; }
  },

  // 이어서 출발: 앞 일정 끝 + 이동 시간 > 도착 목표면 { arrive, target, travel } (늦지 않으면 null)
  async _chainLate(prevSch, sch) {
    const hm2m = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : NaN; };
    const m2hm = (v) => { v = ((v % 1440) + 1440) % 1440; return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
    const end = hm2m(prevSch.endTime), start = hm2m(sch.startTime);
    if (!Number.isFinite(end) || !Number.isFinite(start)) return null;
    const buf = typeof arriveBufferFor === 'function' ? arriveBufferFor(sch) : 10;
    const target = start - buf;
    let travel = 40;
    try {
      const from = prevSch.locationAddress || prevSch.location, to = sch.locationAddress || sch.location;
      const r = window.hqStore?.getTravelDuration
        ? await Promise.race([window.hqStore.getTravelDuration(from, to, 40, sch.date, m2hm(target)), new Promise(ok => setTimeout(() => ok(null), 6000))]) : null;
      if (r && Number(r.minutes) > 0) travel = Math.round(Number(r.minutes));
    } catch (e) { }
    const arrive = end + travel;
    return arrive > target ? { arrive: m2hm(arrive), target: m2hm(target), travel } : null;
  },

  // 일정 수정 전후 시각 비교 → '바뀐 시간' 글 (바뀐 게 없으면 '')
  timeDiff(before, after) {
    if (!before || !after) return '';
    const pick = (sch) => {
      const tl = Array.isArray(sch.timeline) ? sch.timeline : [];
      // 자정 전으로 넘어간 단계(dayOffset < 0)는 '전날 23:25'처럼
      const f = (re) => { const st = tl.find(x => re.test(x.label || '')); return st && st.time ? `${Number(st.dayOffset) < 0 ? '전날 ' : ''}${st.time}` : ''; };
      return { 날짜: sch.date || '', 기상: f(/^\[기상/), 출발: f(/^\[(현장 이동|픽업|샵 이동)/), 시작: sch.startTime || '', 종료: sch.endTime || '' };
    };
    const a = pick(before), b = pick(after);
    const rows = Object.keys(a).filter(k => a[k] && b[k] && a[k] !== b[k]).map(k => `${k} ${a[k]} → ${b[k]}`);
    return rows.length ? '바뀐 시간\n' + rows.join('\n') : '';
  },

  // 상세보기 [삭제] (본사 계정)
  async deleteScheduleFromApp(id) {
    const sch = (window.hqStore?.getSchedules?.() || []).find(s => s.id === id);
    if (!sch) return;
    const cancelled = ['취소', 'cancelled'].includes(sch.status);
    // 이미 취소된 일정: 되살리기 / 완전히 지우기
    if (cancelled) {
      const a = await Ask.confirm(`"${sch.title}" 은(는) 취소된 일정이에요.\n다시 살리면 동선·알림이 돌아와요. 완전히 지우면 기록도 없어져요.`, { okLabel: '완전히 삭제', danger: true, extraLabel: '↩️ 다시 살리기', cancelLabel: '닫기' });
      if (a === 'extra') {
        try { await window.hqStore.updateSchedule(id, { status: '예정' }); U.toast('일정을 다시 살렸어요.'); this.render(); }
        catch (err) { U.toast('바꾸지 못했어요: ' + (err?.message || err)); }
        return;
      }
      if (a !== true) return;
    } else {
      // 우천 취소 등: 지우지 않고 '취소됨'으로 남기면 기록·경비 연결이 유지됨
      const a = await Ask.confirm(`"${sch.title}" (${sch.date} ${sch.startTime}) 일정을 어떻게 할까요?\n'취소됨으로 남기기'는 기록·경비를 남기고 동선·알림에서만 빼요.\n'삭제'는 ${(window.Plan && typeof Plan.isIndie === 'function' && Plan.isIndie()) ? '내 화면에서' : '담당 매니저 화면에서도'} 완전히 사라져요.`, { okLabel: '삭제', danger: true, extraLabel: '🌧️ 취소됨으로 남기기 (기록 유지)', cancelLabel: '닫기' });
      if (a === 'extra') {
        const why = await Ask.text({ title: '취소 이유 (선택)', placeholder: '예: 우천 취소', value: '' });
        if (why === null) return;
        const stamp = new Date(); const hm = `${String(stamp.getHours()).padStart(2, '0')}:${String(stamp.getMinutes()).padStart(2, '0')}`;
        const note = `[취소 ${stamp.getMonth() + 1}/${stamp.getDate()} ${hm}] ${String(why || '').trim() || '일정 취소'}`;
        try {
          await window.hqStore.updateSchedule(id, { status: '취소', notes: [note, sch.notes].filter(Boolean).join('\n') });
          U.toast('취소됨으로 남겼어요. 동선·알림에서는 빠져요.'); this.render();
        } catch (err) { U.toast('바꾸지 못했어요: ' + (err?.message || err)); return; }
        // 현장 담당자 번호가 있으면 취소 안내 문자 초안을 열지 물어봄 (번호가 없으면 묻지 않음)
        if (sch.contactPhone && window.DraftSheet && (await Ask.confirm('현장 담당자에게 취소를 알릴까요?', { okLabel: '문자 초안', cancelLabel: '닫기' }))) {
          window.DraftSheet.afterHqChange(sch, { ...sch, status: '취소' }, false);
        }
        return;
      }
      if (a !== true) return;
    }
    try { await window.hqStore.deleteSchedule(id); U.toast('🗑️ 일정을 삭제했어요.'); this.render(); }
    catch (err) { U.toast('삭제하지 못했어요: ' + (err?.message || err)); }
  }
};
