/* ===================================================
   HQ Enterprise Master Scheduler — Interactive Controller
   =================================================== */

const ARTIST_ICON_SVGS = {
  star: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  zap: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  mic: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`,
  film: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m4 4 3 4"/><path d="m11 4 3 4"/><path d="m18 4 3 4"/><line x1="2" y1="8" x2="22" y2="8"/></svg>`,
  crown: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>`,
  music: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`,
  heart: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  sparkle: (s) => `<svg width="${esc(s)}" height="${esc(s)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`
};

// ── 🎨 아티스트 고유 활동 유형별 라인 SVG 아이콘 헬퍼 ──
function getArtistTypeIcon(art, size = 14) {
  if (!art) return ARTIST_ICON_SVGS.star(size);
  if (art.icon && ARTIST_ICON_SVGS[art.icon]) {
    return ARTIST_ICON_SVGS[art.icon](size);
  }
  const nameStr = (art.name || '').toLowerCase();
  const typeStr = (art.type || '').toLowerCase();
  
  // 배우 / 드라마 / 차은호
  if (typeStr.includes('배우') || typeStr.includes('actor') || nameStr.includes('은호') || nameStr.includes('eunho')) {
    return ARTIST_ICON_SVGS.film(size);
  }
  // 솔로 / 보컬 / 유나
  if (typeStr.includes('솔로') || typeStr.includes('solo') || typeStr.includes('보컬') || nameStr.includes('유나') || nameStr.includes('yuna')) {
    return ARTIST_ICON_SVGS.mic(size);
  }
  // 보이그룹 / 밴드 / 에이펙스
  if (typeStr.includes('보이') || typeStr.includes('boy') || nameStr.includes('에이펙스') || nameStr.includes('apex')) {
    return ARTIST_ICON_SVGS.zap(size);
  }
  // 밴드 / 음악
  if (typeStr.includes('밴드') || typeStr.includes('band')) {
    return ARTIST_ICON_SVGS.music(size);
  }
  // MC / 방송인
  if (typeStr.includes('mc') || typeStr.includes('방송')) {
    return ARTIST_ICON_SVGS.crown(size);
  }
  // 걸그룹 / 아이돌 / 루나스 / 기본
  return ARTIST_ICON_SVGS.star(size);
}

const ARTIST_TYPE_COLORS = {
  star: '#ec4899',    // 별/걸그룹 (핑크)
  zap: '#3b82f6',     // 번개/보이 (블루)
  mic: '#f59e0b',     // 마이크/솔로 (앰버)
  film: '#8b5cf6',    // 슬레이트/배우 (퍼플)
  crown: '#10b981',   // 왕관/MC (에메랄드)
  music: '#06b6d4',   // 음표/밴드 (시안)
  heart: '#f43f5e',   // 하트 (로즈)
  sparkle: '#4C57D6'  // 스파클 (인디고)
};

// Global Admin Interface
window.Admin = {
  // 일정 등록 창 '해외 투어' 칩: val 이 있으면 고름(같은 걸 다시 누르면 해제), null 이면 모양·보이기만 다시
  pickFlight(val) {
    const h = document.getElementById('form-flight'), row = document.getElementById('form-flight-row');
    if (!h || !row) return;
    if (val !== null && val !== undefined) h.value = h.value === val ? '' : val;
    row.style.display = document.getElementById('form-category')?.value === 'overseas' ? 'flex' : 'none';
    row.querySelectorAll('[data-flight]').forEach(b => {
      const on = b.dataset.flight === h.value;
      b.style.borderColor = on ? '#4C57D6' : '#cbd5e1'; b.style.background = on ? '#EEF0FD' : '#fff'; b.style.color = on ? '#2B338F' : '#475569';
    });
  },

  getArtistTypeIcon(art, size = 14) {
    return getArtistTypeIcon(art, size);
  },

  selectArtistIcon(iconKey) {
    const iconInput = document.getElementById('new-artist-icon');
    if (iconInput) iconInput.value = iconKey;

    const assignedColor = ARTIST_TYPE_COLORS[iconKey] || '#4C57D6';
    const colorInput = document.getElementById('new-artist-color');
    if (colorInput) colorInput.value = assignedColor;

    const picker = document.getElementById('artist-icon-picker');
    if (picker) {
      picker.querySelectorAll('.artist-icon-opt').forEach(opt => {
        if (opt.dataset.icon === iconKey) {
          opt.style.borderColor = assignedColor;
          opt.style.borderWidth = '1.5px';
          opt.style.color = assignedColor;
          opt.style.boxShadow = `0 2px 8px ${assignedColor}33`;
          opt.classList.add('active');
        } else {
          opt.style.borderColor = '#cbd5e1';
          opt.style.borderWidth = '1px';
          opt.style.color = '#5B616E';
          opt.style.boxShadow = 'none';
          opt.classList.remove('active');
        }
      });
    }
  },

  selectArtistColor(colorHex) {
    const colorInput = document.getElementById('new-artist-color');
    if (colorInput) {
      colorInput.value = colorHex;
    }
  },

  onMemberListInput(val) {
    if (!val) return;
    const list = val.split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
    const membersInput = document.getElementById('new-artist-members');
    if (membersInput && list.length > 0) {
      membersInput.value = list.length;
    }
  },

  renderScheduleMemberSelector(artistId, targetMembers = 'ALL') {
    const wrap = document.getElementById('form-member-select-group');
    const container = document.getElementById('form-member-chips');
    const hiddenInput = document.getElementById('form-selected-members');
    if (!wrap || !container || !hiddenInput) return;

    const artists = window.hqStore ? window.hqStore.getArtists() : [];
    const art = artists.find(a => a.id === artistId);

    if (!art || !art.memberList || art.memberList.length <= 1) {
      wrap.style.display = 'none';
      hiddenInput.value = 'ALL';
      return;
    }

    wrap.style.display = 'block';
    let currentSelected = targetMembers;
    if (typeof currentSelected === 'string' && currentSelected.startsWith('[')) {
      try { currentSelected = JSON.parse(currentSelected); } catch(e) {}
    }

    const isAll = !currentSelected || currentSelected === 'ALL' || (Array.isArray(currentSelected) && currentSelected.length === art.memberList.length);
    let selectedArr = isAll ? [] : (Array.isArray(currentSelected) ? currentSelected : [currentSelected]);

    let html = `
      <button type="button" class="member-chip-btn ${isAll ? 'active' : ''}" data-member="ALL"
        style="padding:5px 12px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer; transition:all 0.15s; border:1px solid ${isAll ? '#4C57D6' : '#cbd5e1'}; background:${isAll ? '#4C57D6' : '#ffffff'}; color:${isAll ? '#ffffff' : '#475569'};">
        ✨ 전체 (완전체)
      </button>
    `;

    art.memberList.forEach(m => {
      const sel = !isAll && selectedArr.includes(m);
      html += `
        <button type="button" class="member-chip-btn ${sel ? 'active' : ''}" data-member="${esc(m)}"
          style="padding:5px 12px; border-radius:6px; font-size:12px; font-weight:700; cursor:pointer; transition:all 0.15s; border:1px solid ${sel ? '#4C57D6' : '#cbd5e1'}; background:${sel ? 'rgba(59, 69, 196,0.15)' : '#ffffff'}; color:${sel ? '#2B338F' : '#475569'};">
          👤 ${esc(m)}
        </button>
      `;
    });

    container.innerHTML = html;

    container.querySelectorAll('.member-chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.member;
        if (m === 'ALL') {
          hiddenInput.value = 'ALL';
          Admin.renderScheduleMemberSelector(artistId, 'ALL');
        } else {
          let nextArr = isAll ? [m] : [...selectedArr];
          if (!isAll) {
            if (nextArr.includes(m)) {
              nextArr = nextArr.filter(x => x !== m);
            } else {
              nextArr.push(m);
            }
          }
          if (nextArr.length === 0 || nextArr.length === art.memberList.length) {
            hiddenInput.value = 'ALL';
            Admin.renderScheduleMemberSelector(artistId, 'ALL');
          } else {
            hiddenInput.value = JSON.stringify(nextArr);
            Admin.renderScheduleMemberSelector(artistId, nextArr);
          }
        }
      });
    });
  },

  updateHeaderUserInfo() {
    const comp = localStorage.getItem('bp_company_name') || localStorage.getItem('reg_company_name') || 'STAR';
    const ceo = localStorage.getItem('bp_user_name') || '관리자';

    const brandEl = document.getElementById('hq-brand-title');
    if (brandEl) brandEl.textContent = comp === 'STAR' ? '본사' : comp;

    const compSubEl = document.getElementById('header-company-sub');
    if (compSubEl) compSubEl.textContent = `${comp} 통합 일정 관리`;

    const dropComp = document.getElementById('dropdown-user-company');
    if (dropComp) dropComp.textContent = comp;

    const headerNameEl = document.getElementById('header-user-name');
    if (headerNameEl) headerNameEl.textContent = `${ceo} 대표님`;

    const dropNameEl = document.getElementById('dropdown-user-name');
    if (dropNameEl) dropNameEl.textContent = `${ceo} 대표님`;

    this.checkSystemAdminAccess();
  },

  // ── ⚙️ 상단 환경 설정 (소속사/대표자 프로필 및 일정 역산 버퍼) ──
  openAdminSettingsModal() {
    const modal = document.getElementById('modal-admin-settings');
    if (!modal) return;
    
    // 1. 소속사 & 대표자명 로드
    const compName = localStorage.getItem('bp_company_name') || localStorage.getItem('reg_company_name') || '';
    const ceoName = localStorage.getItem('bp_user_name') || '';
    const compInput = document.getElementById('setting-company-name');
    const ceoInput = document.getElementById('setting-ceo-name');
    if (compInput) compInput.value = compName;
    if (ceoInput) ceoInput.value = ceoName;

    // 2. 버퍼 기본값 로드
    const shopBuf = localStorage.getItem('bp_buffer_shop') || '90';
    const travelBuf = localStorage.getItem('bp_buffer_travel') || '10';
    const waitBuf = localStorage.getItem('bp_buffer_wait') || '10';
    const shopInput = document.getElementById('setting-buffer-shop');
    const travelInput = document.getElementById('setting-buffer-travel');
    const waitInput = document.getElementById('setting-buffer-wait');
    if (shopInput) shopInput.value = shopBuf;
    if (travelInput) travelInput.value = travelBuf;
    if (waitInput) waitInput.value = waitBuf;

    // 3. 지연 판단 · 알림 / 4. 권한 인원
    const lateSel = document.getElementById('setting-late-min');
    if (lateSel) { const v = localStorage.getItem('hq_late_minutes') || '10'; lateSel.value = ['5', '10', '15', '20', '30'].includes(v) ? v : '10'; }
    const lateAlert = document.getElementById('setting-late-alert');
    if (lateAlert) lateAlert.checked = localStorage.getItem('hq_late_alert') !== '0';
    try {
      const mgrs = window.hqStore.getManagers() || [];
      const hq = mgrs.filter(m => ['ceo', 'hq_admin'].includes(m.role)).length;
      const c1 = document.getElementById('setting-count-hq'); if (c1) c1.textContent = hq + '명';
      const c2 = document.getElementById('setting-count-mgr'); if (c2) c2.textContent = (mgrs.length - hq) + '명';
    } catch (e) { }

    modal.classList.add('active');
  },

  closeAdminSettingsModal() {
    const modal = document.getElementById('modal-admin-settings');
    if (modal) modal.classList.remove('active');
  },

  async saveAdminSettings() {
    const compInput = document.getElementById('setting-company-name');
    const ceoInput = document.getElementById('setting-ceo-name');
    const shopInput = document.getElementById('setting-buffer-shop');
    const travelInput = document.getElementById('setting-buffer-travel');
    const waitInput = document.getElementById('setting-buffer-wait');

    if (compInput && compInput.value.trim()) {
      const comp = compInput.value.trim();
      localStorage.setItem('bp_company_name', comp);
      localStorage.setItem('reg_company_name', comp);
    }

    if (ceoInput && ceoInput.value.trim()) {
      const ceo = ceoInput.value.trim();
      localStorage.setItem('bp_user_name', ceo);
    }

    this.updateHeaderUserInfo();

    const shopVal = shopInput ? shopInput.value : '90';
    const travelVal = travelInput ? travelInput.value : '10';
    const waitVal = waitInput ? waitInput.value : '10';

    localStorage.setItem('bp_buffer_shop', shopVal);
    localStorage.setItem('bp_buffer_travel', travelVal);
    localStorage.setItem('bp_buffer_wait', waitVal);
    const lateSel = document.getElementById('setting-late-min');
    if (lateSel) localStorage.setItem('hq_late_minutes', lateSel.value);
    const lateAlert = document.getElementById('setting-late-alert');
    if (lateAlert) localStorage.setItem('hq_late_alert', lateAlert.checked ? '1' : '0');

    // 저장된 기본값으로 오늘 이후 일정의 동선을 '그날 교통 예측'으로 다시 계산 (12-10 고침)
    //  - 예전: 한 건씩 오래 계산하는 동안 화면에 아무 표시가 없었고(휴대폰에서 '반응 없음'),
    //    다 끝나도 이 기기에만 저장돼 서버엔 안 올라갔고, 일정마다 다르게 넣은 메이크업 시간을 기본값으로 덮어씀
    //  - 지금: 버튼에 진행 상황, 3건씩 함께 계산, 일정마다 서버에 저장, 메이크업 시간은 비어 있을 때만 기본값
    const btn = document.querySelector('button[onclick="Admin.saveAdminSettings()"]');
    const label = btn ? btn.textContent : '';
    let done = 0, failed = 0, total = 0;
    try {
      if (window.hqStore && window.hqStore.getSchedules) {
        const _d = new Date(); const todayKey = `${_d.getFullYear()}-${String(_d.getMonth() + 1).padStart(2, '0')}-${String(_d.getDate()).padStart(2, '0')}`;
        const list = window.hqStore.getSchedules().filter(sch => String(sch.date || '') >= todayKey
          && !['취소', 'cancelled', '완료', 'completed'].includes(sch.status)
          && !(Array.isArray(sch.timeline) && sch.timeline.some(t => t.done || t.moving)));
        total = list.length;
        if (btn) { btn.disabled = true; btn.textContent = `동선 다시 계산 중 0/${total}`; }
        const one = async (sch0) => {
          const sch = JSON.parse(JSON.stringify(sch0));
          if (sch.shop && sch.shop.needed && !Number(sch.shop.durationMin)) sch.shop.durationMin = Number(shopVal) || 90;
          try {
            const tl = window.hqStore.buildTimelineCapped ? await window.hqStore.buildTimelineCapped(sch, 25000)
              : await window.hqStore.generateSmartTimelineAsync(sch);
            await window.hqStore.updateSchedule(sch.id, { timeline: tl, shop: sch.shop });
          } catch (e) { failed++; console.warn('동선 다시 계산 실패:', sch.title, e); }
          done++;
          if (btn) btn.textContent = `동선 다시 계산 중 ${done}/${total}`;
        };
        const queue = list.slice();
        await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
      }
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = label; }
    }
    const msg = total ? `저장했어요. 오늘 이후 일정 ${total - failed}건의 동선을 그날 교통 예측으로 다시 계산했어요${failed ? ` (${failed}건 실패)` : ''}.` : '저장했어요.';
    alert(msg);
    this.closeAdminSettingsModal();
    window.location.reload();
  },

  // ── 🔒 시스템 설정(서버 주소·키 변경)은 개발용 PC(localhost)에서만 — 운영 화면에서는 숨김 ──
  checkSystemAdminAccess() {
    const isMasterAdmin = ['localhost', '127.0.0.1'].includes(location.hostname) || location.protocol === 'file:';
    
    const btn = document.getElementById('btn-open-settings');
    if (btn) {
      btn.style.display = isMasterAdmin ? 'flex' : 'none';
    }
    return isMasterAdmin;
  },

  // ── 🔧 사이드바 시스템 관리자 설정 (Supabase 클라우드 연동 및 백업/복원) ──
  openSystemSettingsModal() {
    if (!this.checkSystemAdminAccess()) {
      alert('🔒 시스템 관리자(대표자) 권한이 있는 계정만 접근할 수 있어요.');
      return;
    }

    const modal = document.getElementById('modal-system-settings');
    if (!modal) return;

    // Supabase 설정 로드 및 뱃지 상태 업데이트
    const cfg = window.SupabaseClient ? window.SupabaseClient.getConfig() : { url: '', anonKey: '' };
    const urlInput = document.getElementById('sys-supabase-url');
    const keyInput = document.getElementById('sys-supabase-key');
    if (urlInput) urlInput.value = cfg.url || 'https://gohxflsyhogyxantnlig.supabase.co';
    if (keyInput) keyInput.value = cfg.anonKey || 'sb_publishable_4BiVB8PhD5kk1Dvtvf6Hkw_8YZL0Mwa';

    const badge = document.getElementById('system-supabase-badge');
    if (badge) {
      if (window.SupabaseClient && window.SupabaseClient.client) {
        badge.textContent = '클라우드 DB 연동됨';
        badge.style.background = '#dcfce7';
        badge.style.color = '#15803d';
        badge.style.borderColor = '#bbf7d0';
      } else {
        badge.textContent = '로컬 스토리지 모드';
        badge.style.background = '#f1f5f9';
        badge.style.color = '#5B616E';
        badge.style.borderColor = '#cbd5e1';
      }
    }

    modal.classList.add('active');
  },

  closeSystemSettingsModal() {
    const modal = document.getElementById('modal-system-settings');
    if (modal) modal.classList.remove('active');
  },

  saveSystemSettings() {
    const urlInput = document.getElementById('sys-supabase-url');
    const keyInput = document.getElementById('sys-supabase-key');

    if (urlInput && keyInput && urlInput.value.trim() && keyInput.value.trim()) {
      if (window.SupabaseClient && typeof window.SupabaseClient.setConfig === 'function') {
        window.SupabaseClient.setConfig(urlInput.value.trim(), keyInput.value.trim());
      }
    }

    alert('✅ 클라우드 데이터베이스 설정이 성공적으로 저장됐어요!');
    this.closeSystemSettingsModal();
  },

  async exportAllDataBackup() {
    try {
      const artists = await window.hqStore.getArtists();
      const managers = await window.hqStore.getManagers();
      const vehicles = await window.hqStore.getVehicles();
      const schedules = await window.hqStore.getSchedules();

      const backupData = {
        exportDate: new Date().toISOString(),
        companyName: localStorage.getItem('bp_company_name') || 'STAR',
        artists,
        managers,
        vehicles,
        schedules
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      downloadAnchor.setAttribute("download", `manager_planner_backup_${todayStr}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      alert('백업 파일 생성 중 오류가 발생했어요: ' + e.message);
    }
  },

  async importAllDataBackup(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!(await Ask.confirm('현재 등록된 데이터를 백업 파일 데이터로 교체 및 복원할까요?'))) {
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (Array.isArray(data.artists)) await window.hqStore.saveArtists(data.artists);
        if (Array.isArray(data.managers)) await window.hqStore.saveManagers(data.managers);
        if (Array.isArray(data.vehicles)) await window.hqStore.saveVehicles(data.vehicles);
        if (Array.isArray(data.schedules)) await window.hqStore.saveSchedules(data.schedules);

        if (data.companyName) {
          localStorage.setItem('bp_company_name', data.companyName);
        }

        alert('✅ 데이터 백업 복원이 완료됐어요! 화면을 새로고침해요.');
        setTimeout(() => window.location.reload(), 1200);
      } catch (err) {
        alert('❌ 백업 파일 복원 실패: JSON 형식이 올바르지 않아요.');
      }
    };
    reader.readAsText(file);
  },

  openSupabaseModal() {
    this.openAdminSettingsModal();
  },

  saveSupabaseConfig() {
    this.saveAdminSettings();
  },

  async resetSupabaseConfig() {
    if ((await Ask.confirm('Supabase 설정을 초기화하고 브라우저 로컬 데이터 모드로 전환할까요?'))) {
      window.SupabaseClient.clearConfig();
      document.getElementById('modal-supabase-config').classList.remove('active');
      window.Admin.updateSupabaseBadge();
      window.location.reload();
    }
  },

  updateSupabaseBadge() {
    const badge = document.getElementById('supabase-status-badge');
    const dot = document.getElementById('supabase-status-dot');
    const text = document.getElementById('supabase-status-text');
    if (!badge || !dot || !text) return;

    if (window.SupabaseClient && window.SupabaseClient.isConfigured) {
      dot.style.background = '#10b981';
      dot.style.boxShadow = '0 0 8px #10b981';
      text.textContent = '클라우드 동기화 중 (Supabase)';
      text.style.color = '#34d399';
      badge.style.borderColor = '#059669';
    } else {
      dot.style.background = '#94a3b8';
      dot.style.boxShadow = 'none';
      text.textContent = '로컬 모드 (설정)';
      text.style.color = '#94a3b8';
      badge.style.borderColor = '#334155';
    }
  },

  // ── 📍 거점 및 샵/숙소/사옥 관리 ──
  currentPlaceFilter: 'ALL',

  // 담당 매니저별 현장 지원 현황을 엑셀에서 열리는 CSV로 내려받기
  // 활동 유형에 따라 멤버 입력칸 조정 (솔로/배우/MC는 1명)
  onArtistTypeChange(type) {
    const solo = ['솔로가수', '배우', 'MC/방송인'].includes(type);
    const members = document.getElementById('new-artist-members');
    const listBox = document.getElementById('artist-member-list-group');
    if (members && solo) members.value = 1;
    if (listBox) listBox.style.display = solo ? 'none' : '';
  },

  async exportExcel() {
    try {
      const schedules = await window.hqStore.getSchedules();
      const managers = await window.hqStore.getManagers();
      const isDone = (s) => s.status === '완료' || s.status === 'completed' || (s.timeline && s.timeline.length && s.timeline.every((t) => t.done));
      // 엑셀 수식 실행 방지: = + - @ 로 시작하는 값 앞에 ' 를 붙임
      const cell = (v) => {
        let t = String(v ?? '');
        if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
        return '"' + t.replace(/"/g, '""') + '"';
      };
      const rows = [['매니저', '연락처', '총 수행 건수', '완료 건수', '완수율(%)']];
      managers.forEach((m) => {
        const mine = schedules.filter((s) => s.managerId === m.id || s.managerName === m.name);
        const done = mine.filter(isDone).length;
        rows.push([m.name, m.phone || '', mine.length, done, mine.length ? Math.round((done / mine.length) * 100) : 0]);
      });
      const csv = '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `manager_support_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      console.error('엑셀 내보내기 실패:', e);
      alert('엑셀 파일을 만들지 못했어요. 잠시 후 다시 시도해 주세요.');
    }
  },

  async openPlaceModal() {
    const modal = document.getElementById('modal-place-management');
    if (!modal) return;
    modal.classList.add('active');
    window.Admin.renderPlaceList();                 // 먼저 가지고 있는 걸로 그려 주고
    await window.hqStore.refreshPlaces();           // 서버에서 받아 다시 그림
    window.Admin.renderPlaceList();
    window.Admin.updatePlaceDatalists();
  },

  // 거점은 서버에 저장돼요. 여기서는 이 기기에 받아 둔 사본을 읽습니다.
  getPlaces() {
    try { return window.hqStore?.getPlaces?.() || []; } catch (e) { return []; }
  },

  filterPlaces(type, btn) {
    window.Admin.currentPlaceFilter = type;
    const tabs = document.querySelectorAll('#place-filter-tabs button');
    tabs.forEach(b => {
      b.classList.remove('active');
      b.style.fontWeight = 'normal';
    });
    if (btn) {
      btn.classList.add('active');
      btn.style.fontWeight = '700';
    }
    window.Admin.renderPlaceList();
  },

  renderPlaceList() {
    const listEl = document.getElementById('place-management-list');
    const countEl = document.getElementById('place-total-count');
    if (!listEl) return;

    let places = window.Admin.getPlaces();
    const totalCount = places.length;
    if (countEl) countEl.textContent = `총 ${totalCount}개 등록됨`;

    if (window.Admin.currentPlaceFilter !== 'ALL') {
      places = places.filter(p => p.type === window.Admin.currentPlaceFilter);
    }

    if (places.length === 0) {
      listEl.innerHTML = `
        <div style="text-align: center; padding: 30px; color: var(--text-dim); font-size: 13px; background: rgba(0,0,0,0.02); border-radius: 8px;">
          등록된 거점이 없어요. 위 폼에서 새로운 거점을 등록해 보세요!
        </div>
      `;
      return;
    }

    const typeMeta = {
      shop: { label: '샵', color: '#ec4899', bg: 'rgba(236, 72, 153, 0.1)' },
      dorm: { label: '숙소', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)' },
      office: { label: '사옥/연습실', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)' },
      etc: { label: '기타', color: '#5B616E', bg: 'rgba(100, 116, 139, 0.1)' }
    };

    listEl.innerHTML = places.map(p => {
      const meta = typeMeta[p.type] || typeMeta.etc;
      return `
        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; transition: all 0.15s;">
          <div style="flex: 1; min-width: 0; padding-right: 12px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 3px;">
              <span style="font-size: 12px; font-weight: 700; color: ${esc(meta.color)}; background: ${esc(meta.bg)}; padding: 2px 8px; border-radius: 4px;">
                ${esc(meta.label)}
              </span>
              <strong style="font-size: 13px; color: var(--text-main);">${esc(p.name)}</strong>
              ${p.contact ? `<span style="font-size: 12px; color: var(--text-dim);">(${esc(p.contact)})</span>` : ''}
            </div>
            <div style="font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 4px;">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              ${esc(p.address)}
            </div>
          </div>
          <div style="display: flex; gap: 6px; flex-shrink: 0;">
            <button type="button" onclick="Admin.editPlace(${escJs(p.id)})" 
              style="background: transparent; border: 1px solid rgba(59, 69, 196, 0.4); color: #4C57D6; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer; transition: all 0.15s;"
              onmouseover="this.style.background='#4C57D6'; this.style.color='#fff';"
              onmouseout="this.style.background='transparent'; this.style.color='#4C57D6';">
              수정
            </button>
            <button type="button" onclick="Admin.deletePlace(${escJs(p.id)})" 
              style="background: transparent; border: 1px solid rgba(239, 68, 68, 0.25); color: #ef4444; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer; transition: all 0.15s;"
              onmouseover="this.style.background='#ef4444'; this.style.color='#fff';"
              onmouseout="this.style.background='transparent'; this.style.color='#ef4444';">
              삭제
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  editPlace(id) {
    const places = window.Admin.getPlaces();
    const target = places.find(p => p.id === id);
    if (!target) return;

    const editIdEl = document.getElementById('edit-place-id');
    const titleEl = document.getElementById('place-form-title');
    const typeEl = document.getElementById('new-place-type');
    const nameEl = document.getElementById('new-place-name');
    const contactEl = document.getElementById('new-place-contact');
    const addressEl = document.getElementById('new-place-address');
    const btnCancel = document.getElementById('btn-cancel-edit-place');
    const btnSubmit = document.getElementById('btn-submit-place');

    if (editIdEl) editIdEl.value = target.id;
    if (titleEl) titleEl.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> 거점 정보 수정: <strong style="color:var(--primary); margin-left:4px;">${esc(target.name)}</strong>`;
    if (typeEl) typeEl.value = target.type || 'etc';
    if (nameEl) nameEl.value = target.name || '';
    if (contactEl) contactEl.value = target.contact || '';
    if (addressEl) addressEl.value = target.address || '';
    if (btnCancel) btnCancel.style.display = 'inline-block';
    if (btnSubmit) btnSubmit.textContent = '수정 완료';

    nameEl?.focus();
  },

  cancelEditPlace() {
    const editIdEl = document.getElementById('edit-place-id');
    const titleEl = document.getElementById('place-form-title');
    const nameEl = document.getElementById('new-place-name');
    const contactEl = document.getElementById('new-place-contact');
    const addressEl = document.getElementById('new-place-address');
    const btnCancel = document.getElementById('btn-cancel-edit-place');
    const btnSubmit = document.getElementById('btn-submit-place');

    if (editIdEl) editIdEl.value = '';
    if (titleEl) titleEl.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> 신규 거점 (샵 / 숙소 / 사옥) 등록`;
    if (nameEl) nameEl.value = '';
    if (contactEl) contactEl.value = '';
    if (addressEl) addressEl.value = '';
    if (btnCancel) btnCancel.style.display = 'none';
    if (btnSubmit) btnSubmit.textContent = '등록하기';
  },

  async handleSavePlace(e) {
    e.preventDefault();
    const editId = document.getElementById('edit-place-id')?.value;
    const type = document.getElementById('new-place-type').value;
    const name = document.getElementById('new-place-name').value.trim();
    const address = document.getElementById('new-place-address').value.trim();
    const contact = document.getElementById('new-place-contact').value.trim();

    if (!name || !address) {
      await Ask.alert('거점 이름과 주소를 입력해 주세요.');
      return;
    }

    const btn = document.getElementById('btn-submit-place');
    const label = btn?.textContent;
    if (btn) { btn.disabled = true; btn.textContent = '저장 중...'; }
    // 대표 결정(12-26): 거점 주소를 고치면 그 거점을 쓰는 앞으로 일정도 바꿀지 묻기 (전에는 옛 주소 그대로 남음)
    const before = editId ? (window.Admin.getPlaces() || []).find(p => p.id === editId) : null;
    try {
      await window.hqStore.savePlace({ id: editId || undefined, type, name, address, contact });
      window.Admin.cancelEditPlace();
      window.Admin.renderPlaceList();
      window.Admin.updatePlaceDatalists();
      const users = before && String(before.address || '').trim() !== address ? window.Admin.placeUsers(before) : [];
      if (users.length && await Ask.confirm(`[${name}] 주소를 고쳤어요.\n이 ${type === 'shop' ? '샵을 들르는' : '곳에서 출발하는'} 앞으로 일정 ${users.length}건도 새 주소로 바꾸고 동선을 다시 계산할까요?\n(이미 출발했거나 끝난 일정은 그대로 둬요)`, { okLabel: `${users.length}건 바꾸기`, cancelLabel: '이 거점만' })) {
        if (btn) btn.textContent = `일정 ${users.length}건 바꾸는 중...`;
        let ok = 0;
        for (const sch of users) {
          try {
            const next = JSON.parse(JSON.stringify(sch));
            if (type === 'shop') next.shop = { ...(next.shop || {}), name, address };
            else next.departure = { ...(next.departure || {}), place: name, address };
            delete next.timeline;   // 새 주소로 동선 다시 계산
            await window.hqStore.saveSchedule(next); ok++;
          } catch (e2) { }
        }
        try { await window.Admin.renderCurrentView?.(); } catch (e3) { }
        await Ask.alert(`[${name}] 정보를 고쳤어요.\n앞으로 일정 ${ok}건도 새 주소로 바꿨어요.${ok < users.length ? `\n(${users.length - ok}건은 바꾸지 못했어요. 일정에서 직접 고쳐 주세요)` : ''}`);
        return;
      }
      await Ask.alert(editId
        ? `[${name}] 정보를 고쳤어요.`
        : `[${name}] 을(를) 등록했어요.\n일정 등록할 때 바로 골라 쓸 수 있어요.`);
    } catch (err) {
      await Ask.alert('저장하지 못했어요.\n' + (err?.message || '잠시 후 다시 시도해 주세요.'));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = label || '등록하기'; }
    }
  },

  // 이 거점(옛 이름·주소)을 출발지(샵이면 들르는 샵)로 쓰는 앞으로 일정 — 취소·끝난 일정, 이어서 출발, 이미 누른 단계가 있는 일정은 뺌
  placeUsers(place) {
    if (!place) return [];
    const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const nm = String(place.name || '').trim(), ad = String(place.address || '').trim();
    // 12/27 정밀 점검: 매니저 앱에서 등록하면 출발지가 '압구정 숙소 (서울 강남구 압구정로 201)' 한 덩어리로 저장돼
    //   이름·주소 어느 쪽과도 같지 않아 '앞으로 일정 N건'에서 빠지고 옛 주소로 남던 것 → 괄호 앞뒤도 같이 봄
    const parts = (v) => { const t = String(v || '').trim(), mm = t.match(/^(.*?)\s*\(([^()]*)\)\s*$/); return mm ? [t, mm[1].trim(), mm[2].trim()] : [t]; };
    const same = (n, a) => { const c = [...parts(n), ...parts(a)].filter(Boolean); return (!!nm && c.includes(nm)) || (!!ad && c.includes(ad)); };
    return (window.hqStore?.getSchedules?.() || []).filter(s => s && s.date >= today && !['취소', 'cancelled', '완료', 'completed'].includes(s.status)
      && !(Array.isArray(s.timeline) && s.timeline.some(t => t && (t.done || t.moving)))
      && (place.type === 'shop'
        ? (s.shop && s.shop.needed !== false && same(s.shop.name, s.shop.address))
        : (s.departure && typeof s.departure === 'object' && !s.departure.chained && same(s.departure.place, s.departure.address))));
  },

  async deletePlace(id) {
    const target = window.Admin.getPlaces().find(p => p.id === id);
    if (!(await Ask.confirm(
      `'${target?.name || '이 거점'}' 을(를) 지울까요?\n매니저들 앱에서도 함께 사라져요.`,
      { okLabel: '삭제', danger: true }
    ))) return;
    try {
      await window.hqStore.deletePlace(id);
      window.Admin.renderPlaceList();
      window.Admin.updatePlaceDatalists();
    } catch (err) {
      await Ask.alert('지우지 못했어요.\n' + (err?.message || '잠시 후 다시 시도해 주세요.'));
    }
  },

  updatePlaceDatalists() {
    const places = window.Admin.getPlaces();
    
    // 1. 샵 datalist (preset-shops-list)
    const shopListEl = document.getElementById('preset-shops-list');
    if (shopListEl) {
      const shops = places.filter(p => p.type === 'shop');
      shopListEl.innerHTML = shops.map(s => `
        <option value="${esc(s.name)}" data-address="${esc(s.address)}"></option>
      `).join('');
    }

    // 2. 출발지 datalist (preset-places-list)
    const placeListEl = document.getElementById('preset-places-list');
    if (placeListEl) {
      placeListEl.innerHTML = places.map(p => `
        <option value="${esc(p.name)}" data-address="${esc(p.address)}"></option>
      `).join('');
    }
  },

  updateRoleBadge() {
    // ── 사이드바 역할 브랜드 (hq-role-switcher-badge) ──
    const persona = window.AuthPersona ? window.AuthPersona.getCurrentUser() : { name: '', shortBadge: 'CEO', color: '#f59e0b', badge: '👑 CEO' };
    const iconEl  = document.getElementById('hq-role-badge-icon');
    const textEl  = document.getElementById('hq-role-badge-text');
    const badgeEl = document.getElementById('hq-role-switcher-badge');
    if (iconEl && textEl && badgeEl) {
      iconEl.textContent = persona.badge.split(' ')[0];
      badgeEl.style.color       = persona.color;
      badgeEl.style.borderColor = persona.color + '60';
      badgeEl.style.background  = persona.color + '15';
    }

    // ── 회사명 브랜드 타이틀 ──
    const brandTitleEl = document.getElementById('hq-brand-title');
    if (brandTitleEl) {
      const companyName = localStorage.getItem('bp_company_name');
      if (companyName && companyName !== 'STAR') {
        brandTitleEl.textContent = companyName;
      } else {
        brandTitleEl.textContent = '본사';
        (async () => {
          try {
            if (SupabaseClient.isConfigured && SupabaseClient.client) {
              const session = await SupabaseClient.client.auth.getSession();
              const userId  = session?.data?.session?.user?.id;
              if (userId) {
                const { data } = await SupabaseClient.client
                  .from('profiles').select('companies(name)').eq('id', userId).single();
                const name = data?.companies?.name;
                if (name) {
                  localStorage.setItem('bp_company_name', name);
                  brandTitleEl.textContent = name;
                }
              }
            }
          } catch (e) {}
        })();
      }
    }

    // ── 헤더 사용자 칩 및 회사명 업데이트 ──
    const chipNameEl  = document.getElementById('header-user-name');
    const chipRoleEl  = document.getElementById('header-user-role');
    const dropNameEl  = document.getElementById('dropdown-user-name');
    const dropEmailEl = document.getElementById('dropdown-user-email');
    const brandEl     = document.getElementById('hq-brand-title');
    const compSubEl   = document.getElementById('header-company-sub');

    const role = localStorage.getItem('admin_bp_user_role') || localStorage.getItem('bp_user_role') || 'ceo';
    const cachedEmail = localStorage.getItem('admin_bp_user_email') || localStorage.getItem('bp_user_email') || '';
    if (chipRoleEl) chipRoleEl.textContent = ''; // 불필요한 고정 태그 제거
    if (dropEmailEl && cachedEmail) dropEmailEl.textContent = cachedEmail;

    const cachedCompany = localStorage.getItem('admin_bp_company_name') || localStorage.getItem('bp_company_name');
    const dropCompEl = document.getElementById('dropdown-user-company');
    if (cachedCompany) {
      if (brandEl) brandEl.textContent = cachedCompany;
      if (compSubEl) compSubEl.textContent = `${cachedCompany} 통합 일정 관리`;
      if (dropCompEl) dropCompEl.textContent = cachedCompany;
    }

    const cachedName = localStorage.getItem('admin_bp_user_name') || localStorage.getItem('bp_user_name') || '';
    function formatHonorificName(rawName) {
      if (!rawName || rawName.includes('@')) return role === 'ceo' ? '대표님' : '관리자님';
      const clean = rawName.replace(/대표님|대표|님$/, '').trim();
      if (role === 'ceo') return `${clean} 대표님`;
      if (role === 'hq_admin') return `${clean} 총괄팀장님`;
      return `${clean} 관리자님`;
    }

    if (cachedName && !cachedName.includes('@')) {
      const formatted = formatHonorificName(cachedName);
      if (chipNameEl) chipNameEl.textContent = formatted;
      if (dropNameEl) dropNameEl.textContent = formatted;
    }

    // Supabase 세션에서 최신 이름 및 회사명 실시간 동기화
    (async () => {
      try {
        if (SupabaseClient.isConfigured && SupabaseClient.client) {
          const session = await SupabaseClient.client.auth.getSession();
          const user = session?.data?.session?.user;
          if (user) {
            const meta = user.user_metadata || {};
            const realName = meta.name || '';
            const companyName = meta.company_name || '';

            if (companyName) {
              localStorage.setItem('admin_bp_company_name', companyName);
              if (brandEl) brandEl.textContent = companyName;
              if (compSubEl) compSubEl.textContent = `${companyName} 통합 일정 관리`;
              if (dropCompEl) dropCompEl.textContent = companyName;
            }

            if (realName && !realName.includes('@')) {
              localStorage.setItem('admin_bp_user_name', realName);
              const formatted = formatHonorificName(realName);
              if (chipNameEl) chipNameEl.textContent = formatted;
              if (dropNameEl) dropNameEl.textContent = formatted;
            }
          }
        }
      } catch (e) {
        console.warn('사용자 프로필 동기화:', e);
      }
      Admin.checkSystemAdminAccess();
    })();

    this.checkSystemAdminAccess();
  },

  toggleUserDropdown(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById('header-user-dropdown');
    if (dropdown) {
      dropdown.classList.toggle('active');
    }
  },

  // 회원 탈퇴 (본사 관리자: 바로 / 대표: 회사 전체가 걸려 있어 메일로 요청)
  async withdraw() {
    const role = localStorage.getItem('admin_bp_user_role');
    if (role === 'ceo') {
      if (await Ask.confirm('대표 계정은 바로 지울 수 없어요\n회사 전체 자료(매니저 계정·일정·로드톡)와 결제 기록이 연결돼 있어요. support@roadplanner.kr 로 탈퇴를 요청해 주시면 3영업일 안에 처리해 드려요.', { okLabel: '메일로 요청하기', cancelLabel: '닫기' })) {
        location.href = 'mailto:support@roadplanner.kr?subject=' + encodeURIComponent('로드플래너 대표 계정 탈퇴 요청') + '&body=' + encodeURIComponent('아이디(이메일): ' + (localStorage.getItem('admin_bp_user_email') || '') + '\n회사 이름: ' + (localStorage.getItem('admin_bp_company_name') || '') + '\n');
      }
      return;
    }
    if (!window.SupabaseClient?.isConfigured) { await Ask.alert('서버에 연결되지 않았어요.\n잠시 후 다시 해 주세요.'); return; }
    const v = await Ask.text({
      title: '회원 탈퇴',
      desc: "내 계정과 경비 기록·알림 설정·위치 기록이 지워져요.\n회사 일정과 로드톡 대화는 회사 기록이라 남고, 이름만 비워져요.\n\n지운 정보는 되돌릴 수 없어요. 계속하려면 '탈퇴'라고 적어 주세요.",
      placeholder: '탈퇴', okLabel: '탈퇴하기', danger: true, max: 10,
      validate: (x) => String(x || '').trim() === '탈퇴' ? '' : "'탈퇴'라고 적어 주세요.",
    });
    if (v === null) return;
    const r = await window.SupabaseClient.deleteMyAccount();
    if (!r.ok) { await Ask.alert('탈퇴하지 못했어요\n' + r.message); return; }
    ['admin_bp_user_name', 'admin_bp_user_email', 'admin_bp_user_role', 'admin_bp_company_name', 'admin_bp_logged_in', 'admin_bp_onboarded'].forEach(k => localStorage.removeItem(k));
    await Ask.alert('계정을 지웠어요\n그동안 로드플래너를 써 주셔서 감사합니다.');
    window.location.href = 'admin-login.html';
  },

  async logout() {
    if ((await Ask.confirm('로그아웃 할까요?', { okLabel: '로그아웃' }))) {
      // 관리자 세션 정보 완전 제거 (매니저 앱 세션은 보존)
      localStorage.removeItem('admin_bp_user_name');
      localStorage.removeItem('admin_bp_user_email');
      localStorage.removeItem('admin_bp_user_role');
      localStorage.removeItem('admin_bp_company_name');
      localStorage.removeItem('admin_bp_logged_in');
      localStorage.removeItem('admin_bp_onboarded');
      if (window.SupabaseClient) {
        try {
          await window.SupabaseClient.signOut();
        } catch (e) {}
      }
      window.location.href = 'admin-login.html';
    }
  },

  openRoleModal() {
    const modal = document.getElementById('modal-role-selector');
    const list = document.getElementById('role-selector-list');
    if (!modal || !list) return;

    const currentRole = window.AuthPersona ? window.AuthPersona.getCurrentRole() : 'ceo';
    const roles = window.AuthPersona ? window.AuthPersona.ROLES : {};

    list.innerHTML = Object.values(roles).map(r => {
      const isActive = currentRole === r.role;
      return `
        <div onclick="AuthPersona.switchRole(${escJs(r.key)}); Admin.closeRoleModal(); Admin.updateRoleBadge();"
             style="display:flex; align-items:center; justify-content:space-between; padding:12px 16px; border-radius:10px; border:2px solid ${esc(isActive ? r.color : '#334155')}; background:#14161A; cursor:pointer; transition:all 0.2s;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:38px; height:38px; border-radius:10px; background:${esc(r.color)}20; color:${esc(r.color)}; display:flex; align-items:center; justify-content:center; font-size:20px; font-weight:800;">
              ${esc(r.badge.split(' ')[0])}
            </div>
            <div>
              <div style="font-size:14px; font-weight:800; color:#f8fafc; display:flex; align-items:center; gap:8px;">
                <span>${esc(r.name)}</span>
                <span style="font-size:12px; background:${esc(r.color)}25; color:${esc(r.color)}; padding:1px 6px; border-radius:4px; font-weight:700;">${esc(r.shortBadge)}</span>
              </div>
              <div style="font-size:12px; color:#94a3b8; margin-top:2px;">${esc(r.desc)}</div>
            </div>
          </div>
          <div>
            ${isActive
          ? `<span style="background:${esc(r.color)}; color:#fff; font-size:12px; font-weight:800; padding:5px 10px; border-radius:20px;">선택됨 ✓</span>`
          : '<span style="color:#5B616E; font-size:12px; font-weight:700;">전환 ➔</span>'}
          </div>
        </div>
      `;
    }).join('');

    modal.classList.add('active');
  },

  closeRoleModal() {
    const modal = document.getElementById('modal-role-selector');
    if (modal) modal.classList.remove('active');
  },

  async openSendMsgModal() {
    const managers = await window.hqStore.getManagers();
    const selectEl = document.getElementById('msg-target-manager');
    if (selectEl) {
      // 12/25: '전체'는 현장 매니저에게만 가요 (서버 send-push 규칙). 목록 6명 / 버튼 '4명에게'로 달라 보이던 것 → 몇 명인지 적고 본사 계정은 따로 묶음
      const isHq = (m) => ['ceo', 'hq_admin'].includes(m.role), op = (m) => `<option value="${esc(m.id)}">${esc(m.name)} (${esc(m.phone)})</option>`;
      const field = managers.filter(m => !isHq(m)), hqs = managers.filter(isHq);
      selectEl.innerHTML = `<option value="ALL">현장 매니저 전체 (${field.length}명)</option>`
        + (field.length ? `<optgroup label="현장 매니저">${field.map(op).join('')}</optgroup>` : '')
        + (hqs.length ? `<optgroup label="본사 (전체 공지에는 안 들어가요)">${hqs.map(op).join('')}</optgroup>` : '');
    }
    const form = document.getElementById('form-send-message');
    if (form) form.reset();
    const modal = document.getElementById('modal-send-message');
    if (modal) modal.classList.add('active'); // modal.style.display = 'flex' 대신 active 클래스 사용
  },

  closeSendMsgModal() {
    const modal = document.getElementById('modal-send-message');
    if (modal) modal.classList.remove('active');
  },

  async openManagerModal() {
    const modal = document.getElementById('modal-manager-management');
    if (!modal) return;
    this.updateManagerSlotUI();

    // 대표자(로그인 유저) 도메인 추출하여 폼에 반영
    const ceoEmail = localStorage.getItem('bp_user_email') || '';
    let domain = '@회사도메인';
    if (ceoEmail.includes('@')) {
      domain = '@' + ceoEmail.split('@')[1];
    }
    const domainEl = document.getElementById('new-mgr-email-domain');
    if (domainEl) {
      domainEl.textContent = domain;
    }

    await this.renderManagerManagementList();
    modal.classList.add('active');
  },

  async openArtistModal() {
    const modal = document.getElementById('modal-artist-management');
    if (!modal) return;
    await this.renderArtistManagementList();
    modal.classList.add('active');
  },

  async renderArtistManagementList() {
    const container = document.getElementById('artist-management-list');
    if (!container) return;

    const artists = await window.hqStore.getArtists();
    const schedules = await window.hqStore.getSchedules();

    if (!artists || artists.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:35px 20px; color:#5B616E; font-size:13px; background:#e2e8f0; border-radius:8px; border:1px dashed #cbd5e1;">
          <div style="display:inline-flex; align-items:center; justify-content:center; width:44px; height:44px; border-radius:12px; background:rgba(59, 69, 196,0.1); color:#4C57D6; margin-bottom:8px;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg>
          </div>
          <div style="font-weight:700; color:#14161A; margin-bottom:4px;">등록된 소속 아티스트가 없어요.</div>
          <div style="font-size:12px; color:#475569;">우측 상단의 <strong>[+ 신규 아티스트 등록]</strong> 버튼을 눌러 추가해보세요.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = artists.map(art => {
      const artSchedules = schedules.filter(s => s.artistId === art.id);
      const rawCare = art.care || art.careInfo || art.care_info;
      let careText = '';
      if (typeof rawCare === 'string') {
        careText = rawCare;
      } else if (rawCare && typeof rawCare === 'object') {
        const parts = [];
        if (rawCare.allergies) parts.push(`🚨 ${rawCare.allergies}`);
        if (rawCare.beverages) parts.push(`☕ ${rawCare.beverages}`);
        if (rawCare.vehicle_pref) parts.push(`🚐 ${rawCare.vehicle_pref}`);
        if (rawCare.emergency) parts.push(`💊 ${rawCare.emergency}`);
        if (rawCare.notes) parts.push(rawCare.notes);
        careText = parts.length > 0 ? parts.join(' · ') : (rawCare.notes || JSON.stringify(rawCare));
      }
      const initials = (art.name || 'A').slice(0, 2).toUpperCase();
      return `
        <div style="background:#e2e8f0; border-radius:10px; padding:12px 16px; border:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; gap:12px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
          <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:0;">
            <div style="width:40px; height:40px; border-radius:10px; background:${esc(art.color || '#4C57D6')}; display:flex; align-items:center; justify-content:center; flex-shrink:0; color:#fff; box-shadow:0 2px 6px ${esc(art.color || '#4C57D6')}40;">
              ${getArtistTypeIcon(art, 20)}
            </div>
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong style="color:#14161A; font-size:15px; font-weight:800;">${esc(art.name)}</strong>
                <span style="font-size:12px; background:#E3E6FA; color:#2B338F; border:1px solid #D5D9F7; padding:2px 8px; border-radius:4px; font-weight:700;">${esc(art.type || '그룹')} · ${esc(art.members || 1)}명</span>
                <span style="font-size:12px; background:${art.status === '활동중' ? '#ecfdf5' : art.status === '컴백준비' ? '#fdf4ff' : '#f1f5f9'}; color:${art.status === '활동중' ? '#059669' : art.status === '컴백준비' ? '#c026d3' : '#475569'}; border:1px solid ${art.status === '활동중' ? '#a7f3d0' : art.status === '컴백준비' ? '#f5d0fe' : '#cbd5e1'}; padding:2px 8px; border-radius:4px; font-weight:700;">${esc(art.status || '활동중')}</span>
                <span style="font-size:12px; background:#ffffff; color:#475569; border:1px solid #cbd5e1; padding:2px 8px; border-radius:4px; font-weight:600;">일정 ${esc(artSchedules.length)}건</span>
              </div>
              ${careText ? `<div style="font-size:12px; color:#475569; margin-top:4px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:flex; align-items:center; gap:4px; font-weight:500;" title="${esc(careText)}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" stroke-width="2"><path d="M10.5 20.5l10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"></path><path d="m8.5 8.5 7 7"></path></svg> 케어: ${esc(careText)}</div>` : `<div style="font-size:12px; color:#5B616E; margin-top:4px;">케어 정보 미등록</div>`}
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
            <button type="button" onclick="Admin.openArtistFormModal(${escJs(art.id)})" style="background:#ffffff; border:1px solid #cbd5e1; color:#14161A; font-size:12px; font-weight:700; padding:6px 12px; border-radius:6px; cursor:pointer; transition:all 0.15s; box-shadow:0 1px 2px rgba(0,0,0,0.03);" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='#ffffff'">수정</button>
            <button type="button" onclick="Admin.deleteArtist(${escJs(art.id)}, ${escJs(art.name)})" style="background:#fee2e2; border:1px solid #fca5a5; color:#dc2626; font-size:12px; font-weight:700; padding:6px 12px; border-radius:6px; cursor:pointer; transition:all 0.15s;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'">삭제</button>
          </div>
        </div>
      `;
    }).join('');
  },

  async openArtistFormModal(artistId = null) {
    const modal = document.getElementById('modal-artist-form');
    const form = document.getElementById('form-artist-add');
    const titleEl = document.getElementById('modal-artist-form-title');
    const submitBtn = document.getElementById('btn-submit-artist-save');
    if (!modal || !form) return;

    form.reset();

    if (artistId) {
      const artists = await window.hqStore.getArtists();
      const art = artists.find(a => a.id === artistId);
      if (art) {
        document.getElementById('edit-artist-id').value = art.id;
        document.getElementById('new-artist-name').value = art.name || '';
        
        // 활동 유형 정규화 매핑
        const rawType = (art.type || '').trim();
        let matchedType = '아이돌/걸그룹';
        if (rawType.includes('보이') || rawType.includes('boy')) matchedType = '보이그룹';
        else if (rawType.includes('솔로') || rawType.includes('solo') || rawType.includes('보컬')) matchedType = '솔로가수';
        else if (rawType.includes('배우') || rawType.includes('actor')) matchedType = '배우';
        else if (rawType.includes('MC') || rawType.includes('방송')) matchedType = 'MC/방송인';
        else if (rawType.includes('밴드') || rawType.includes('band')) matchedType = '밴드/기타';
        else if (rawType.includes('걸그룹') || rawType.includes('아이돌') || rawType.includes('그룹')) matchedType = '아이돌/걸그룹';

        document.getElementById('new-artist-type').value = matchedType;
        document.getElementById('new-artist-members').value = art.members || 1;
        document.getElementById('new-artist-color').value = art.color || '#ec4899';
        
        // 활동 상태 복원
        const statusSelect = document.getElementById('new-artist-status');
        if (statusSelect) {
          statusSelect.value = art.status || '활동중';
        }

        // 아이콘 복원
        let iconKey = art.icon;
        if (!iconKey || !ARTIST_ICON_SVGS[iconKey]) {
          if (matchedType === '보이그룹') iconKey = 'zap';
          else if (matchedType === '솔로가수') iconKey = 'mic';
          else if (matchedType === '배우') iconKey = 'film';
          else if (matchedType === 'MC/방송인') iconKey = 'crown';
          else if (matchedType === '밴드/기타') iconKey = 'music';
          else iconKey = 'star';
        }
        this.selectArtistIcon(iconKey);

        const rawModalCare = art.care || art.careInfo || art.care_info;
        let modalCareText = '';
        if (typeof rawModalCare === 'string') {
          modalCareText = rawModalCare;
        } else if (rawModalCare && typeof rawModalCare === 'object') {
          const parts = [];
          if (rawModalCare.allergies) parts.push(`[알러지] ${rawModalCare.allergies}`);
          if (rawModalCare.beverages) parts.push(`[음료/식단] ${rawModalCare.beverages}`);
          if (rawModalCare.vehicle_pref) parts.push(`[차량] ${rawModalCare.vehicle_pref}`);
          if (rawModalCare.emergency) parts.push(`[비상] ${rawModalCare.emergency}`);
          modalCareText = parts.length > 0 ? parts.join(' / ') : (rawModalCare.notes || JSON.stringify(rawModalCare));
        }
        document.getElementById('new-artist-care').value = modalCareText;
        const memberListInput = document.getElementById('new-artist-member-list');
        if (memberListInput) {
          memberListInput.value = (art.memberList && Array.isArray(art.memberList)) ? art.memberList.join(', ') : '';
        }
        
        if (titleEl) titleEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> 소속 아티스트 수정';
        if (submitBtn) submitBtn.textContent = '수정 완료';
      }
    } else {
      document.getElementById('edit-artist-id').value = '';
      document.getElementById('new-artist-type').value = '아이돌/걸그룹';
      document.getElementById('new-artist-color').value = '#ec4899';
      const statusSelect = document.getElementById('new-artist-status');
      if (statusSelect) statusSelect.value = '활동중';
      const memberListInput = document.getElementById('new-artist-member-list');
      if (memberListInput) memberListInput.value = '';
      this.selectArtistIcon('star');
      if (titleEl) titleEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path></svg> 소속 아티스트 추가';
      if (submitBtn) submitBtn.textContent = '아티스트 등록';
    }

    modal.classList.add('active');
  },

  async deleteArtist(id, name) {
    // 삭제하면 이 아티스트의 일정도 함께 사라지므로, 몇 건인지 보여 주고 이름을 직접 입력해야 지워집니다.
    let mine = [];
    try { mine = (await window.hqStore.getSchedules()).filter(s => s.artistId === id || (Array.isArray(s.artistIds) && s.artistIds.includes(id) && s.artistId !== 'ALL')); } catch (e) {}
    const label = name || '해당 아티스트';
    let ok = false;
    if (mine.length > 0) {
      const typed = await Ask.text({ title: `'${label}' 아티스트를 삭제할까요?`, desc: `등록된 일정 ${mine.length}건도 함께 지워지고 되돌릴 수 없어요.\n지우려면 아래에 아티스트 이름 "${label}"을(를) 똑같이 적어 주세요.`, placeholder: label, okLabel: '삭제', danger: true, max: 80,
        validate: (x) => String(x).trim() === String(label).trim() ? '' : '이름이 달라요. 똑같이 적어 주세요.' });
      ok = typed !== null;
    } else {
      ok = (await Ask.confirm(`'${label}' 아티스트를 삭제할까요?\n등록된 일정은 없어요.`, { okLabel: '삭제', danger: true }));
    }
    if (ok) {
      try { await window.hqStore.deleteArtist(id); }
      catch (e) { alert(e.message || '삭제하지 못했어요.'); return; }
      await this.renderArtistManagementList();
      const selectPop = document.querySelector('#form-artist');
      if (selectPop) {
        const artists = await window.hqStore.getArtists();
        selectPop.innerHTML = artists.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('');
      }
      const filterList = document.querySelector('#artist-filter-list');
      if (filterList) {
        const artists = await window.hqStore.getArtists();
        const schedules = await window.hqStore.getSchedules();
        let artistHtml = `
          <div class="artist-chip active" data-artist-id="ALL">
            <div class="artist-avatar" style="background:#4C57D6;">🏢</div>
            <div class="artist-meta">
              <div class="name">전체 소속 아티스트</div>
              <div class="sub">통합 캘린더 모드</div>
            </div>
            <span class="count-badge">${esc(schedules.length)}</span>
          </div>
        `;
        artists.forEach(art => {
          const count = schedules.filter(s => s.artistId === art.id).length;
          artistHtml += `
            <div class="artist-chip" data-artist-id="${esc(art.id)}">
              <div class="artist-avatar" style="background:${esc(art.color)}; color:#fff; display:flex; align-items:center; justify-content:center;">${getArtistTypeIcon(art, 15)}</div>
              <div class="artist-meta">
                <div class="name">${esc(art.name)}</div>
                <div class="sub">${esc(art.type)} · ${esc(art.status || '활동중')}</div>
              </div>
              <span class="count-badge">${esc(count)}</span>
            </div>
          `;
        });
        filterList.innerHTML = artistHtml;
      }
      const kpiArtist = document.getElementById('kpi-artist-count');
      if (kpiArtist) {
        const artists = await window.hqStore.getArtists();
        kpiArtist.textContent = `${artists.length}팀`;
      }
      alert(`✅ ${name || '아티스트'} 정보가 삭제됐어요.`);
    }
  },

  async openScheduleDetail(schId) {
    if (typeof openScheduleDetailModal === 'function') {
      await openScheduleDetailModal(schId);
    }
  },

  async openScheduleDetailModal(schId) {
    if (typeof openScheduleDetailModal === 'function') {
      await openScheduleDetailModal(schId);
    }
  },

  updateManagerSlotUI() {
    const sub = window.hqStore.getSubscription();
    const badge = document.getElementById('mgr-modal-slot-badge');
    const warning = document.getElementById('mgr-form-slot-warning');
    const submitBtn = document.getElementById('btn-submit-mgr-create');

    if (badge) {
      badge.textContent = `매니저 ${sub.activeManagerCount}명 / ${sub.totalSlots}자리 (${sub.availableSlots}자리 남음)`;
      badge.style.background = sub.isFull ? 'rgba(239,68,68,0.2)' : 'rgba(59, 69, 196,0.2)';
      badge.style.color = sub.isFull ? '#fca5a5' : '#D5D9F7';
    }

    if (warning) {
      warning.style.display = sub.isFull ? 'inline' : 'none';
    }

    if (submitBtn) {
      if (sub.isFull && sub.free) {
        submitBtn.textContent = '인원이 가득 찼어요';
        submitBtn.style.background = '#94a3b8';
      } else if (sub.isFull) {
        submitBtn.textContent = '자리 먼저 결제하기';
        submitBtn.style.background = 'linear-gradient(135deg, #ef4444, #f59e0b)';
      } else {
        submitBtn.textContent = '매니저 계정 생성';
        submitBtn.style.background = '#4C57D6';
      }
    }

    this.updateHeaderSubscriptionBadge();
  },

  updateHeaderSubscriptionBadge() {
    const sub = window.hqStore.getSubscription();
    // 헤더 슬롯 텍스트 업데이트
    const slotText = document.getElementById('header-slot-text');
    if (slotText) {
      const color = sub.isFull ? '#fca5a5' : '#a5f3fc';
      slotText.style.color = color;
      slotText.textContent = `(${sub.activeManagerCount}명 / ${sub.totalSlots}자리)`;
    }
    // 레거시 sub-badge-text (모달 내부용)
    const badgeText = document.getElementById('sub-badge-text');
    if (badgeText) {
      badgeText.textContent = sub.free
        ? `${sub.planName} (${sub.activeManagerCount}/${sub.totalSlots}명)`
        : `구독: ${sub.planName || '기본'} (${sub.activeManagerCount}/${sub.totalSlots}명 · 월 ${(sub.monthlyFee / 10000).toLocaleString()}만)`;
    }
    // 내 정보 메뉴의 '💳 구독: 기본' 줄
    const subTitle = document.querySelector('.dropdown-sub-card .sub-title > span');
    if (subTitle) subTitle.textContent = sub.free ? `🎁 ${sub.planName}` : `💳 구독: ${sub.planName || '기본'}`;
  },

  // ── 💳 회사 구독 모달 컨트롤러 ──
  //  - 자리(매니저 인원)는 결제가 서버에서 승인된 뒤에만 늘어남
  //  - 회사 요금은 부가세 별도: 공급가 + 부가세 10% = 매달 결제 금액
  tempAdditionalSlots: 0,
  _seatNeed: 0, // 매니저 추가를 누르다 들어온 경우, 새로 넣으려는 매니저 수 (보통 1)

  _subPrice(addSlots) {
    const sub = window.hqStore.getSubscription();
    const supply = (sub.baseFee || 100000) + addSlots * (sub.additionalSlotFee || 20000);
    const vat = Math.round(supply * (sub.vatRate || 0.1));
    return { supply, vat, total: supply + vat };
  },

  // 이용 중에 자리를 늘리면: 늘린 자리만 다음 결제일까지 남은 날짜만큼 일할 (서버 payments 함수와 같은 계산, 화면 미리보기용)
  _prorate(addSlots) {
    const sub = window.hqStore.getSubscription();
    const cur = sub.additionalSlots || 0;
    const until = sub.paidUntil ? new Date(sub.paidUntil) : null;
    if (!until || until <= new Date() || addSlots <= cur) return null;
    const start = new Date(until); start.setUTCMonth(start.getUTCMonth() - 1);
    const cycleDays = Math.round((until - start) / 86400000);
    const daysLeft = Math.min(cycleDays, Math.max(1, Math.ceil((until - Date.now()) / 86400000)));
    const added = addSlots - cur;
    const supply = Math.floor((sub.additionalSlotFee || 20000) * added * daysLeft / cycleDays / 10) * 10;
    const vat = Math.round(supply * (sub.vatRate || 0.1));
    return { added, daysLeft, cycleDays, supply, vat, total: supply + vat, until };
  },

  // 지금 등록된 매니저 수보다 적게는 줄일 수 없음
  _minAddSlots() {
    const sub = window.hqStore.getSubscription();
    return Math.max(0, sub.activeManagerCount - (sub.baseSlots || 2));
  },

  openSubscriptionModal(opts = {}) {
    const sub = window.hqStore.getSubscription();
    // 출시 기념 무료 기간: 결제 창 대신 안내만 (결제 정보를 받지 않음)
    if (sub.free) {
      const full = sub.isFull || (opts.need || 0) > 0;
      Ask.alert(full
        ? `무료 기간 인원(${sub.totalSlots}명)을 모두 쓰고 있어요.\n더 필요하시면 support@roadplanner.kr 로 알려 주세요.`
        : `${window.PROMO.text()}\n${window.PROMO.line()}\n매니저 ${sub.totalSlots}명까지 결제 없이 등록할 수 있어요 (지금 ${sub.activeManagerCount}명).\n\n무료 기간이 끝나기 전에 요금과 결제 방법을 미리 알려 드려요. 그때까지 결제 정보는 받지 않아요.`);
      return;
    }
    this._seatNeed = Math.max(0, opts.need || 0);
    this.tempAdditionalSlots = Math.max(this._minAddSlots() + this._seatNeed, sub.additionalSlots || 0);
    this.renderSubscriptionModalContent();
    const modal = document.getElementById('modal-company-subscription');
    if (modal) modal.classList.add('active');
    // 서버의 최신 요금제로 다시 그림
    window.hqStore.refreshBilling?.().then(r => {
      if (!r || !modal?.classList.contains('active')) return;
      this.tempAdditionalSlots = Math.max(this._minAddSlots() + this._seatNeed, r.additionalSlots || 0);
      this.renderSubscriptionModalContent();
    });
  },

  closeSubscriptionModal() {
    const modal = document.getElementById('modal-company-subscription');
    if (modal) modal.classList.remove('active');
    this._seatNeed = 0;
  },

  renderSubscriptionModalContent() {
    const sub = window.hqStore.getSubscription();
    const $ = (id) => document.getElementById(id);
    const won = (n) => Number(n).toLocaleString() + '원';
    const addSlots = this.tempAdditionalSlots;
    const base = sub.baseSlots || 2;
    const paidSlots = base + (sub.additionalSlots || 0);   // 지금 결제된 자리
    const newSlots = base + addSlots;                       // 결제하려는 자리
    const used = sub.activeManagerCount;
    const price = this._subPrice(addSlots);

    // 회사·이용 상태
    const realCompanyName = localStorage.getItem('bp_company_name') || sub.companyName || '회사명 미등록';
    if ($('sub-company-name')) $('sub-company-name').textContent = realCompanyName;
    const until = sub.paidUntil ? new Date(sub.paidUntil) : null;
    const active = until && until > new Date();
    const chip = $('sub-status-chip'), stText = $('sub-status-text');
    if (chip) {
      chip.textContent = active ? '이용 중' : (sub.paidUntil ? '기간 끝남' : '결제 전');
      chip.style.background = active ? '#dcfce7' : (sub.paidUntil ? '#fee2e2' : '#e2e8f0');
      chip.style.color = active ? '#15803d' : (sub.paidUntil ? '#b91c1c' : '#475569');
    }
    const pending = (active && Number.isInteger(sub.nextAdditionalSlots)) ? sub.nextAdditionalSlots : null; // 줄이기 예약
    const untilText = until ? `${until.getMonth() + 1}월 ${until.getDate()}일` : '';
    if (stText) {
      stText.textContent = active
        ? `다음 결제일 ${untilText} · 매니저 ${paidSlots}자리 · 매달 ${won(this._subPrice(sub.additionalSlots || 0).total)}`
          + (pending !== null ? ` → ${untilText}부터 ${base + pending}자리 · 매달 ${won(this._subPrice(pending).total)}으로 줄어요 (예약됨)` : '')
        : (sub.paidUntil ? '이용 기간이 끝났어요. 결제하면 바로 다시 쓸 수 있어요.' : '아직 결제 전이에요. 기본 2자리부터 시작할 수 있어요.');
    }

    // 자리 현황
    if ($('sub-slot-progress-text')) {
      $('sub-slot-progress-text').textContent = `매니저 ${used}명 / ${paidSlots}자리`;
      $('sub-slot-progress-text').style.color = used >= paidSlots ? '#b91c1c' : '#3B45C4';
    }
    if ($('sub-slot-progress-bar')) {
      $('sub-slot-progress-bar').style.width = `${Math.min(100, Math.round((used / Math.max(1, paidSlots)) * 100))}%`;
      $('sub-slot-progress-bar').style.background = used >= paidSlots ? '#ef4444' : '#3B45C4';
    }
    const shortage = $('sub-shortage');
    if (shortage) {
      const lack = Math.max(used - paidSlots, 0) + this._seatNeed;
      if (lack > 0) {
        shortage.textContent = `${lack}자리가 부족해요 · 매니저를 추가하려면 먼저 자리를 결제해야 해요`;
        shortage.style.display = 'block';
      } else if (used >= paidSlots) {
        shortage.textContent = '자리가 다 찼어요 · 매니저를 더 추가하려면 먼저 자리를 늘려 주세요';
        shortage.style.display = 'block';
      } else shortage.style.display = 'none';
    }
    if ($('sub-slot-adjust-count')) $('sub-slot-adjust-count').textContent = addSlots;
    if ($('sub-minus')) { const off = addSlots <= this._minAddSlots(); $('sub-minus').disabled = off; $('sub-minus').style.opacity = off ? '0.4' : '1'; }

    // 요금
    if ($('sub-additional-slot-count')) $('sub-additional-slot-count').textContent = `${addSlots}`;
    if ($('sub-calc-additional-fee')) $('sub-calc-additional-fee').textContent = won(addSlots * (sub.additionalSlotFee || 20000));
    if ($('sub-calc-supply')) $('sub-calc-supply').textContent = `${won(price.supply)} (${newSlots}자리)`;
    if ($('sub-calc-vat')) $('sub-calc-vat').textContent = won(price.vat);
    if ($('sub-monthly-total')) $('sub-monthly-total').textContent = won(price.total);
    const pr = this._prorate(addSlots);
    const cur = sub.additionalSlots || 0;
    const reduce = active && addSlots < cur;                          // 이용 중 줄이기 → 다음 결제일부터
    const cancelPending = active && pending !== null && addSlots === cur; // 예약 취소
    this._mode = pr ? 'prorate' : reduce ? 'reduce' : cancelPending ? 'cancel' : 'pay';
    if ($('sub-monthly-label')) $('sub-monthly-label').textContent = (pr || reduce) ? `다음 결제일부터 매달` : '매달 결제 금액';
    if ($('sub-prorate')) {
      $('sub-prorate').style.display = (pr || reduce || cancelPending) ? 'block' : 'none';
      if (reduce) $('sub-prorate').innerHTML = `<div style="font-size:13px; font-weight:800;">오늘 결제는 없어요</div>
        <div style="font-size:12px;">${untilText}까지는 지금 ${paidSlots}자리를 그대로 쓰고, ${untilText}부터 ${newSlots}자리 · 매달 ${won(price.total)}으로 줄어요.</div>`;
      else if (cancelPending) $('sub-prorate').innerHTML = `<div style="font-size:13px; font-weight:800;">줄이기 예약이 있어요</div>
        <div style="font-size:12px;">${untilText}부터 ${base + pending}자리로 줄어들 예정이에요. 취소하면 지금 ${paidSlots}자리 그대로 이어져요.</div>`;
      else if (pr) $('sub-prorate').innerHTML = `<div style="font-size:13px; font-weight:800;">오늘 결제 ${won(pr.total)}</div>
        <div style="font-size:12px;">추가 ${pr.added}자리 × 20,000원 × 남은 ${pr.daysLeft}일/${pr.cycleDays}일 = ${won(pr.supply)} + 부가세 ${won(pr.vat)}<br>
        다음 결제일(${pr.until.getMonth() + 1}월 ${pr.until.getDate()}일)부터는 ${newSlots}자리 포함 매달 ${won(price.total)}이 자동결제돼요.</div>`;
    }

    // 결제 내역 (서버 기록)
    const hist = (sub.payments || []).filter(p => p.status === 'DONE' || p.status === 'WAITING_FOR_DEPOSIT').slice(0, 5);
    if ($('sub-history-wrap')) $('sub-history-wrap').style.display = hist.length ? 'block' : 'none';
    if ($('sub-history')) {
      $('sub-history').innerHTML = hist.map(p => {
        const d = new Date(p.approved_at || p.created_at);
        const st = p.status === 'DONE' ? '' : ' · <span style="color:#b45309;">입금 대기</span>';
        return `<div style="display:flex; justify-content:space-between; gap:8px; padding:6px 0; font-size:12.5px; color:#475569; border-top:1px solid #e2e8f0;">
          <span>${d.getMonth() + 1}월 ${d.getDate()}일 · ${esc(p.order_id || '')}${st}</span><b style="color:#14161A;">${won(p.amount || 0)}</b></div>`;
      }).join('');
    }

    // 결제 버튼
    const btn = $('sub-pay-btn');
    if (btn) {
      const same = active && addSlots === (sub.additionalSlots || 0);
      btn.textContent = pr ? `오늘 ${won(pr.total)} 결제하기`
        : reduce ? '자리 줄이기 예약'
        : cancelPending ? '줄이기 예약 취소'
        : same ? `같은 자리로 ${won(price.total)} 미리 결제` : `월 ${won(price.total)} 결제하기`;
    }
  },

  changeSlotCount(delta) {
    this.tempAdditionalSlots = Math.max(this._minAddSlots(), this.tempAdditionalSlots + delta);
    this.renderSubscriptionModalContent();
  },

  // 이용 중 자리 줄이기 예약 / 예약 취소 (결제 없음, 서버에 저장)
  async scheduleSlotChange(addSlots) {
    const btn = document.getElementById('sub-pay-btn');
    if (btn) { btn.disabled = true; btn.textContent = '저장 중...'; }
    try {
      if (!window.SupabaseClient?.isConfigured) throw new Error('서버에 연결할 수 없어요.');
      await window.SupabaseClient.invokePayments({ action: 'schedule_slots', addSlots });
      const r = await window.hqStore.refreshBilling?.();
      this.tempAdditionalSlots = (r && r.additionalSlots) || addSlots;
    } catch (e) {
      alert(e.message || '저장하지 못했어요.');
    } finally {
      if (btn) btn.disabled = false;
      this.renderSubscriptionModalContent();
    }
  },

  confirmSlotPayment() {
    const sub       = window.hqStore.getSubscription();
    const addSlots  = Math.max(this._minAddSlots(), this.tempAdditionalSlots);
    if (this._mode === 'reduce' || this._mode === 'cancel') return this.scheduleSlotChange(addSlots);
    const totalSlots = (sub.baseSlots || 2) + addSlots;

    const company = encodeURIComponent(localStorage.getItem('bp_company_name') || '');
    const ceo     = encodeURIComponent(localStorage.getItem('bp_user_name') || '');
    const email   = encodeURIComponent(localStorage.getItem('bp_user_email') || '');

    // 자리는 결제가 서버에서 승인된 뒤에만 바뀜 (여기서 미리 저장하지 않음)
    this.closeSubscriptionModal();
    window.location.href =
      `payment.html?addSlots=${addSlots}&totalSlots=${totalSlots}&cur=${sub.additionalSlots || 0}&until=${encodeURIComponent(sub.paidUntil || '')}&company=${company}&ceo=${ceo}&email=${email}`;
  },

  async renderManagerManagementList() {
    const container = document.getElementById('manager-mgmt-list');
    if (!container) return;

    const managers = await window.hqStore.getManagers();
    const artists = await window.hqStore.getArtists();
    let nowMap = {};
    try { nowMap = Admin._managerNow ? Admin._managerNow(await window.hqStore.getSchedules()) : {}; } catch (e) { }

    container.innerHTML = managers.map(mgr => {
      const assigned = mgr.assignedArtists || [];
      const emailDisplay = mgr.email || mgr.id || '아이디 없음';
      const st = nowMap[mgr.id] || { cls: 'idle', text: '대기' };
      return `
        <div class="mgr2-card ${st.cls === 'late' ? 'late' : ''}" style="background:#fff; border-radius:12px; padding:14px; border:${st.cls === 'late' ? '2px solid #dc2626' : '1px solid #e4e4e7'}; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="display:inline-block; width:12px; height:12px; border-radius:50%; background:${esc(mgr.color || '#4C57D6')}; box-shadow:0 0 6px ${esc(mgr.color || '#4C57D6')}60;"></span>
              <strong style="color:#14161A; font-size:15px; font-weight:800;">${esc(mgr.name)}</strong>
              <span class="mgr2-st ${esc(st.cls)}">${esc(st.text)}</span>
              ${mgr.role !== 'hq_admin' && window.HqHints && window.HqHints.agreed[mgr.id] !== true ? '<span title="위치 정보 이용에 동의하지 않아 이동 중 지연 예상이 오지 않아요" style="font-size:12px; color:#5B616E; background:#F1F2F4; padding:2px 7px; border-radius:4px; font-weight:600;">위치 미동의</span>' : ''}
              <span style="font-size:12px; background:#ffffff; color:#475569; border:1px solid #cbd5e1; padding:2px 8px; border-radius:4px; font-weight:700;">${mgr.role === 'hq_admin' ? '본사 관리자' : '현장 매니저'}</span>
            </div>
            <div style="display:flex; align-items:center; gap:12px; flex-wrap:wrap;">
              <span style="font-size:12px; color:#2563eb; font-family:monospace; background:#eff6ff; padding:3px 8px; border-radius:4px; border:1px solid #bfdbfe; font-weight:700;">🆔 ${esc(emailDisplay)}</span>
              <span style="font-size:12px; color:#475569; font-weight:600;">📱 ${esc(mgr.phone || '연락처 없음')}</span>
              <div style="display:flex; align-items:center; gap:6px;">
                <button type="button" onclick="Admin.openEditManagerModal(${escJs(mgr.id)})" style="background:#ffffff; border:1px solid #cbd5e1; color:#14161A; font-size:12px; font-weight:700; padding:5px 12px; border-radius:6px; cursor:pointer; transition:all 0.15s; box-shadow:0 1px 2px rgba(0,0,0,0.03);" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='#ffffff'">수정</button>
                ${mgr.role !== 'hq_admin' ? `<button type="button" onclick="Admin.deleteManager(${escJs(mgr.id)})" style="background:#fee2e2; border:1px solid #fca5a5; color:#dc2626; font-size:12px; font-weight:700; padding:5px 12px; border-radius:6px; cursor:pointer; transition:all 0.15s;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'">삭제</button>` : ''}
              </div>
            </div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;" role="group" aria-label="${esc(mgr.name)} 담당 아티스트">
            ${artists.map(art => {
        const isChecked = assigned.includes(art.id);
        const nm = String(art.name || '').replace(/\s*\([^)]*\)\s*$/, '');
        return `<button type="button" class="mgr2-chip ${isChecked ? 'on' : ''}" aria-pressed="${isChecked}" onclick="Admin.toggleArtistAssignment(${escJs(mgr.id)}, ${escJs(art.id)})" style="--c:${esc(art.color || '#3B45C4')}">${isChecked ? '' : '+ '}${esc(nm)}</button>`;
      }).join('')}
          </div>
        </div>
      `;
    }).join('');
  },

  async openEditManagerModal(id) {
    const managers = await window.hqStore.getManagers();
    const mgr = managers.find(m => m.id === id);
    if (!mgr) return;

    document.getElementById('edit-mgr-id').value = mgr.id;
    document.getElementById('edit-mgr-name').value = mgr.name || '';
    document.getElementById('edit-mgr-email').value = mgr.email || mgr.id;
    document.getElementById('edit-mgr-phone').value = mgr.phone || '';
    const pwEl = document.getElementById('edit-mgr-pw');
    if (pwEl) pwEl.value = '';

    const modal = document.getElementById('modal-manager-edit');
    if (modal) modal.classList.add('active');
  },

  async toggleArtistAssignment(managerId, artistId) {
    const managers = await window.hqStore.getManagers();
    const mgr = managers.find(m => m.id === managerId);
    if (!mgr) return;

    let assigned = [...(mgr.assignedArtists || [])];
    if (assigned.includes(artistId)) {
      assigned = assigned.filter(id => id !== artistId);
    } else {
      assigned.push(artistId);
    }

    try { await window.hqStore.updateManagerAssignment(managerId, assigned); }
    catch (e) { alert(e.message || '배정을 저장하지 못했어요.'); }
    await this.renderManagerManagementList();
  },

  async deleteManager(id) {
    if ((await Ask.confirm('해당 매니저를 삭제할까요?\n매니저가 삭제되면 앱 로그인이 차단되며 담당 배차 내역에도 영향을 줄 수 있어요.', { okLabel: '삭제', danger: true }))) {
      try { await window.hqStore.deleteManager(id); }
      catch (e) { alert(e.message || '매니저를 삭제하지 못했어요.'); return; }
      this.updateManagerSlotUI();
      await this.renderManagerManagementList();
      await populateSelectOptions();
      await renderSidebar();
      alert('매니저 계정이 삭제됐어요.');
    }
  },

  async openScheduleDetail(schId) {
    const popover = document.getElementById('hover-schedule-popover');
    if (popover) {
      popover.style.display = 'none';
      popover.style.opacity = '0';
    }
    const kpiPop = document.getElementById('kpi-hover-popover');
    if (kpiPop) {
      kpiPop.style.display = 'none';
      kpiPop.style.opacity = '0';
    }
    if (typeof window.openScheduleDetailModal === 'function') {
      await window.openScheduleDetailModal(schId);
    }
  },

  async openVehicleModal() {
    const modal = document.getElementById('modal-vehicle-management');
    if (!modal) return;
    await this.renderVehicleManagementList();
    modal.classList.add('active');
  },

  async renderVehicleManagementList() {
    const container = document.getElementById('vehicle-management-list');
    if (!container) return;

    const vehicles = await window.hqStore.getVehicles();
    const schedules = await window.hqStore.getSchedules();
    const todayStr = (d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)(new Date());

    if (!vehicles || vehicles.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:35px 20px; color:#5B616E; font-size:13px; background:#e2e8f0; border-radius:8px; border:1px dashed #cbd5e1;">
          <div style="display:inline-flex; align-items:center; justify-content:center; width:44px; height:44px; border-radius:12px; background:rgba(37,99,235,0.1); color:#2563eb; margin-bottom:8px;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7.5 C8.2 4.5 15.8 4.5 16.5 7.5 L17.5 10.8 C19.5 10.5 20.5 11.2 20.5 12.2 C20.5 13.2 19.5 13.8 18 13.8 V18 C18 18.8 17.5 19.5 16.5 19.5 H15.2 C14.5 19.5 14.2 19 14.2 18.2 V16.2 H9.8 V18.2 C9.8 19 9.5 19.5 8.8 19.5 H7.5 C6.5 19.5 6 18.8 6 18 V13.8 C4.5 13.8 3.5 13.2 3.5 12.2 C3.5 11.2 4.5 10.5 6.5 10.8 Z"/><path d="M6.2 11.8 C9 12.6 15 12.6 17.8 11.8"/><path d="M7.2 14.2 C8.6 13.8 9.8 14.3 9.8 15.4 C9.8 16.5 8.5 16.8 7.2 16.2 C6.8 15.6 6.8 14.8 7.2 14.2 Z"/><path d="M16.8 14.2 C15.4 13.8 14.2 14.3 14.2 15.4 C14.2 16.5 15.5 16.8 16.8 16.2 C17.2 15.6 17.2 14.8 16.8 14.2 Z"/></svg>
          </div>
          <div style="font-weight:700; color:#14161A; margin-bottom:4px;">등록된 지원 차량이 없어요.</div>
          <div style="font-size:12px; color:#475569;">우측 상단의 <strong>[+ 신규 차량 등록]</strong> 버튼을 눌러 차량을 추가해보세요.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = vehicles.map(veh => {
      const todayDispatches = schedules.filter(s => s.vehicleId === veh.id && s.date === todayStr);
      const isDispatchedToday = todayDispatches.length > 0;
      
      let statusColor = '#047857';
      let statusBg = '#d1fae5';
      let statusBorder = '#a7f3d0';
      if (veh.status === '운행중' || isDispatchedToday) {
        statusColor = '#1d4ed8';
        statusBg = '#dbeafe';
        statusBorder = '#bfdbfe';
      } else if (veh.status === '정비중') {
        statusColor = '#dc2626';
        statusBg = '#fee2e2';
        statusBorder = '#fca5a5';
      }

      return `
        <div style="background:#e2e8f0; border-radius:10px; padding:14px 16px; border:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; gap:12px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
          <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:0;">
            <div style="width:42px; height:42px; border-radius:10px; background:#eff6ff; display:flex; align-items:center; justify-content:center; flex-shrink:0; color:#2563eb; border:1px solid #bfdbfe;">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7.5 C8.2 4.5 15.8 4.5 16.5 7.5 L17.5 10.8 C19.5 10.5 20.5 11.2 20.5 12.2 C20.5 13.2 19.5 13.8 18 13.8 V18 C18 18.8 17.5 19.5 16.5 19.5 H15.2 C14.5 19.5 14.2 19 14.2 18.2 V16.2 H9.8 V18.2 C9.8 19 9.5 19.5 8.8 19.5 H7.5 C6.5 19.5 6 18.8 6 18 V13.8 C4.5 13.8 3.5 13.2 3.5 12.2 C3.5 11.2 4.5 10.5 6.5 10.8 Z"/><path d="M6.2 11.8 C9 12.6 15 12.6 17.8 11.8"/><path d="M7.2 14.2 C8.6 13.8 9.8 14.3 9.8 15.4 C9.8 16.5 8.5 16.8 7.2 16.2 C6.8 15.6 6.8 14.8 7.2 14.2 Z"/><path d="M16.8 14.2 C15.4 13.8 14.2 14.3 14.2 15.4 C14.2 16.5 15.5 16.8 16.8 16.2 C17.2 15.6 17.2 14.8 16.8 14.2 Z"/></svg>
            </div>
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <strong style="color:#14161A; font-size:15px; font-weight:800;">${esc(veh.name)}</strong>
                <span style="font-size:12px; background:#ffffff; color:#14161A; padding:2px 8px; border-radius:4px; font-weight:800; border:1px solid #cbd5e1;">${esc(veh.number || '번호미등록')}</span>
                <span style="font-size:12px; background:${esc(statusBg)}; color:${esc(statusColor)}; border:1px solid ${esc(statusBorder)}; padding:2px 8px; border-radius:4px; font-weight:700;">${esc(isDispatchedToday ? '오늘 배차 ' + todayDispatches.length + '건' : (veh.status || '운행가능'))}</span>
                <span style="font-size:12px; background:#ffffff; color:#475569; border:1px solid #cbd5e1; padding:2px 8px; border-radius:4px; font-weight:600;">${esc(veh.type || '밴')} · ${esc(veh.seats || 7)}인승</span>
              </div>
              <div style="font-size:12px; color:#475569; margin-top:4px; display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-weight:500;">
                ${veh.defaultArtist ? `<span>⭐ 전담: <strong style="color:#14161A;">${esc(veh.defaultArtist)}</strong></span>` : `<span>공용 차량</span>`}
                ${veh.driver ? `<span>👤 담당: <strong style="color:#14161A;">${esc(veh.driver)}</strong></span>` : ''}
                ${veh.notes ? `<span style="color:#5B616E;">📝 ${esc(veh.notes)}</span>` : ''}
              </div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
            <button type="button" onclick="Admin.openVehicleFormModal(${escJs(veh.id)})" style="background:#ffffff; border:1px solid #cbd5e1; color:#14161A; font-size:12px; font-weight:700; padding:6px 12px; border-radius:6px; cursor:pointer; transition:all 0.15s; box-shadow:0 1px 2px rgba(0,0,0,0.03);" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='#ffffff'">수정</button>
            <button type="button" onclick="Admin.deleteVehicle(${escJs(veh.id)}, ${escJs(veh.name)})" style="background:#fee2e2; border:1px solid #fca5a5; color:#dc2626; font-size:12px; font-weight:700; padding:6px 12px; border-radius:6px; cursor:pointer; transition:all 0.15s;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'">삭제</button>
          </div>
        </div>
      `;
    }).join('');
  },

  async openVehicleFormModal(vehicleId = null) {
    const modal = document.getElementById('modal-vehicle-form');
    const form = document.getElementById('form-vehicle-add');
    const titleEl = document.getElementById('modal-vehicle-form-title');
    const submitBtn = document.getElementById('btn-submit-vehicle-save');
    const artistSelect = document.getElementById('new-vehicle-artist');
    if (!modal || !form) return;

    form.reset();

    if (artistSelect) {
      const artists = await window.hqStore.getArtists();
      artistSelect.innerHTML = '<option value="">공용 / 미지정</option>' + artists.map(a => `<option value="${esc(a.name)}">${esc(a.name)}</option>`).join('');
    }

    if (vehicleId) {
      const vehicles = await window.hqStore.getVehicles();
      const veh = vehicles.find(v => v.id === vehicleId);
      if (veh) {
        document.getElementById('edit-vehicle-id').value = veh.id;
        document.getElementById('new-vehicle-name').value = veh.name || '';
        document.getElementById('new-vehicle-number').value = veh.number || '';
        document.getElementById('new-vehicle-type').value = veh.type || '밴/리무진';
        document.getElementById('new-vehicle-seats').value = veh.seats || 7;
        document.getElementById('new-vehicle-status').value = veh.status || '운행가능';
        if (artistSelect) artistSelect.value = veh.defaultArtist || '';
        document.getElementById('new-vehicle-driver').value = veh.driver || '';
        document.getElementById('new-vehicle-notes').value = veh.notes || '';

        if (titleEl) titleEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7.5 C8.2 4.5 15.8 4.5 16.5 7.5 L17.5 10.8 C19.5 10.5 20.5 11.2 20.5 12.2 C20.5 13.2 19.5 13.8 18 13.8 V18 C18 18.8 17.5 19.5 16.5 19.5 H15.2 C14.5 19.5 14.2 19 14.2 18.2 V16.2 H9.8 V18.2 C9.8 19 9.5 19.5 8.8 19.5 H7.5 C6.5 19.5 6 18.8 6 18 V13.8 C4.5 13.8 3.5 13.2 3.5 12.2 C3.5 11.2 4.5 10.5 6.5 10.8 Z"/><path d="M6.2 11.8 C9 12.6 15 12.6 17.8 11.8"/><path d="M7.2 14.2 C8.6 13.8 9.8 14.3 9.8 15.4 C9.8 16.5 8.5 16.8 7.2 16.2 C6.8 15.6 6.8 14.8 7.2 14.2 Z"/><path d="M16.8 14.2 C15.4 13.8 14.2 14.3 14.2 15.4 C14.2 16.5 15.5 16.8 16.8 16.2 C17.2 15.6 17.2 14.8 16.8 14.2 Z"/></svg> 지원 차량 정보 수정';
        if (submitBtn) submitBtn.textContent = '수정 완료';
      }
    } else {
      document.getElementById('edit-vehicle-id').value = '';
      if (titleEl) titleEl.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 7.5 C8.2 4.5 15.8 4.5 16.5 7.5 L17.5 10.8 C19.5 10.5 20.5 11.2 20.5 12.2 C20.5 13.2 19.5 13.8 18 13.8 V18 C18 18.8 17.5 19.5 16.5 19.5 H15.2 C14.5 19.5 14.2 19 14.2 18.2 V16.2 H9.8 V18.2 C9.8 19 9.5 19.5 8.8 19.5 H7.5 C6.5 19.5 6 18.8 6 18 V13.8 C4.5 13.8 3.5 13.2 3.5 12.2 C3.5 11.2 4.5 10.5 6.5 10.8 Z"/><path d="M6.2 11.8 C9 12.6 15 12.6 17.8 11.8"/><path d="M7.2 14.2 C8.6 13.8 9.8 14.3 9.8 15.4 C9.8 16.5 8.5 16.8 7.2 16.2 C6.8 15.6 6.8 14.8 7.2 14.2 Z"/><path d="M16.8 14.2 C15.4 13.8 14.2 14.3 14.2 15.4 C14.2 16.5 15.5 16.8 16.8 16.2 C17.2 15.6 17.2 14.8 16.8 14.2 Z"/></svg> 지원 차량 등록';
      if (submitBtn) submitBtn.textContent = '차량 등록';
    }

    modal.classList.add('active');
  },

  async deleteVehicle(id, name) {
    if ((await Ask.confirm(`'${name || '해당'}' 차량을 정말 삭제할까요?\n일정 배차 내역에 영향을 줄 수 있어요.`, { okLabel: '삭제', danger: true }))) {
      try { await window.hqStore.deleteVehicle(id); }
      catch (e) { alert(e.message || '차량을 삭제하지 못했어요.'); return; }
      await this.renderVehicleManagementList();
      const vehSelect = document.getElementById('form-vehicle');
      if (vehSelect) {
        const vehicles = await window.hqStore.getVehicles();
        vehSelect.innerHTML = '<option value="">차량 미지정 / 도보·대중교통</option>' + vehicles.map(v => `<option value="${esc(v.id)}">${esc(v.name)} (${esc(v.number || v.type || '')})</option>`).join('');
      }
      alert(`✅ [${name || '차량'}]이 정상적으로 삭제됐어요.`);
    }
  }
};

// 분 → '7시간 34분' (60분 미만은 'N분')
const hqDurTxt = (m) => { m = Math.max(0, Math.round(Number(m) || 0)); return m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`; };

// 서버 저장 실패 안내 (기기에는 저장됨)
window.addEventListener('hq-store-change', (event) => {
  if (event.detail?.type !== 'SERVER_WRITE_FAILED') return;
  const d = event.detail.payload || {};
  let box = document.getElementById('server-error-toast');
  if (!box) {
    box = document.createElement('div');
    box.id = 'server-error-toast';
    box.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:99999;max-width:360px;padding:14px 16px;border-radius:10px;background:#7f1d1d;color:#fff;font-size:13px;line-height:1.5;box-shadow:0 8px 24px rgba(0,0,0,.35)';
    document.body.appendChild(box);
  }
  box.textContent = '서버 저장 실패 (' + (d.what || '') + '): ' + (d.message || '');
  clearTimeout(box._t);
  box._t = setTimeout(() => box.remove(), 9000);
});

document.addEventListener('DOMContentLoaded', () => {
  // App State
  const state = {
    currentDate: new Date(),
    selectedArtistFilter: 'ALL',
    selectedManagerFilter: 'ALL',
    currentView: 'gantt', // 'gantt'(오늘 현황 기본) | 'month' | 'week' | 'kanban' | 'map' | 'analytics'
    activeScheduleId: null
  };

  const kpiDataCache = {
    today: [],
    active: [],
    shop: []
  };

  // Elements
  const el = {
    calendarTitle: document.getElementById('calendar-title'),
    scheduleViewport: document.getElementById('schedule-viewport'),
    artistFilterList: document.getElementById('artist-filter-list'),
    managerStatusList: document.getElementById('manager-status-list'),
    currentDateText: document.getElementById('current-date-text'),

    // KPI
    kpiTodayCount: document.getElementById('kpi-today-count'),
    kpiActiveCount: document.getElementById('kpi-active-count'),
    kpiShopCount: document.getElementById('kpi-shop-count'),
    kpiArtistCount: document.getElementById('kpi-artist-count'),

    // Nav
    btnPrev: document.getElementById('btn-nav-prev'),
    btnToday: document.getElementById('btn-nav-today'),
    btnNext: document.getElementById('btn-nav-next'),
    viewTabs: document.querySelectorAll('.view-tab-btn'),

    // Buttons
    btnOpenAddSchedule: document.getElementById('btn-open-add-schedule'),
    btnOpenAddArtist: document.getElementById('btn-open-add-artist'),
    btnOpenAddManager: document.getElementById('btn-open-add-manager'),

    // Modals
    modalScheduleForm: document.getElementById('modal-schedule-form'),
    formSchedule: document.getElementById('form-schedule'),
    scheduleFormTitle: document.getElementById('schedule-form-title'),
    formSchId: document.getElementById('form-sch-id'),
    formTitle: document.getElementById('form-title'),
    formArtist: document.getElementById('form-artist'),
    formCategory: document.getElementById('form-category'),
    formDate: document.getElementById('form-date'),
    formStartTime: document.getElementById('form-start-time'),
    formEndTime: document.getElementById('form-end-time'),
    formManager: document.getElementById('form-manager'),
    formVehicle: document.getElementById('form-vehicle'),
    formLocation: document.getElementById('form-location'),
    formEventDuration: document.getElementById('form-event-duration'),
    formLocationAddress: document.getElementById('form-location-address'),
    formLocationLat: document.getElementById('form-location-lat'),
    formLocationLng: document.getElementById('form-location-lng'),
    btnSearchLocation: document.getElementById('btn-search-location'),
    locationSearchResults: document.getElementById('location-search-results'),
    formShopNeeded: document.getElementById('form-shop-needed'),
    shopFields: document.getElementById('shop-fields'),
    formShopName: document.getElementById('form-shop-name'),
    btnSearchShop: document.getElementById('btn-search-shop'),
    formShopDuration: document.getElementById('form-shop-duration'),
    formShopAddress: document.getElementById('form-shop-address'),
    formDeparturePlace: document.getElementById('form-departure-place'),
    formDepartureAddress: document.getElementById('form-departure-address'),
    formStatus: document.getElementById('form-status'),
    formIsSecret: document.getElementById('form-is-secret'),
    formOutfit: document.getElementById('form-outfit'),
    formContactName: document.getElementById('form-contact-name'),
    formContactPhone: document.getElementById('form-contact-phone'),
    formNotes: document.getElementById('form-notes'),

    modalScheduleDetail: document.getElementById('modal-schedule-detail'),
    detailBodyContent: document.getElementById('detail-body-content'),
    btnEditSchedule: document.getElementById('btn-edit-schedule'),
    btnDeleteSchedule: document.getElementById('btn-delete-schedule'),

    modalArtistForm: document.getElementById('modal-artist-form'),
    formArtistAdd: document.getElementById('form-artist-add'),
    formCreateManager: document.getElementById('form-create-manager')
  };

  // ── Helper Utilities ──
  const fmtDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getStatusBadge = (status) => {
    let cls = 'ready';
    if (status === '이동중' || status === 'in_progress') cls = 'moving';
    if (status === '샵진행') cls = 'shop';
    if (status === '완료' || status === 'completed') cls = 'done';
    return `<span class="badge-status ${esc(cls)}">${esc(status)}</span>`;
  };

  function bindKPIHoverEvents() {
    const kpiPopover = document.getElementById('kpi-hover-popover');
    if (!kpiPopover) return;

    let kpiHideTimer = null;

    // 팝오버 자체로 마우스가 넘어갔을 때 닫히지 않도록 타이머 취소
    kpiPopover.addEventListener('mouseenter', () => {
      if (kpiHideTimer) clearTimeout(kpiHideTimer);
    });

    // 팝오버에서 마우스가 나가면 닫기
    kpiPopover.addEventListener('mouseleave', () => {
      kpiHideTimer = setTimeout(() => {
        kpiPopover.style.opacity = '0';
        setTimeout(() => { if (kpiPopover.style.opacity === '0') kpiPopover.style.display = 'none'; }, 150);
      }, 100);
    });

    const cards = [
      { id: 'kpi-card-today', key: 'today', title: '오늘 총 일정', color: '#4C57D6', iconSvg: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
      { id: 'kpi-card-shop', key: 'shop', title: '헤메샵 경유 일정', color: '#be185d', iconSvg: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#be185d" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><path d="M6 2.5 L6.8 4.8 L9 5.5 L6.8 6.2 L6 8.5 L5.2 6.2 L3 5.5 L5.2 4.8 Z" fill="#be185d" stroke="none"/><path d="m11.5 12.5-6 6a1.77 1.77 0 1 0 2.5 2.5l6-6"/><path d="m9.5 10.5 4 4"/><path d="M13.5 10.5c-.8-3.2 1-6 4.5-6s4.5 2 4 5.5c-.6 3.2-3.5 4.5-5.5 3.5"/></svg>' },
      { id: 'kpi-card-active', key: 'active', title: '현재 가동중인 차량/팀', color: '#0891b2', iconSvg: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0891b2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><path d="M7.5 7.5 C8.2 4.5 15.8 4.5 16.5 7.5 L17.5 10.8 C19.5 10.5 20.5 11.2 20.5 12.2 C20.5 13.2 19.5 13.8 18 13.8 V18 C18 18.8 17.5 19.5 16.5 19.5 H15.2 C14.5 19.5 14.2 19 14.2 18.2 V16.2 H9.8 V18.2 C9.8 19 9.5 19.5 8.8 19.5 H7.5 C6.5 19.5 6 18.8 6 18 V13.8 C4.5 13.8 3.5 13.2 3.5 12.2 C3.5 11.2 4.5 10.5 6.5 10.8 Z"/><path d="M6.2 11.8 C9 12.6 15 12.6 17.8 11.8"/><path d="M7.2 14.2 C8.6 13.8 9.8 14.3 9.8 15.4 C9.8 16.5 8.5 16.8 7.2 16.2 C6.8 15.6 6.8 14.8 7.2 14.2 Z"/><path d="M16.8 14.2 C15.4 13.8 14.2 14.3 14.2 15.4 C14.2 16.5 15.5 16.8 16.8 16.2 C17.2 15.6 17.2 14.8 16.8 14.2 Z"/></svg>' },
      { id: 'kpi-card-artist', key: 'artist', title: '등록된 소속 아티스트', color: '#10b981', iconSvg: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:4px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' }
    ];

    cards.forEach(c => {
      const cardEl = document.getElementById(c.id);
      if (!cardEl) return;

      cardEl.addEventListener('mouseenter', () => {
        if (kpiHideTimer) clearTimeout(kpiHideTimer);
        const dataList = kpiDataCache[c.key] || [];

        let popHtml = `
          <div style="font-size:13px; font-weight:800; border-bottom:1px solid #cbd5e1; padding-bottom:8px; margin-bottom:10px; color:#14161A; display:flex; justify-content:space-between; align-items:center;">
            <span style="display:flex; align-items:center;">${c.iconSvg} ${esc(c.title)}</span>
            <span style="background:${esc(c.color)}; color:#fff; padding:2px 8px; border-radius:6px; font-size:12px; font-weight:800;">${esc(dataList.length)}${c.key === 'artist' ? '팀' : '건'}</span>
          </div>
        `;

        if (dataList.length === 0) {
          popHtml += `
            <div style="text-align:center; padding:18px 10px; color:#5B616E; font-size:12px; background:#f8fafc; border-radius:8px; border:1px solid #e2e8f0;">
              해당하는 내역이 없어요.
            </div>
          `;
        } else if (c.key === 'artist') {
          popHtml += `
            <div style="display:flex; flex-direction:column; gap:6px; max-height:240px; overflow-y:auto; padding-right:4px;">
              ${dataList.map(art => `
                <div class="kpi-popover-art-item" onclick="Admin.openArtistModal()" style="background:#e2e8f0; padding:8px 12px; border-radius:8px; cursor:pointer; font-size:12px; border:1px solid #cbd5e1; display:flex; justify-content:space-between; align-items:center; transition:all 0.15s; box-shadow:0 1px 2px rgba(0,0,0,0.03);" onmouseenter="this.style.background='#dbeafe'; this.style.borderColor=${escJs(c.color)}; this.style.transform='translateY(-1px)';" onmouseleave="this.style.background='#e2e8f0'; this.style.borderColor='#cbd5e1'; this.style.transform='none';">
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span style="width:24px; height:24px; border-radius:6px; background:${esc(art.color || '#4C57D6')}; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:700;">
                      ${getArtistTypeIcon(art, 13)}
                    </span>
                    <strong style="color:#14161A; font-size:13.5px; font-weight:800;">${esc(art.name)}</strong>
                  </div>
                  <span style="font-size:12px; background:#ffffff; color:#475569; border:1px solid #cbd5e1; padding:2px 6px; border-radius:4px; font-weight:700;">${esc(art.type || '그룹')} · ${esc(art.members || 1)}명</span>
                </div>
              `).join('')}
            </div>
            <div style="font-size:12px; color:#5B616E; text-align:center; margin-top:8px; background:#f8fafc; padding:7px; border-radius:8px; border:1px solid #e2e8f0; font-weight:500;">
              💡 클릭 시 <strong>[아티스트 관리]</strong> 모달이 열려요.
            </div>
          `;
        } else {
          popHtml += `
            <div style="display:flex; flex-direction:column; gap:6px; max-height:260px; overflow-y:auto; padding-right:4px;">
              ${dataList.map(sch => `
                <div class="kpi-popover-item" data-id="${esc(sch.id)}" onclick="Admin.openScheduleDetail(${escJs(sch.id)})" style="background:#e2e8f0; padding:10px 12px; border-radius:8px; cursor:pointer; font-size:12px; border:1px solid #cbd5e1; transition:all 0.15s; box-shadow:0 1px 2px rgba(0,0,0,0.03);" onmouseenter="this.style.background='#dbeafe'; this.style.borderColor=${escJs(c.color)}; this.style.transform='translateY(-1px)';" onmouseleave="this.style.background='#e2e8f0'; this.style.borderColor='#cbd5e1'; this.style.transform='none';">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <span style="font-weight:800; color:#2563eb; font-family:monospace; font-size:12.5px; display:inline-flex; align-items:center; gap:4px;">
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      ${esc(sch.startTime)} ~ ${esc(sch.endTime || '')}
                    </span>
                    <span style="font-size:12px; padding:2px 6px; border-radius:4px; font-weight:700; background:#ffffff; color:#475569; border:1px solid #cbd5e1;">${esc(sch.status || '확정')}</span>
                  </div>
                  <div style="font-weight:800; color:#14161A; margin-bottom:4px; font-size:13.5px; display:flex; align-items:center; gap:6px;">
                    <span style="background:${esc(c.color)}; color:#fff; font-size:12px; padding:1px 6px; border-radius:4px; font-weight:700;">${esc(sch.artistName || '아티스트')}</span>
                    <span>${esc(sch.title)}</span>
                  </div>
                  <div style="font-size:12.5px; color:#475569; display:flex; justify-content:space-between; align-items:center; font-weight:500;">
                    <span style="display:inline-flex; align-items:center; gap:3px;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>${esc(sch.location || '장소 미지정')}</span>
                    <span style="display:inline-flex; align-items:center; gap:3px;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>${esc(sch.managerName || '미배정')}</span>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="font-size:12px; color:#5B616E; text-align:center; margin-top:8px; background:#f8fafc; padding:7px; border-radius:8px; border:1px solid #e2e8f0; font-weight:500;">
              💡 일정을 클릭하시면 <strong>상세 정보와 동선 시간표</strong>이 열려요.
            </div>
          `;
        }

        kpiPopover.innerHTML = popHtml;

        kpiPopover.querySelectorAll('.kpi-popover-item').forEach(item => {
          item.addEventListener('click', () => {
            kpiPopover.style.display = 'none';
            Admin.openScheduleDetail(item.dataset.id);
          });
        });

        const rect = cardEl.getBoundingClientRect();
        kpiPopover.style.left = Math.max(10, rect.left + (rect.width / 2) - 175) + 'px';
        kpiPopover.style.top = (rect.bottom + 8) + 'px';
        kpiPopover.style.display = 'block';
        kpiPopover.style.opacity = '1';
      });

      cardEl.addEventListener('mouseleave', () => {
        kpiHideTimer = setTimeout(() => {
          kpiPopover.style.opacity = '0';
          setTimeout(() => { if (kpiPopover.style.opacity === '0') kpiPopover.style.display = 'none'; }, 150);
        }, 100);
      });
    });
  }

  // ── Init ──
  async function init() {
    let authorized = false;
    try {
      const session = await window.SupabaseClient?.getCurrentSession();
      if (session && session.user) {
        let role = session.profile?.role;
        // 권한은 DB profiles.role만 신뢰합니다. 이메일/user_metadata로 권한을 추론하지 않습니다.
        const email = (session.user.email || '').toLowerCase();
        if (['ceo', 'hq_admin'].includes(role)) {
          localStorage.setItem('admin_bp_logged_in', 'true');
          localStorage.setItem('admin_bp_user_role', role);
          localStorage.setItem('admin_bp_user_name', session.profile?.name || session.user.user_metadata?.name || email.split('@')[0]);
          localStorage.setItem('admin_bp_user_email', session.user.email || '');
          authorized = true;
          try {
            if (window.Chat) {
              window.Chat.onUnreadChange = (n) => { const b = document.getElementById('chat-badge'); if (b) { b.textContent = n > 99 ? '99+' : String(n); b.hidden = !n; } };
              window.Chat.init();
            }
          } catch (chatErr) { console.warn('Chat init', chatErr); }
          try {
            await window.hqStore.syncFromSupabase();
          } catch (syncErr) {
            console.warn('Supabase sync warning:', syncErr);
          }
        }
      }
    } catch (sessionErr) {
      console.warn('Supabase 세션 검증 예외:', sessionErr);
    }

    // Supabase 클라우드 세션 검증이 실패/지연되더라도 기존 관리자 로그인 플래그가 있거나 로컬 환경인 경우 접속 보장
    if (!authorized) {
      // 서버 세션 확인에 실패하면 접속할 수 없습니다. 브라우저에 저장된 값(localStorage)만으로는
      // 관리자 화면을 열지 않습니다. 단, 내 컴퓨터의 개발용 로컬 서버에서만 테스트용으로 허용합니다.
      const localLoggedIn = localStorage.getItem('admin_bp_logged_in') === 'true';
      const isLocalHost = ['localhost', '127.0.0.1', ''].includes(window.location.hostname) || window.location.protocol === 'file:';

      if (isLocalHost && localLoggedIn) {
        localStorage.setItem('admin_bp_user_role', 'ceo');
        authorized = true;
      }
    }

    if (!authorized) {
      localStorage.removeItem('admin_bp_logged_in');
      localStorage.removeItem('admin_bp_user_role');
      window.location.replace('admin-login.html');
      return;
    }

    window.Admin.updateSupabaseBadge();
    window.Admin.updateHeaderSubscriptionBadge();
    window.Admin.updateRoleBadge();
    setupEventListeners();
    bindKPIHoverEvents();
    await populateSelectOptions();
    await renderSidebar();
    await renderKPI();
    await renderCurrentView();

    // Supabase Realtime 구독
    if (window.SupabaseClient && window.SupabaseClient.isConfigured) {
      // 다른 기기(매니저 앱 등)에서 바뀐 내용을 서버에서 다시 받아온 뒤 화면을 그린다
      window.SupabaseClient.subscribeToSchedules(async () => {
        try { await window.hqStore.requestSync(500); } catch (e) { }
        renderSidebar();
        renderKPI();
        renderCurrentView();
      });
    }

    // BroadcastChannel 로컬 실시간 리스너
    window.hqStore.broadcast.onmessage = () => {
      renderSidebar();
      renderKPI();
      renderCurrentView();
    };
  }

  // ── Select Options 채우기 ──
  async function populateSelectOptions() {
    const artists = await window.hqStore.getArtists();
    const managers = await window.hqStore.getManagers();
    const vehicles = await window.hqStore.getVehicles();

    // 아티스트 select (전체 소속 아티스트 전원 옵션 포함)
    el.formArtist.innerHTML = '<option value="ALL">✨ 전체 (소속 아티스트 전원)</option>' + artists.map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('');

    // 매니저 select
    // 12/25 대표 결정: 새 일정의 담당은 미리 고르지 않음 (안 바꾸면 대표 앱으로 가던 것)
    el.formManager.innerHTML = '<option value="">담당을 선택해 주세요</option>' + managers.map(m => `<option value="${esc(m.id)}">${esc(m.name)} (${esc(m.phone || '로드')})</option>`).join('');

    // 차량 select
    el.formVehicle.innerHTML = '<option value="">차량 미지정 / 도보·대중교통</option>' + vehicles.map(v => `<option value="${esc(v.id)}">${esc(v.name)} (${esc(v.number || v.type || '')})</option>`).join('');
  }

  // ── 사이드바 렌더링 ──
  async function renderSidebar() {
    const artists = await window.hqStore.getArtists();
    const managers = await window.hqStore.getManagers();
    const schedules = await window.hqStore.getSchedules();

    // 1. 아티스트: 색 점 한 줄 (이름 · 구분 · 일정 수)
    const allSel = state.selectedArtistFilter === 'ALL';
    let artistHtml = `
      <button type="button" class="artist-chip v2 ${allSel ? 'active' : ''}" data-artist-id="ALL" aria-pressed="${allSel}">
        <span class="sb-dot all" aria-hidden="true"></span>
        <span class="artist-meta"><span class="name">전체 아티스트</span><span class="sub">통합 캘린더</span></span>
        <span class="sb-count">${esc(schedules.length)}</span>
      </button>`;
    artists.forEach(art => {
      const count = schedules.filter(s => s.artistId === art.id).length;
      const isSel = state.selectedArtistFilter === art.id;
      artistHtml += `
        <button type="button" class="artist-chip v2 ${isSel ? 'active' : ''}" data-artist-id="${esc(art.id)}" aria-pressed="${isSel}">
          <span class="sb-dot" style="background:${esc(art.color || '#4C57D6')}" aria-hidden="true"></span>
          <span class="artist-meta"><span class="name">${esc(String(art.name || '').replace(/\s*\([^)]*\)\s*$/, ''))}</span><span class="sub">${esc(art.type || '')}</span></span>
          <span class="sb-count">${esc(count)}</span>
        </button>`;
    });
    if (el.artistFilterList) el.artistFilterList.innerHTML = artistHtml;

    // 2. 매니저: 이름 아래 '지금 상태' (응답 없음 n분 · 이동 중 · 샵 진행 중 · 대기)
    if (el.managerStatusList) {
      const now = managerNowMap(schedules);
      let managerHtml = '';
      if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') {
        managerHtml += `<button type="button" class="artist-chip v2 sb-clear" data-manager-id="ALL">전체 매니저 보기</button>`;
      }
      managers.forEach(mgr => {
        const isSel = state.selectedManagerFilter === mgr.id;
        const st = now[mgr.id] || { cls: 'idle', text: '대기' };
        managerHtml += `
          <button type="button" class="artist-chip v2 mgr ${isSel ? 'active' : ''}" data-manager-id="${esc(isSel ? 'ALL' : mgr.id)}" aria-pressed="${isSel}">
            <span class="sb-av" style="background:${esc(mgr.color || '#52525b')}" aria-hidden="true">${esc(String(mgr.name || '?').trim().slice(0, 1))}</span>
            <span class="artist-meta"><span class="name">${esc(mgr.name)}</span><span class="sub sb-st ${st.cls}">${esc(st.text)}</span></span>
          </button>`;
      });
      el.managerStatusList.innerHTML = managerHtml;
    }
  }

  // 매니저별 지금 상태: 오늘 일정의 진행 단계로 계산 (지연 > 이동 중 > 진행 중 > 대기)
  function managerNowMap(schedules) {
    const out = {};
    const today = fmtDate(new Date());
    const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
    const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    const rank = { late: 4, move: 3, live: 2, done: 1, idle: 0 };
    const put = (id, v) => { if (!id) return; if (!out[id] || rank[v.cls] > rank[out[id].cls]) out[id] = v; };
    (schedules || []).filter(s => s.date === today).forEach(s => {
      const tl = Array.isArray(s.timeline) ? s.timeline : [];
      const clean = (l) => String(l || '').replace(/^\[[^\]]+\]\s*/, '').slice(0, 14);
      if (s.status === '완료' || (tl.length && tl.every(t => t.done))) { put(s.managerId, { cls: 'done', text: '오늘 일정 완료' }); return; }
      const mv = tl.find(t => t.moving && !t.done);
      const ml = movingLate(s, today, nowMin);   // 이동 중인데 도착 목표가 지났거나, 매니저가 '지연 예상'을 보냈으면 지연으로
      if (ml) { put(s.managerId, { cls: 'late', text: ml.report ? `지연 예상 ${ml.report}분` : `도착 늦음 ${hqDurTxt(ml.late)}` }); return; }
      if (mv) { put(s.managerId, { cls: 'move', text: '이동 중' + (mv.label ? ' · ' + clean(mv.label) : '') }); return; }
      const next = openStep(s, schedules);
      const nm = next ? toMin(next.time) : null;
      if (next && nm !== null && nowMin - nm >= lateThreshold()) { put(s.managerId, { cls: 'late', text: `응답 없음 ${hqDurTxt(nowMin - nm)}` }); return; }
      const doneAny = tl.some(t => t.done);
      if (doneAny) put(s.managerId, { cls: 'live', text: /샵|헤어|메이크업/.test((tl.filter(t => t.done).pop() || {}).label || '') ? '샵 진행 중' : '현장 진행 중' });
      else put(s.managerId, { cls: 'idle', text: s.startTime ? `대기 · ${s.startTime} 일정` : '대기' });
    });
    return out;
  }
  Admin._managerNow = (list) => managerNowMap(list);
  // 이동 중 지연: ① 이동 단계의 다음 단계(현장 도착 목표, 메인 일정이면 'N분 전(HH:MM)') 시각이 기준 넘게 지남
  //               ② 오늘 매니저가 보낸 '[지연 예상]' 기록이 있고 그 뒤로 도착(완료)을 아직 안 누름
  // 매니저가 앱에서 최근 본사 변경을 확인한 시각 ('[변경 확인]' 또는 '확인했습니다' 기록 · 최근 변경 뒤의 것만) — 없으면 ''
  function changeSeenAt(s) {
    const logs = Array.isArray(s && s.statusLogs) ? s.statusLogs : [];
    const ci = logs.findIndex(l => l && /^\[(일정 수정|일정 등록)\]/.test(l.label || ''));
    if (ci < 0) return '';
    const res = logs.slice(0, ci).find(l => l && l.ackOf === logs[ci].id);
    return res ? (res.time || '') : '';
  }
  // 12-18 실사용 점검: 본사가 '응답 없음·미확인'으로 기다릴 단계 (없으면 null)
  //   매니저 앱은 뒤 단계를 누르면 안 누른 앞 단계를 넘기고, 도착한 뒤의 샵 스타일링·메인 일정은 진행 중으로 봐요.
  //   본사도 똑같이: ① 같은 매니저의 그날 뒤 일정이 이미 시작(이동 중·완료)됐으면 이 일정은 기다리지 않음
  //   ② 마지막으로 누른 단계 뒤의 첫 단계부터 봄 ③ 도착 바로 뒤(또는 앞 현장에서 이어서 온 일정의 맨 앞)의 [헤어·메이크업]·[메인 일정]은 진행 중 → 그다음 단계를 기다림
  //   ④ 이어서 출발하는 다음 일정이 있으면 [현장 철수]는 매니저 앱에 없으니 기다리지 않음
  //   (가요대전 날 샵·라디오에서 '완료'를 안 누르고 다음 이동을 누른 매니저가 본사 화면에 하루 종일 '응답 없음 5시간 40분'으로 뜨고,
  //    정작 자유로에서 막혀 보낸 '지연 예상 16분'은 그 아래 두 번째 줄로 밀리던 것)
  function openStep(s, list) {
    const tl = Array.isArray(s && s.timeline) ? s.timeline : [];
    const all = Array.isArray(list) ? list : [];
    const started = (o) => (Array.isArray(o && o.timeline) ? o.timeline : []).some(t => t && (t.done || t.moving));
    if (s && s.managerId && all.some(o => o && o.id !== s.id && o.date === s.date && o.managerId === s.managerId
      && !['취소', 'cancelled'].includes(o.status) && String(o.startTime || '') > String(s.startTime || '') && started(o))) return null;
    const chainNext = all.some(o => o && o.id !== s.id && o.departure && typeof o.departure === 'object' && o.departure.chained
      && o.departure.fromScheduleId === s.id && !['취소', 'cancelled'].includes(o.status));
    // 앞 현장에서 이어서 온 일정(같은 곳 리허설 → 생방송)은 첫 [메인 일정]이 곧 진행 중
    const chainedIn = !!(s && s.departure && typeof s.departure === 'object' && s.departure.chained);
    let last = -1;
    tl.forEach((t, i) => { if (t && t.done) last = i; });
    for (let i = last + 1; i < tl.length; i++) {
      const t = tl[i];
      if (!t || t.done) continue;
      const lb = String(t.label || '');
      if (/^\[기상/.test(lb)) continue;                                   // 기상·준비는 본사 지연 판단에서 제외
      if (chainNext && /^\[현장 철수/.test(lb)) continue;
      if (!t.moving && i === last + 1 && (last >= 0 || chainedIn) && /^\[(헤어|메인)/.test(lb)) continue;
      return t;
    }
    return null;
  }
  function movingLate(s, today, nowMin) {
    const tl = Array.isArray(s && s.timeline) ? s.timeline : [];
    const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    if (s.status === '완료' || !tl.length || tl.every(t => t.done)) return null;
    let late = 0, report = 0, arrive = '';
    const i = tl.findIndex(t => t.moving && !t.done);
    const nx = i >= 0 ? tl[i + 1] : null;
    if (nx) {
      const tm = /^\[메인/.test(nx.label || '') && /분 전\((\d{1,2}:\d{2})\)/.exec(String(nx.desc || ''));
      const t = toMin(tm ? tm[1] : nx.time);
      if (t !== null && nowMin - t >= lateThreshold()) late = nowMin - t;
    }
    const log = (Array.isArray(s.statusLogs) ? s.statusLogs : []).find(l => l && l.date === today && /^\[지연 예상\]/.test(l.label || ''));
    if (log && !tl.some(t => t.done && t.doneAtIso && t.doneAtIso > (log.recordedAt || ''))) {
      const m = /약\s*(\d+)분(?:.*도착 예상\s*(\d{1,2}:\d{2}))?/.exec(log.label);
      if (m) { report = +m[1]; arrive = m[2] || ''; }
    }
    if (!late && !report) return null;
    return { late: Math.max(late, report), report, note: report ? `매니저 보고 · 약 ${report}분${arrive ? ` · ${arrive} 도착 예상` : ''}` : '이동 중 · 도착 늦음' };
  }
  // 지연 판단 기준 (관리자 설정에서 바꿀 수 있음, 기본 10분)
  function lateThreshold() { const v = parseInt(localStorage.getItem('hq_late_minutes') || '10', 10); return v >= 5 && v <= 60 ? v : 10; }

  // ── KPI 통계 렌더링 ──
  async function renderKPI() {
    const schedules = await window.hqStore.getSchedules();
    const artists = await window.hqStore.getArtists();
    const todayStr = fmtDate(new Date());

    // 12/20 정밀 점검: 취소된 일정은 오늘 현황 숫자·지연 알림에서 뺌 (취소했는데 '응답 없음'으로 뜨던 것)
    const todaySchedules = schedules.filter(s => s.date === todayStr && !['취소', 'cancelled'].includes(s.status));
    const activeSchedules = todaySchedules.filter(s => s.status === '이동중' || s.status === '샵진행' || s.status === '진행중' || s.status === 'in_progress');
    const shopSchedules = todaySchedules.filter(s => s.shopLocation || (s.shop && s.shop.needed));

    kpiDataCache.today = todaySchedules;
    kpiDataCache.active = activeSchedules;
    kpiDataCache.shop = shopSchedules;
    kpiDataCache.artist = artists;

    if (el.kpiTodayCount) el.kpiTodayCount.textContent = `${todaySchedules.length}건`;
    if (el.kpiActiveCount) el.kpiActiveCount.textContent = `${activeSchedules.length}건`;
    if (el.kpiShopCount) el.kpiShopCount.textContent = `${shopSchedules.length}건`;
    if (el.kpiArtistCount) el.kpiArtistCount.textContent = `${artists.length}팀`;
    try { renderTodayBrief(todaySchedules, activeSchedules); } catch (e) { console.warn('오늘 현황 표시 실패', e); }
  }

  // ── 오늘 현황 요약: 완료/이동중/예정/지연 + 이동 중·지연된 매니저 목록 ──
  const briefLists = { all: [], done: [], moving: [], late: [], active: [] };
  Admin._lateList = () => briefLists.late || [];

  function renderTodayBrief(todaySchedules, activeSchedules) {
    const box = document.getElementById('today-brief');
    if (!box) return;
    activeSchedules = activeSchedules || [];
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const toMin = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    const lists = { all: todaySchedules.map(s => ({ s })), done: [], moving: [], late: [], active: activeSchedules.map(s => ({ s })), ack: [] };
    // 변경 확인 대기: 오늘 이후 일정 중 담당 매니저가 아직 '확인했습니다'를 누르지 않은 것
    try {
      const t0 = new Date(); t0.setHours(0, 0, 0, 0);
      (window.hqStore.getSchedules() || []).forEach(s => {
        const d = new Date((s.date || '') + 'T00:00:00');
        if (!isNaN(d) && d < t0) return;
        const st = window.hqStore.ackState(s);
        if (st && st.pending) lists.ack.push({ s, note: (isNaN(d) ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' · ') + ((st.request.label || '').replace(/^\[[^\]]+\]\s*/, '').slice(0, 34) || '변경 확인 대기') });
      });
      lists.ack.sort((x, y) => ((x.s.date || '') + (x.s.startTime || '')).localeCompare((y.s.date || '') + (y.s.startTime || '')));
    } catch (e) { }
    todaySchedules.forEach(s => {
      const tl = Array.isArray(s.timeline) ? s.timeline : [];
      const allDone = s.status === '완료' || (tl.length > 0 && tl.every(t => t.done));
      if (allDone) { lists.done.push({ s }); return; }
      const mv = tl.find(t => t.moving && !t.done);
      if (mv) lists.moving.push({ s, note: mv.label || '이동', time: mv.time });
      // 지연: 아직 안 끝난 첫 단계의 시간이 10분 넘게 지났는데 이동중/완료 표시가 없음
      const next = openStep(s, todaySchedules);   // 기상·준비·진행 중인 샵/현장·넘긴 앞 단계는 본사 지연 판단에서 제외
      const nm = next ? toMin(next.time) : null;
      const ml = movingLate(s, fmtDate(now), nowMin);   // 이동 중 도착 늦음 · 매니저 지연 보고
      if (ml) lists.late.push({ s, note: ml.note, late: ml.late });
      else if (next && !next.moving && nm !== null && nowMin - nm >= lateThreshold()) lists.late.push({ s, note: `${next.label || '다음 단계'} 미확인`, late: nowMin - nm });
    });
    lists.late.sort((x, y) => y.late - x.late);
    Object.assign(briefLists, lists);
    notifyNewLate(lists.late);

    const ICON = {
      all: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
      done: '<circle cx="12" cy="12" r="10"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
      moving: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
      late: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
      active: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      ack: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="m9 10 2 2 4-4"/>'
    };
    // 시안: 지연·미확인이 맨 앞 (있으면 빨간 칸 + 누구인지 한 줄), 큰 숫자 + 작은 설명
    const who = (r) => [r && r.s && r.s.managerName, r && r.s && String(r.s.artistName || '').replace(/\s*\([^)]*\)\s*$/, '')].filter(Boolean).join(' · ');
    const lateSub = lists.late.length ? (who(lists.late[0]) + (lists.late[0].note ? ' · ' + String(lists.late[0].note).replace(/^\[[^\]]+\]\s*/, '').replace(/ 미확인$/, '') : '')) + (lists.late.length > 1 ? ` 외 ${lists.late.length - 1}` : '') : '문제 없음';
    const teams = new Set(lists.all.map(r => r.s.artistId).filter(Boolean)).size;
    const TILES = [
      ['late', '지연 · 미확인', lateSub],
      ['all', '오늘 전체', teams ? `아티스트 ${teams}팀` : ''],
      ['moving', '이동 중', lists.moving.length ? who(lists.moving[0]) + (lists.moving.length > 1 ? ` 외 ${lists.moving.length - 1}` : '') : ''],
      ['done', '완료', ''],
      ['ack', '변경 확인 대기', lists.ack.length ? who(lists.ack[0]) + (lists.ack.length > 1 ? ` 외 ${lists.ack.length - 1}` : '') : ''],
      ['active', '가동 차량 · 팀', '']
    ];
    const tiles = TILES.map(([k, label, sub]) => `
      <button type="button" class="tb-tile v2${k === 'late' && lists.late.length ? ' hot' : ''}${k === 'ack' && lists.ack.length ? ' warn' : ''}" data-k="${k}">
        <span class="tb-l">${label}</span>
        <b class="tb-n">${lists[k].length}</b>
        ${sub ? `<span class="tb-s">${esc(sub)}</span>` : ''}
      </button>`).join('');
    box.innerHTML = `<div class="tb-tiles v2">${tiles}</div>`;
    bindBriefHover(box);
  }

  // 지연이 새로 생기면 한 번만 알린다 (창이 뒤에 있으면 PC 알림, 앞에 있으면 화면 알림)
  const lateAlerted = new Set();
  let lateFirstRun = true;
  function notifyNewLate(late) {
    const fresh = late.filter(r => !lateAlerted.has(r.s.id + '|' + r.note));
    fresh.forEach(r => lateAlerted.add(r.s.id + '|' + r.note));
    if (lateFirstRun) { lateFirstRun = false; return; }   // 처음 열었을 때 이미 있던 지연은 패널로만 표시
    if (!fresh.length || localStorage.getItem('hq_late_alert') === '0') return;
    const r = fresh[0];
    const msg = `⏰ 지연 ${hqDurTxt(r.late)} · ${r.s.managerName || '담당 미지정'} · ${r.s.artistName || r.s.title || ''} (${r.note})` + (fresh.length > 1 ? ` 외 ${fresh.length - 1}건` : '');
    try {
      if (document.hidden && 'Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) {
        navigator.serviceWorker.getRegistration().then(reg => reg ? reg.showNotification('로드플래너 지연 알림', { body: msg, tag: 'late', renotify: true }) : new Notification('로드플래너 지연 알림', { body: msg }));
      } else alert(msg);
    } catch (e) { }
  }

  function bindBriefHover(box) {
    let pop = document.getElementById('tb-pop');
    if (!pop) {
      pop = document.createElement('div'); pop.id = 'tb-pop'; pop.className = 'tb-pop'; pop.style.display = 'none';
      document.body.appendChild(pop);
      pop.addEventListener('mouseenter', () => clearTimeout(pop._t));
      pop.addEventListener('mouseleave', () => { pop._t = setTimeout(() => { pop.style.display = 'none'; }, 120); });
      pop.addEventListener('click', (e) => {
        const it = e.target.closest('[data-id]');
        if (it) { pop.style.display = 'none'; Admin.openScheduleDetail(it.dataset.id); }
      });
      document.addEventListener('click', (e) => { if (!e.target.closest('.tb-tile') && !e.target.closest('#tb-pop')) pop.style.display = 'none'; });
    }
    const TITLE = { all: '오늘 전체 일정', done: '완료된 일정', moving: '이동 중인 일정', late: '지연·미확인 일정', ack: '매니저가 아직 확인 안 한 변경', active: '가동 중인 차량/팀' };
    const show = (tile) => {
      clearTimeout(pop._t);
      const k = tile.dataset.k, list = briefLists[k] || [];
      const items = list.map(({ s, note, late }) => `
        <div class="tb-pop-item" data-id="${esc(s.id)}">
          <div class="r1"><span class="tm">${esc(s.startTime || '--:--')}${s.endTime ? ' ~ ' + esc(s.endTime) : ''}</span>${late ? `<span class="lt">지연 ${hqDurTxt(late)}</span>` : ''}${note && !late ? `<span class="nt">${esc(note)}</span>` : ''}</div>
          <div class="r2">${esc(s.artistName || '')} <span>${esc(s.title || '')}</span></div>
          <div class="r3">${esc(s.managerName || '담당 미지정')}${s.vehicleName ? ' · ' + esc(s.vehicleName) : ''}${late && note ? ' · ' + esc(note) : ''}</div>
        </div>`).join('');
      pop.innerHTML = `<div class="tb-pop-h">${TITLE[k]} <b>${list.length}건</b></div>${items || '<div class="tb-pop-empty">해당하는 일정이 없어요.</div>'}<div class="tb-pop-f">일정을 클릭하면 상세 정보가 열려요.</div>`;
      const r = tile.getBoundingClientRect();
      pop.style.display = 'block';
      const w = pop.offsetWidth;
      pop.style.left = Math.max(10, Math.min(window.innerWidth - w - 10, r.left)) + 'px';
      pop.style.top = (r.bottom + 8) + 'px';
    };
    box.querySelectorAll('.tb-tile').forEach(tile => {
      tile.addEventListener('mouseenter', () => show(tile));
      tile.addEventListener('focus', () => show(tile));
      tile.addEventListener('click', () => show(tile));
      tile.addEventListener('mouseleave', () => { pop._t = setTimeout(() => { pop.style.display = 'none'; }, 150); });
    });
  }
  setInterval(() => {
    try { renderKPI(); } catch (e) {}
    // 12/25 정밀 점검: 켜 둔 하루 막대도 1분마다 다시 그림 — '지금' 선·지연 색이 처음 연 시각에 멈춰 있던 것
    //  (18:45에 위 숫자는 '지연 1'인데 막대는 '지금 17:58'·예정 색 그대로, 12/24 저녁 실사용 점검 #3)
    //  창이 열려 있거나 화면이 숨어 있으면 건드리지 않고, 보던 스크롤 자리는 그대로 둠
    try {
      if (document.hidden || state.currentView !== 'gantt' || fmtDate(state.currentDate) !== fmtDate(new Date())) return;
      if (document.querySelector('.modal-overlay.active, #ask-back')) return;
      const vp = el.scheduleViewport; if (!vp) return;
      const box = vp.querySelector('.gv2'), sl = box ? box.scrollLeft : null, st = vp.scrollTop, wy = window.scrollY;
      Promise.resolve(renderGanttView()).then(() => {
        const nb = vp.querySelector('.gv2'); if (nb && sl != null) nb.scrollLeft = sl;
        vp.scrollTop = st; if (window.scrollY !== wy) window.scrollTo(0, wy);
      }).catch(() => { });
    } catch (e) { }
  }, 60000);

  // ── 뷰 렌더링 라우터 ──
  // 보고 있는 날짜가 오늘인지 한눈에 (11-28): 오늘이면 '오늘' 표시 + 오늘 버튼은 흐리게,
  //  다른 날이면 '3일 뒤'·'2일 전' 표시 + 버튼은 '오늘로' 로 눈에 띄게
  function updateTodayMark() {
    try {
      const btn = el.btnToday;
      const now = new Date(); const cur = state.currentDate; const v = state.currentView;
      const day0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const diff = Math.round((day0(cur) - day0(now)) / 864e5);
      let isNow, rel = '';
      if (v === 'month') { const md = (cur.getFullYear() - now.getFullYear()) * 12 + cur.getMonth() - now.getMonth(); isNow = md === 0; rel = isNow ? '이번 달' : md === 1 ? '다음 달' : md === -1 ? '지난달' : md > 0 ? `${md}달 뒤` : `${-md}달 전`; }
      else if (v === 'week') { const ws = (d) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x.getTime(); }; const wd = Math.round((ws(cur) - ws(now)) / (7 * 864e5)); isNow = wd === 0; rel = isNow ? '이번 주' : wd === 1 ? '다음 주' : wd === -1 ? '지난주' : wd > 0 ? `${wd}주 뒤` : `${-wd}주 전`; }
      else { isNow = diff === 0; rel = isNow ? '오늘' : diff === 1 ? '내일' : diff === -1 ? '어제' : diff > 0 ? `${diff}일 뒤` : `${-diff}일 전`; }
      // 날짜 두 줄: 위 작은 글씨 '2026년 · 5일 뒤', 아래 큰 글씨 '12월 3일 (목)' → 오른쪽에 캘린더 버튼 자리 (11-28)
      const h = el.currentDateText;
      if (h) {
        const raw = h.dataset.raw && h.querySelector('.cdt-d') ? h.dataset.raw : h.textContent;
        const m = /^(\d{4})년\s*(.*)$/.exec(String(raw).trim());
        h.dataset.raw = raw;
        // 월간(일 없음)은 '2026년 12월' 한 줄, 날짜가 있는 화면만 두 줄 (11-28)
        if (m && !/일/.test(m[2] || '')) {
          h.innerHTML = `<span class="cdt-one"></span><span id="date-rel-chip" class="date-rel-chip"></span>`;
          h.querySelector('.cdt-one').textContent = `${m[1]}년 ${m[2] || ''}`.trim();
          h.classList.add('one');
        } else if (m) {
          h.classList.remove('one');
          // '5일 뒤' 표시는 날짜(12월 3일 (목)) 옆에 — 월간 '다음 달'과 같은 자리 (11-28)
          h.innerHTML = `<small class="cdt-y">${m[1]}년</small><span class="cdt-row"><span class="cdt-d"></span><span id="date-rel-chip" class="date-rel-chip"></span></span>`;
          h.querySelector('.cdt-d').textContent = m[2] || '';
        }
      }
      const chip2 = document.getElementById('date-rel-chip');
      if (chip2) { chip2.textContent = rel; chip2.hidden = !rel; chip2.classList.toggle('now', !!isNow); }
      if (btn) { btn.textContent = '오늘'; btn.classList.toggle('is-now', !!isNow); btn.classList.toggle('go-now', !isNow); btn.setAttribute('aria-pressed', isNow ? 'true' : 'false'); }
    } catch (e) { }
  }

  async function renderCurrentView() {
    try { await renderCurrentViewInner(); } finally { updateTodayMark(); }
  }

  async function renderCurrentViewInner() {
    if (state.currentView === 'month') {
      await renderMonthView();
    } else if (state.currentView === 'week') {
      await renderWeekView();
    } else if (state.currentView === 'gantt') {
      await renderGanttView();
    } else if (state.currentView === 'kanban') {
      await renderKanbanView();
    } else if (state.currentView === 'map') {
      await renderMapView();
    } else if (state.currentView === 'analytics') {
      await renderAnalyticsView();
    }
  }

  // 아티스트 필터 매칭 헬퍼 함수
  function matchArtistSchedule(s, filterId, artistsList) {
    if (!filterId || filterId === 'ALL') return true;
    if (s.artistId === filterId) return true;
    if (s.artistId === 'ALL') return true;
    if (Array.isArray(s.artistIds) && s.artistIds.includes(filterId)) return true;
    if (s.artistName) {
      if (s.artistName.includes('전체') || s.artistName.includes('전원')) return true;
      if (artistsList && Array.isArray(artistsList)) {
        const targetArt = artistsList.find(a => a.id === filterId);
        if (targetArt && targetArt.name) {
          const shortName = targetArt.name.split(' ')[0];
          if (s.artistName.includes(shortName)) return true;
        }
      }
    }
    return false;
  }

  // ── 1. 월간 캘린더 뷰 (Month View) ──
  async function renderMonthView() {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth();
    if (el.calendarTitle) el.calendarTitle.textContent = `${year}년 ${month + 1}월`;
    if (el.currentDateText) el.currentDateText.textContent = `${year}년 ${month + 1}월`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay(); // 0(일) ~ 6(토)
    const totalDays = lastDay.getDate();

    const artists = await window.hqStore.getArtists();
    let allSchedules = await window.hqStore.getSchedules();
    const monthAll = allSchedules;   // 아래 아티스트 표(범례)는 고르기 전 전체 기준으로
    if (state.selectedArtistFilter !== 'ALL') {
      allSchedules = allSchedules.filter(s => matchArtistSchedule(s, state.selectedArtistFilter, artists));
    }
    if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') {
      allSchedules = allSchedules.filter(s => s.managerId === state.selectedManagerFilter);
    }

    const WK = ['일', '월', '화', '수', '목', '금', '토'];
    let html = `<div class="mv2"><div class="mv2-head">${WK.map((w, i) => `<span class="${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</span>`).join('')}</div><div class="mv2-grid">`;
    for (let i = 0; i < startDayOfWeek; i++) html += `<div class="mv2-empty cal-empty-slot"></div>`;
    const todayStr = fmtDate(new Date());
    const artColorOf = (sch) => {
      const isAll = sch.artistId === 'ALL' || (sch.artistName && (sch.artistName.includes('전원') || sch.artistName.includes('전체')));
      if (isAll) return { color: '#52525b', all: true };
      let art = artists.find(a => a.id === sch.artistId);
      if (!art && (sch.artistName || sch.artist)) { const n = sch.artistName || sch.artist || ''; art = artists.find(a => n.includes(a.name.split(' ')[0]) || a.name.includes(n)); }
      return { color: art ? (art.color || '#4C57D6') : '#4C57D6', all: false };
    };
    for (let day = 1; day <= totalDays; day++) {
      const d = new Date(year, month, day);
      const dateStr = fmtDate(d);
      const isToday = dateStr === todayStr;
      const dow = d.getDay();
      const daySchedules = allSchedules.filter(s => s.date === dateStr).sort((x, y) => String(x.startTime || '').localeCompare(String(y.startTime || '')));
      const rows = daySchedules.slice(0, 3).map(sch => {
        const c = artColorOf(sch);
        const t = (c.all ? '[전원] ' : '') + (sch.title || '');
        const full = `${sch.artistName || ''} · ${sch.startTime || ''} ${sch.title || ''}`;
        return `<div class="cal-event-pill mv2-ev" data-sch-id="${esc(sch.id)}" title="${esc(full)}"><span class="mv2-dot" style="background:${esc(sch.isSecret ? '#9333ea' : c.color)}"></span><span class="mv2-tm">${esc(sch.startTime || '')}</span><span class="mv2-tt">${esc(t)}</span></div>`;
      }).join('');
      const more = daySchedules.length > 3 ? `<div class="mv2-more">+${daySchedules.length - 3}개 더</div>` : '';
      html += `<div class="cal-cell mv2-cell ${isToday ? 'today' : ''}" data-date="${esc(dateStr)}"><span class="mv2-num ${dow === 0 ? 'sun' : dow === 6 ? 'sat' : ''}">${esc(day)}</span><div class="cell-events">${rows}${more}</div></div>`;
    }
    // 아래 아티스트 표: 누르면 그 아티스트 일정만, 다시 누르거나 '전체'를 누르면 모두 (11-28)
    const used = new Map();   // id → [이름, 색]
    monthAll.filter(s => s.date && s.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`)).forEach(s => {
      const c = artColorOf(s);
      if (c.all) used.set('ALL', ['전원', '#52525b']);
      else { const a = artists.find(x => x.id === s.artistId); if (a) used.set(a.id, [String(a.name).replace(/\s*\([^)]*\)\s*$/, ''), a.color || '#4C57D6']); }
    });
    const curF = state.selectedArtistFilter || 'ALL';
    const legend = [...used].filter(([id]) => id !== 'ALL').map(([id, [n, c]]) => `<button type="button" class="mv2-lg${curF === id ? ' on' : ''}" data-legend-art="${esc(id)}" aria-pressed="${curF === id}"><i style="background:${esc(c)}"></i>${esc(n)}</button>`).join('');
    const allBtn = `<button type="button" class="mv2-lg${curF === 'ALL' ? ' on' : ''}" data-legend-art="ALL" aria-pressed="${curF === 'ALL'}"><i style="background:#52525b"></i>전체</button>`;
    html += `</div>${used.size ? `<div class="mv2-legend">${allBtn}${legend}</div>${curF !== 'ALL' ? '<div class="mv2-lg-hint">전원(전체 회의 등) 일정은 같이 보여요</div>' : ''}` : ''}</div>`;
    el.scheduleViewport.innerHTML = html;
  }

  // ── 2. 주간 타임테이블 뷰 (Week View) ──
  async function renderWeekView() {
    const baseDate = new Date(state.currentDate);
    const dayOfWeek = baseDate.getDay(); // 0(일) ~ 6(토)
    const weekStart = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - dayOfWeek);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const startY = weekStart.getFullYear();
    const startM = weekStart.getMonth() + 1;
    const startD = weekStart.getDate();

    const endY = weekEnd.getFullYear();
    const endM = weekEnd.getMonth() + 1;
    const endD = weekEnd.getDate();

    let titleText = '';
    if (startY === endY && startM === endM) {
      titleText = `${startY}년 ${startM}월 (${startD}일 ~ ${endD}일)`;
    } else if (startY === endY) {
      titleText = `${startY}년 ${startM}월 ${startD}일 ~ ${endM}월 ${endD}일`;
    } else {
      titleText = `${startY}년 ${startM}월 ${startD}일 ~ ${endY}년 ${endM}월 ${endD}일`;
    }

    if (el.calendarTitle) el.calendarTitle.textContent = `${titleText} 주간 시간표`;
    if (el.currentDateText) el.currentDateText.textContent = titleText;

    const artists = await window.hqStore.getArtists();
    let allSchedules = await window.hqStore.getSchedules();
    if (state.selectedArtistFilter !== 'ALL') {
      allSchedules = allSchedules.filter(s => matchArtistSchedule(s, state.selectedArtistFilter, artists));
    }
    if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') {
      allSchedules = allSchedules.filter(s => s.managerId === state.selectedManagerFilter);
    }

    const weekDays = [];
    for (let i = 0; i < 7; i++) weekDays.push(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i));
    if (startY === endY && startM === endM && el.currentDateText) el.currentDateText.textContent = `${startY}년 ${startM}월 ${startD}일 ~ ${endD}일`;

    // 시안: 06~24시 시간 격자, 일정은 시작~끝 길이만큼 블록, 겹치면 옆으로 나눔, 오늘은 지금 시각 빨간 선
    const H0 = 6, H1 = 24;
    // 1시간 = 28px, 큰 화면에서는 남는 높이만큼 늘려 아래 빈 공간을 채움 (최대 44px, 12-06)
    const PX = window.innerWidth > 900 ? Math.max(28, Math.min(44, Math.floor((window.innerHeight - 390) / (H1 - H0)))) : 28;
    const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
    const todayStr = fmtDate(new Date());
    const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
    const colorOf = (sch) => { if (sch.isSecret) return '#9333ea'; if (sch.artistId === 'ALL') return '#52525b'; const a = artists.find(x => x.id === sch.artistId); return a ? (a.color || '#4C57D6') : '#4C57D6'; };
    const nameOf = (sch) => { if (sch.artistId === 'ALL') return '전원'; const a = artists.find(x => x.id === sch.artistId); return String((a && a.name) || sch.artistName || '').replace(/\s*\([^)]*\)\s*$/, ''); };
    const WK = ['일', '월', '화', '수', '목', '금', '토'];
    const perDay = weekDays.map(d => allSchedules.filter(s => s.date === fmtDate(d)).sort((x, y) => String(x.startTime || '').localeCompare(String(y.startTime || ''))));
    const head = weekDays.map((d, i) => {
      const isT = fmtDate(d) === todayStr;
      return `<div class="wv2-dh ${isT ? 'today' : ''}"><span class="wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${WK[i]}</span><b>${d.getDate()}</b><span class="cnt">${perDay[i].length ? perDay[i].length + '건' : ''}</span></div>`;
    }).join('');
    const hours = []; for (let h = H0; h < H1; h++) hours.push(`<span style="top:${(h - H0) * PX - 7}px">${String(h).padStart(2, '0')}:00</span>`);
    const cols = weekDays.map((d, i) => {
      const isT = fmtDate(d) === todayStr;
      // 겹침 묶음 → 열 나누기
      const evs = perDay[i].map(s => { let st = toMin(s.startTime); if (st === null) st = H0 * 60; let en = toMin(s.endTime); if (en === null || en <= st) en = st + 60; return { s, st: Math.max(st, H0 * 60), en: Math.min(en, H1 * 60) }; });
      const lanes = []; evs.forEach(e => { let k = lanes.findIndex(end => end <= e.st); if (k < 0) { k = lanes.length; lanes.push(0); } lanes[k] = e.en; e.k = k; });
      const n = Math.max(1, lanes.length);
      const blocks = evs.map(e => {
        const top = (e.st - H0 * 60) / 60 * PX, h = Math.max(22, (e.en - e.st) / 60 * PX - 2);
        const c = colorOf(e.s);
        return `<div class="cal-event-pill wv2-ev" data-sch-id="${esc(e.s.id)}" title="${esc(nameOf(e.s) + ' · ' + (e.s.startTime || '') + ' ' + (e.s.title || ''))}" style="top:${top}px; height:${h}px; left:calc(${(e.k / n * 100).toFixed(2)}% + 2px); width:calc(${(100 / n).toFixed(2)}% - 4px); --ev-c:${esc(c)};"><span class="an" style="color:${esc(c)}">${esc(nameOf(e.s))}</span><span class="tt">${esc(e.s.title || '')}</span></div>`;
      }).join('');
      const line = isT && nowMin >= H0 * 60 && nowMin < H1 * 60 ? `<div class="wv2-now" style="top:${(nowMin - H0 * 60) / 60 * PX}px"></div>` : '';
      return `<div class="wv2-col ${isT ? 'today' : ''}" data-date="${esc(fmtDate(d))}">${blocks}${line}</div>`;
    }).join('');
    el.scheduleViewport.innerHTML = `<div class="wv2"><div class="wv2-in"><div class="wv2-head"><span></span>${head}</div><div class="wv2-body" style="height:${(H1 - H0) * PX}px; --wpx:${PX}px"><div class="wv2-hours">${hours.join('')}</div>${cols}</div></div></div>`;
  }

  // ── 3. 아티스트별 간트/타임라인 뷰 (Gantt View) ──
  async function renderGanttView() {
    const todayStr = fmtDate(state.currentDate);
    const y = state.currentDate.getFullYear(), m = state.currentDate.getMonth() + 1, d = state.currentDate.getDate();
    const WK = ['일', '월', '화', '수', '목', '금', '토'];
    if (el.calendarTitle) el.calendarTitle.textContent = `${todayStr} 당일 동선`;
    if (el.currentDateText) el.currentDateText.textContent = `${y}년 ${m}월 ${d}일 (${WK[state.currentDate.getDay()]})`;

    const artists = await window.hqStore.getArtists();
    let schedules = await window.hqStore.getSchedules({ date: todayStr });
    if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') schedules = schedules.filter(s => s.managerId === state.selectedManagerFilter);
    const showArtists = state.selectedArtistFilter && state.selectedArtistFilter !== 'ALL' ? artists.filter(a => a.id === state.selectedArtistFilter) : artists;

    // 시안: 아티스트 한 줄 · 06~24시 막대 (예정 · 진행/이동 중 · 지연 · 완료) · 지금 시각 빨간 선
    const H0 = 6, H1 = 24, SPAN = (H1 - H0) * 60;
    const toMin = (t) => { const mm = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return mm ? (+mm[1]) * 60 + (+mm[2]) : null; };
    const pct = (min) => Math.max(0, Math.min(100, (min - H0 * 60) / SPAN * 100));
    const isToday = todayStr === fmtDate(new Date());
    const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
    const thr = lateThreshold();
    const clean = (l) => String(l || '').replace(/^\[[^\]]+\]\s*/, '');
    const ticks = []; for (let h = H0; h < H1; h += 2) ticks.push(`<span style="left:${pct(h * 60)}%">${String(h).padStart(2, '0')}시</span>`);

    const mobileRows = [];   // 휴대폰용: 아티스트별 일정 카드 (막대 대신)
    const hm = (min) => { const v = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`; };
    const rows = showArtists.map(art => {
      const artSch = schedules.filter(s => matchArtistSchedule(s, art.id, artists)).sort((x, z) => String(x.startTime || '').localeCompare(String(z.startTime || '')));
      let anyLate = false, moveLate = false;
      const bars = [];
      artSch.forEach(sch => {
        const canView = window.AuthPersona ? window.AuthPersona.canViewSecret(sch) : true;
        const title = sch.isSecret && !canView ? '대외비 일정' : (sch.title || '');
        const tl = (Array.isArray(sch.timeline) ? sch.timeline : []).filter(t => toMin(t.time) !== null);
        const st = toMin(sch.startTime), en = toMin(sch.endTime);
        const firstOpen = openStep(sch, schedules);
        tl.forEach((t, i) => {
          const a0 = toMin(t.time); const nx = tl[i + 1] ? toMin(tl[i + 1].time) : st;
          const a1 = nx !== null && nx > a0 ? nx : a0 + 30;
          if (st !== null && a0 >= st) return;                 // 본 일정 시간 안의 단계는 본 막대로
          let cls = 'plan';
          if (t.done) cls = 'done';
          else if (t.moving) {
            // 이동 중이어도 도착 목표가 지났거나 '지연 예상' 보고가 있으면 지연(빨강) — 위 카운터의 '지연'과 맞춤
            const ml = isToday ? movingLate(sch, todayStr, nowMin) : null;
            if (ml) { cls = 'late'; anyLate = true; moveLate = true; } else cls = 'live';
          }
          else if (isToday && t === firstOpen && nowMin - a0 >= thr) { cls = 'late'; anyLate = true; }
          bars.push({ a0, a1, cls, label: clean(t.label) || '이동', id: sch.id });
        });
        if (st !== null) {
          const done = sch.status === '완료' || (tl.length && tl.every(t => t.done));
          const live = !done && isToday && nowMin >= st && nowMin < (en || st + 60);
          bars.push({ a0: st, a1: en && en > st ? en : st + 60, cls: done ? 'done' : live ? 'live' : 'plan', label: title, id: sch.id, main: true });
        }
      });
      const mgr = artSch.find(s => s.managerName);
      const seenAt = artSch.map(changeSeenAt).filter(Boolean).pop();
      const sub = mgr ? (anyLate ? `${mgr.managerName} · ${moveLate ? '지연' : '응답 없음'}` : mgr.managerName + (seenAt ? ` · 매니저 확인 ${seenAt}` : '')) : '';
      const barHtml = bars.map(b => `<div class="cal-event-pill gv2-bar ${b.cls}${b.main ? ' main' : ''}" data-sch-id="${esc(b.id)}" title="${esc(b.label)}" style="left:${pct(b.a0)}%; width:${Math.max(0.8, pct(b.a1) - pct(b.a0))}%">${esc(b.label)}</div>`).join('');
      mobileRows.push({ art, sub, anyLate, items: artSch.map(sch => {
        const mine = bars.filter(x => x.id === sch.id);
        const main = mine.find(x => x.main) || {};
        return { sch, main, steps: mine.filter(x => !x.main) };
      }) });
      return `<div class="gv2-row${anyLate ? ' late' : ''}">
        <div class="gv2-who"><span class="gv2-dot" style="background:${esc(art.color || '#4C57D6')}"></span><span><b>${esc(String(art.name || '').replace(/\s*\([^)]*\)\s*$/, ''))}</b><small class="${anyLate ? 'bad' : ''}">${esc(sub)}</small></span></div>
        <div class="gv2-track">${barHtml || '<span class="gv2-none">오늘 일정 없음</span>'}${isToday && nowMin >= H0 * 60 ? `<i class="gv2-now" style="left:${pct(nowMin)}%"></i>` : ''}</div>
      </div>`;
    }).join('');
    const nowTxt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    // 휴대폰: 06~24시 막대는 칸이 너무 작아 '기상'·'픽업' 글자가 잘림 → 아티스트별로 그날 동선을 세로 카드로 (11-28)
    if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) {
      const ST = { plan: '예정', live: '진행 중', late: '지연', done: '완료' };
      const cards = mobileRows.map(r => {
        const nm = esc(String(r.art.name || '').replace(/\s*\([^)]*\)\s*$/, ''));
        const head = `<div class="gv2m-who"><span class="gv2-dot" style="background:${esc(r.art.color || '#4C57D6')}"></span><b>${nm}</b>${r.sub ? `<small class="${r.anyLate ? 'bad' : ''}">${esc(r.sub)}</small>` : ''}</div>`;
        if (!r.items.length) return `<div class="gv2m-art gv2m-noitem">${head}<span class="gv2m-none">일정 없음</span></div>`;
        const items = r.items.map(it => {
          const sch = it.sch; const m = it.main;
          const steps = it.steps.map(st => `<li class="${st.cls}"><time>${hm(st.a0)}</time><span>${esc(st.label)}</span></li>`).join('');
          const range = `${esc(String(sch.startTime || '').slice(0, 5))}${sch.endTime ? '–' + esc(String(sch.endTime).slice(0, 5)) : ''}`;
          return `<div class="cal-event-pill gv2m-card ${m.cls || 'plan'}" data-sch-id="${esc(sch.id)}">
            <div class="gv2m-top"><span class="gv2m-time">${range}</span><span class="gv2m-st ${m.cls || 'plan'}">${ST[m.cls] || '예정'}</span></div>
            <div class="gv2m-title">${esc(m.label || sch.title || '')}</div>
            ${sch.location ? `<div class="gv2m-loc">${esc(String(sch.location).replace(/\s*\([^)]*\)\s*$/, ''))}</div>` : ''}
            ${steps ? `<ol class="gv2m-steps">${steps}</ol>` : ''}
          </div>`;
        }).join('');
        return `<div class="gv2m-art${r.anyLate ? ' late' : ''}">${head}${items}</div>`;
      }).join('');
      el.scheduleViewport.innerHTML = `<div class="gv2m">${cards || '<div class="gv2-empty">등록된 아티스트가 없어요.</div>'}</div>`;
      return;
    }
    el.scheduleViewport.innerHTML = `<div class="gv2"><div class="gv2-in">
      <div class="gv2-row head"><div class="gv2-who"></div><div class="gv2-ticks">${ticks.join('')}</div></div>
      ${rows || '<div class="gv2-empty">등록된 아티스트가 없어요.</div>'}
      <div class="gv2-legend"><span><i class="plan"></i>예정</span><span><i class="live"></i>진행 · 이동 중</span><span><i class="late"></i>지연 · 미확인</span><span><i class="done"></i>완료</span>${isToday ? `<span><i class="nowk"></i>지금 ${nowTxt}</span>` : ''}</div>
    </div></div>`;
    // 큰 화면: 아티스트 줄 높이를 남는 화면 높이에 맞춰 늘림 (64~120px, 12-06)
    try {
      const gin = el.scheduleViewport.querySelector('.gv2-in'), nRows = gin ? gin.querySelectorAll('.gv2-row:not(.head)').length : 0;
      if (gin && nRows && window.innerWidth > 900) {
        const free = window.innerHeight - gin.getBoundingClientRect().top - 90;
        gin.style.setProperty('--gv2-h', Math.max(64, Math.min(120, Math.floor(free / nRows))) + 'px');
      }
    } catch (e) { }
    // 휴대폰처럼 좁은 화면: 06시부터만 보여서 오후 일정이 화면 밖에 있으면 '없는 것'처럼 보임 (11-28)
    //  → 오늘이면 지금 시각, 아니면 그날 가장 이른 막대가 보이게 가로 스크롤을 옮김
    try {
      const box = el.scheduleViewport.querySelector('.gv2');
      if (box && box.scrollWidth > box.clientWidth + 4) {
        const all = [...box.querySelectorAll('.gv2-bar')].map(b => parseFloat(b.style.left) || 0);
        const target = isToday && nowMin >= H0 * 60 ? Math.max(0, pct(nowMin) - 8) : (all.length ? Math.max(0, Math.min(...all) - 3) : 0);
        const track = box.querySelector('.gv2-track, .gv2-ticks');
        const tw = track ? track.getBoundingClientRect().width : 0;
        if (tw && target > 0) box.scrollLeft = Math.round(tw * target / 100);
      }
    } catch (e) { }
  }

  // ── 4. 실시간 관제 칸반 보드 뷰 (Kanban View) ──
  async function renderKanbanView() {
    const todayStr = fmtDate(state.currentDate);
    if (el.calendarTitle) el.calendarTitle.textContent = `${todayStr} 실시간 상황판`;
    if (el.currentDateText) {
      const y = state.currentDate.getFullYear();
      const m = state.currentDate.getMonth() + 1;
      const d = state.currentDate.getDate();
      el.currentDateText.textContent = `${y}년 ${m}월 ${d}일`;
    }

    const artists = await window.hqStore.getArtists();
    let schedules = await window.hqStore.getSchedules({ date: todayStr });
    if (state.selectedArtistFilter !== 'ALL') {
      schedules = schedules.filter(s => matchArtistSchedule(s, state.selectedArtistFilter, artists));
    }
    if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') {
      schedules = schedules.filter(s => s.managerId === state.selectedManagerFilter);
    }

    const cols = [
      { key: 'ready', title: '예정 · 출발 대기' },
      { key: 'moving', title: '픽업 · 이동 중' },
      { key: 'shop', title: '헤메 · 샵 진행 중' },
      { key: 'onsite', title: '현장 대기 · 진행 중' },
      { key: 'done', title: '일정 완료' }
    ];
    // 칸 나누기: 지금 단계 기준 (아직 아무 단계도 안 했으면 '예정·출발 대기')
    const categorized = { ready: [], moving: [], shop: [], onsite: [], done: [] };
    schedules.forEach(s => {
      const st = s.status || '';
      if (st === '취소' || st === 'cancelled') return;   // 12/20: 취소된 일정은 상황판 칸에 넣지 않음
      const tl = (Array.isArray(s.timeline) ? s.timeline : []).filter(t => !/^\[기상/.test(t.label || ''));
      if (st === '완료' || st === 'completed' || (tl.length && tl.every(t => t.done))) { categorized.done.push(s); return; }
      if (st === '이동중' || tl.some(t => t.moving && !t.done)) { categorized.moving.push(s); return; }
      const started = tl.some(t => t.done);
      if (!started) { categorized.ready.push(s); return; }
      const cur = tl.find(t => !t.done);
      const lastDone = [...tl].reverse().find(t => t.done);
      if (st === '샵진행' || /샵|헤어|메이크업/.test((lastDone && lastDone.label) || '')) categorized.shop.push(s);
      else categorized.onsite.push(s);
    });

    // 시안: 밝은 5칸, 카드 = 아티스트 · 시각 · 지금 단계 · 담당 · 상태 한 줄 (지연은 빨간 테두리)
    const isToday = todayStr === fmtDate(new Date());
    const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
    const toMin = (t) => { const mm = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return mm ? (+mm[1]) * 60 + (+mm[2]) : null; };
    const clean = (l) => String(l || '').replace(/^\[[^\]]+\]\s*/, '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();
    const thr = lateThreshold();
    const card = (sch, key) => {
      const canView = window.AuthPersona ? window.AuthPersona.canViewSecret(sch) : true;
      const hide = sch.isSecret && !canView;
      const art = artists.find(a => a.id === sch.artistId);
      const color = art ? (art.color || '#4C57D6') : (sch.artistId === 'ALL' ? '#52525b' : '#4C57D6');
      const aname = sch.artistId === 'ALL' ? '전원' : String((art && art.name) || sch.artistName || '아티스트').replace(/\s*\([^)]*\)\s*$/, '');
      const tl = Array.isArray(sch.timeline) ? sch.timeline : [];
      const cur = tl.find(t => t.moving && !t.done) || tl.find(t => !t.done && !/^\[기상/.test(t.label || ''));
      const lastDone = [...tl].reverse().find(t => t.done);
      const waitOn = openStep(sch, schedules);   // 12-18: 진행 중인 샵/현장·넘긴 앞 단계는 '응답 없음'으로 세지 않음
      let title = hide ? '대외비 일정' : (sch.title || '');
      let time = sch.startTime || '';
      let line = '', lineCls = '';
      if (key === 'done') { line = '완료'; lineCls = 'mute'; time = (lastDone && lastDone.time) || sch.endTime || time; }
      else if (cur && (key === 'moving' || key === 'shop' || key === 'onsite')) {
        if (!hide) title = clean(cur.label) || title;
        time = cur.time || time;
        const cm = toMin(cur.time);
        if (key === 'moving') line = cm !== null && isToday ? (nowMin >= cm ? `${nowMin - cm}분 전 출발` : `${cur.time} 출발 예정`) : '이동 중';
        else line = cm !== null && isToday && nowMin >= cm ? `${nowMin - cm}분째 진행` : '진행 예정';
      } else if (cur) {
        const cm = toMin(cur.time);
        line = `${clean(cur.label) || '다음 단계'} ${cur.time || ''}`.trim();
        const wm = waitOn ? toMin(waitOn.time) : null;
        if (wm !== null && isToday && !waitOn.moving && nowMin - wm >= thr) { line = `응답 없음 ${hqDurTxt(nowMin - wm)}`; lineCls = 'bad'; }
      }
      try { const ack = window.hqStore.ackState && window.hqStore.ackState(sch); if (ack && ack.pending && key !== 'done') { line = '시간 변경 · 확인 대기'; lineCls = 'warn'; } } catch (e) { }
      const late = lineCls === 'bad';
      return `<button type="button" class="kb2-card${late ? ' late' : ''}${key === 'done' ? ' done' : ''}" data-sch-id="${esc(sch.id)}" onclick="Admin.openScheduleDetailModal(${escJs(sch.id)})">
        <span class="kb2-top"><span class="kb2-art"><i style="background:${esc(color)}"></i>${esc(aname)}</span><b>${esc(time)}</b></span>
        <span class="kb2-title">${esc(title)}</span>
        <span class="kb2-mgr">${esc(sch.managerName || '담당 미지정')}</span>
        ${line ? `<span class="kb2-line ${lineCls}">${esc(line)}</span>` : ''}
      </button>`;
    };
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    let html = `<p class="kb2-note">매니저가 앱에서 상태 버튼을 누르면 카드가 자동으로 다음 칸으로 옮겨져요${isToday ? ` · ${hm} 기준` : ''}</p><div class="kb2">`;
    cols.forEach(col => {
      const list = categorized[col.key];
      const cards = list.map(sch => card(sch, col.key));
      const lateN = cards.filter(c => c.includes('kb2-card late')).length;
      html += `<section class="kb2-col ${col.key}"><header><h3>${esc(col.title)}</h3>${lateN ? `<span class="kb2-late">지연 ${lateN}</span>` : ''}<span class="kb2-n">${list.length}</span></header>${cards.join('') || '<p class="kb2-empty">지금은 없어요</p>'}</section>`;
    });
    html += `</div>`;
    el.scheduleViewport.innerHTML = html;
  }

  // ── 5. 종합 관제 지도 뷰 (Map View) ──
  async function renderMapView() {
    const todayStr = fmtDate(state.currentDate);
    if (el.calendarTitle) el.calendarTitle.textContent = `${todayStr} 오늘 일정 지도`;
    if (el.currentDateText) {
      const y = state.currentDate.getFullYear();
      const m = state.currentDate.getMonth() + 1;
      const d = state.currentDate.getDate();
      el.currentDateText.textContent = `${y}년 ${m}월 ${d}일`;
    }

    const artists = await window.hqStore.getArtists();
    const vehicles = await window.hqStore.getVehicles();
    let schedules = await window.hqStore.getSchedules({ date: todayStr });
    if (state.selectedArtistFilter !== 'ALL') {
      schedules = schedules.filter(s => matchArtistSchedule(s, state.selectedArtistFilter, artists));
    }
    if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') {
      schedules = schedules.filter(s => s.managerId === state.selectedManagerFilter);
    }

    // 시안: 밝은 지도판 위에 아티스트 위치 핀 + 말풍선(장소 · 담당 · 지금 상태), 지연은 빨간 테두리, '전체 보기 / 지연만'
    const WK = ['일', '월', '화', '수', '목', '금', '토'];
    const isToday = todayStr === fmtDate(new Date());
    const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (el.currentDateText) el.currentDateText.textContent = `${state.currentDate.getFullYear()}년 ${state.currentDate.getMonth() + 1}월 ${state.currentDate.getDate()}일 (${WK[state.currentDate.getDay()]})${isToday ? ' · ' + hm : ''}`;
    const toMin = (t) => { const mm = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return mm ? (+mm[1]) * 60 + (+mm[2]) : null; };
    const clean = (l) => String(l || '').replace(/^\[[^\]]+\]\s*/, '');
    const thr = lateThreshold();
    // 오픈스트리트맵(Leaflet) 위에 일정 핀 · 좌표가 없으면 장소 이름으로 찾아서 표시
    const pins = schedules.map(sch => {
      const canView = window.AuthPersona ? window.AuthPersona.canViewSecret(sch) : true;
      const hide = sch.isSecret && !canView;
      const art = artists.find(a => a.id === sch.artistId);
      const color = art ? (art.color || '#4C57D6') : '#52525b';
      const aname = sch.artistId === 'ALL' ? '전원' : String((art && art.name) || sch.artistName || '').replace(/\s*\([^)]*\)\s*$/, '');
      const tl = Array.isArray(sch.timeline) ? sch.timeline : [];
      const done = sch.status === '완료' || (tl.length && tl.every(t => t.done));
      const mv = tl.find(t => t.moving && !t.done);
      const next = tl.find(t => !t.done && !/^\[기상/.test(t.label || ''));
      const open = openStep(sch, schedules);   // 12-18: '미확인'은 본사가 실제로 기다리는 단계로만
      const om = open ? toMin(open.time) : null;
      let place = hide ? '비공개 장소' : (String(sch.location || '장소 미정').replace(/\s*\([^)]*\)\s*$/, '').slice(0, 24));
      let line = '', cls = 'plan';
      if (done) { line = '완료'; cls = 'done'; }
      else if (mv) { line = '이동 중' + (mv.label ? ' · ' + clean(mv.label).slice(0, 14) : ''); cls = 'move'; }
      else if (open && om !== null && isToday && nowMin - om >= thr) { line = `미확인 ${hqDurTxt(nowMin - om)} · ${clean(open.label).slice(0, 12)}`; cls = 'late'; }
      else if (tl.some(t => t.done)) { const ld = [...tl].reverse().find(t => t.done); line = /샵|헤어|메이크업/.test(ld.label || '') ? '샵 진행 중' : '진행 중'; cls = 'live'; }
      else if (next) { line = `${next.time} ${clean(next.label).slice(0, 10)} 예정`; }
      const lat = Number(sch.lat || sch.locationLat), lng = Number(sch.lng || sch.locationLng);
      return { sch, color, aname, place, mgr: sch.managerName || '담당 미지정', line, cls, hide, lat: !hide && lat ? lat : null, lng: !hide && lng ? lng : null, where: hide ? '' : String(sch.locationAddress || sch.location || '') };
    });
    const lateN = pins.filter(p => p.cls === 'late').length;
    const onlyLate = state.mapOnlyLate === true;
    const shown = onlyLate ? pins.filter(p => p.cls === 'late') : pins;
    const busy = vehicles.filter(v => schedules.some(s => s.vehicleId === v.id || s.vehicleName === v.name)).length;
    el.scheduleViewport.innerHTML = `
      <div class="mp2">
        <div id="mp2-map" class="mp2-map" aria-label="오늘 일정 지도"></div>
        ${!pins.length ? '<div class="mp2-empty">이 날은 표시할 일정이 없어요.</div>' : onlyLate && !shown.length ? '<div class="mp2-empty">지연된 일정이 없어요.</div>' : ''}
        <div class="mp2-ctl">
          <button type="button" class="${onlyLate ? '' : 'on'}" onclick="Admin.mapFilter(false)">전체 보기 ${pins.length}</button>
          <button type="button" class="${onlyLate ? 'on' : ''}" onclick="Admin.mapFilter(true)">지연만 ${lateN}</button>
        </div>
      </div>
      <div id="mp2-nopos"></div>
      <div class="mp2-foot">차량 ${vehicles.length}대 · 오늘 배차 ${busy}대 · 핀을 누르면 일정 상세가 열려요 · 지도 © OpenStreetMap</div>`;
    const myRun = ++mapRun;
    const chip = (p) => `<button type="button" class="mp2-chip ${p.cls}" onclick="Admin.openScheduleDetailModal(${escJs(p.sch.id)})"><i style="background:${esc(p.color)}"></i><b>${esc(p.aname)}</b> ${esc(p.place)} · ${esc(p.mgr)}${p.line ? ` <em>${esc(p.line)}</em>` : ''}</button>`;
    const showNoPos = (list, why) => { const box = document.getElementById('mp2-nopos'); if (box) box.innerHTML = list.length ? `<div class="mp2-nopos"><span>${why}</span>${list.map(chip).join('')}</div>` : ''; };
    // 좌표 채우기: 저장된 좌표 → 이 PC에 기억해 둔 좌표 → 장소 이름 검색
    const geoKey = (t) => 'hq_geo_' + t.slice(0, 80);
    await Promise.all(shown.map(async (p) => {
      if (p.lat || p.hide || !p.where) return;
      try { const c = JSON.parse(localStorage.getItem(geoKey(p.where)) || 'null'); if (c && c.lat) { p.lat = c.lat; p.lng = c.lng; return; } if (c && c.fail && Date.now() - c.at < 6 * 3600000) return; } catch (e) { }
      try {
        const pt = typeof KakaoAPI !== 'undefined' && KakaoAPI.geocode ? await Promise.race([KakaoAPI.geocode(p.where), new Promise(r => setTimeout(() => r(null), 6000))]) : null;
        if (pt && pt.x && pt.y) { p.lat = Number(pt.y); p.lng = Number(pt.x); try { localStorage.setItem(geoKey(p.where), JSON.stringify({ lat: p.lat, lng: p.lng })); } catch (e) { } }
        // 못 찾은 장소는 6시간 동안 다시 묻지 않음 (매니저 상태가 바뀔 때마다 지도를 다시 그려도 같은 검색을 반복하지 않게)
        else if (navigator.onLine !== false) { try { localStorage.setItem(geoKey(p.where), JSON.stringify({ fail: true, at: Date.now() })); } catch (e) { } }
      } catch (e) { }
    }));
    if (myRun !== mapRun || !document.getElementById('mp2-map')) return;
    const L = await loadLeaflet();
    if (myRun !== mapRun || !document.getElementById('mp2-map')) return;
    if (!L) {
      document.getElementById('mp2-map').innerHTML = '<div class="mp2-empty">지도를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</div>';
      showNoPos(shown, '오늘 일정');
      return;
    }
    // 같은 날·같은 보기에서 다시 그릴 때(매니저 상태 실시간 반영 등)는 보고 있던 위치·확대를 그대로 둠
    const viewKey = todayStr + '|' + (onlyLate ? 'late' : 'all');
    const keep = hqMap && hqMapKey === viewKey ? (() => { try { return { c: hqMap.getCenter(), z: hqMap.getZoom() }; } catch (e) { return null; } })() : null;
    if (hqMap) { try { hqMap.remove(); } catch (e) { } hqMap = null; }
    hqMap = L.map('mp2-map', { zoomControl: true, attributionControl: true }).setView([37.55, 126.98], 11);
    hqMapKey = viewKey;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' }).addTo(hqMap);
    const placed = shown.filter(p => p.lat && p.lng);
    placed.forEach(p => {
      const icon = L.divIcon({ className: 'mp2-dicon', iconSize: null, iconAnchor: [0, 0],
        html: `<span class="mp2-pin ${p.cls}"><span class="mp2-tip"><b style="color:${esc(p.color)}">${esc(p.aname)}</b><span>${esc(p.place)} · ${esc(p.mgr)}</span>${p.line ? `<em>${esc(p.line)}</em>` : ''}</span><i style="background:${esc(p.color)}"></i></span>` });
      L.marker([p.lat, p.lng], { icon, title: p.aname + ' ' + p.place, keyboard: true, riseOnHover: true }).addTo(hqMap).on('click', () => Admin.openScheduleDetailModal(p.sch.id));
    });
    if (keep) hqMap.setView(keep.c, keep.z);
    else if (placed.length === 1) hqMap.setView([placed[0].lat, placed[0].lng], 13);
    else if (placed.length > 1) hqMap.fitBounds(placed.map(p => [p.lat, p.lng]), { padding: [80, 60], maxZoom: 14 });
    showNoPos(shown.filter(p => !(p.lat && p.lng)), '지도에 못 올린 일정 (장소를 찾지 못함)');
  }
  let hqMap = null, hqMapKey = '', mapRun = 0, leafletP = null;
  function loadLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (leafletP) return leafletP;
    leafletP = new Promise((resolve) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
      const t = setTimeout(() => resolve(null), 10000);
      js.onload = () => { clearTimeout(t); resolve(window.L && window.L.map ? window.L : null); };
      js.onerror = () => { clearTimeout(t); leafletP = null; resolve(null); };
      document.head.appendChild(js);
    });
    return leafletP;
  }
  Admin.mapFilter = (late) => { state.mapOnlyLate = !!late; renderMapView(); };

  // ── 6. 전사 활동 분석 차트 및 리포트 (Analytics View) ──
  async function renderAnalyticsView() {
    const year = state.currentDate.getFullYear();
    const month = state.currentDate.getMonth() + 1;
    if (el.calendarTitle) el.calendarTitle.textContent = `${year}년 ${month}월 활동 분석`;
    if (el.currentDateText) el.currentDateText.textContent = `${year}년 ${month}월`;

    const ym = `${year}-${String(month).padStart(2, '0')}`;
    const artists = await window.hqStore.getArtists();
    const managers = await window.hqStore.getManagers();
    const vehicles = await window.hqStore.getVehicles();
    let list = (await window.hqStore.getSchedules()).filter(s => String(s.date || '').startsWith(ym));
    if (state.selectedArtistFilter !== 'ALL') list = list.filter(s => matchArtistSchedule(s, state.selectedArtistFilter, artists));
    if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') list = list.filter(s => s.managerId === state.selectedManagerFilter);

    // 시안: 이번 달 기준 · 밝은 카드 · 많은 순 막대
    const total = list.length;
    const isDone = (s) => s.status === '완료' || s.status === 'completed' || (Array.isArray(s.timeline) && s.timeline.length && s.timeline.every(t => t.done));
    const done = list.filter(isDone).length;
    const norm = (cat) => {
      const c = String(cat || '').toLowerCase().trim();
      if (!c) return 'meeting';
      if (c === 'music_show' || c.includes('음악')) return 'music_show';
      if (c === 'broadcast' || /예능|라디오|방송|인터뷰/.test(c)) return 'broadcast';
      if (c === 'shooting' || /화보|광고|촬영/.test(c)) return 'shooting';
      if (c === 'event' || /행사|공연|콘서트|페스티벌/.test(c)) return 'event';
      if (c === 'fansign' || /팬사인|팬미팅|팬싸/.test(c)) return 'fansign';
      if (c === 'recording' || /녹음|레슨|연습|안무/.test(c)) return 'recording';
      if (c === 'overseas' || /해외|투어|출국/.test(c)) return 'overseas';
      return 'meeting';
    };
    const CAT = { music_show: '음악방송 · 생방송', broadcast: '예능 · 라디오 · 인터뷰', shooting: '화보 · 촬영 · 광고', event: '행사 · 콘서트 · 페스티벌', fansign: '팬미팅 · 팬사인회', recording: '녹음 · 안무 · 연습', overseas: '해외 투어 · 출국', meeting: '미팅 · 기획회의' };
    const catCount = {}; list.forEach(s => { const k = norm(s.category); catCount[k] = (catCount[k] || 0) + 1; });
    const cats = Object.entries(catCount).sort((x, y) => y[1] - x[1]);
    const artRows = artists.map(a => ({ name: String(a.name || '').replace(/\s*\([^)]*\)\s*$/, ''), color: a.color || '#4C57D6', n: list.filter(s => s.artistId === a.id).length })).filter(r => r.n > 0);
    const allN = list.filter(s => s.artistId === 'ALL').length;
    if (allN) artRows.push({ name: '전원', color: '#52525b', n: allN, all: true });
    artRows.sort((x, y) => y.n - x.n);
    const maxCat = cats.length ? cats[0][1] : 1, maxArt = artRows.length ? artRows[0].n : 1;
    const pct = (n) => total ? Math.round(n / total * 100) : 0;
    const bar = (label, n, max, color) => `<div class="an2-row"><span class="an2-lab">${esc(label)}</span><span class="an2-track"><i style="width:${Math.max(2, n / max * 100)}%; background:${esc(color)}"></i></span><b>${n}건 · ${pct(n)}%</b></div>`;
    const usedVeh = new Set(list.map(s => s.vehicleId || s.vehicleName).filter(Boolean)).size;
    const usedMgr = new Set(list.map(s => s.managerId).filter(Boolean)).size;
    const top = artRows.find(r => !r.all);
    const locCount = {}; list.forEach(s => { if (s.isSecret) return; const l = String(s.location || '').trim(); if (l) locCount[l] = (locCount[l] || 0) + 1; });
    const topLoc = Object.entries(locCount).sort((x, y) => y[1] - x[1]).slice(0, 5);
    const mgrRows = managers.map(m => { const mine = list.filter(s => s.managerId === m.id); return { m, n: mine.length, d: mine.filter(isDone).length }; }).filter(r => r.n > 0).sort((x, y) => y.n - x.n);

    el.scheduleViewport.innerHTML = `
      <div class="an2">
        <div class="an2-kpis">
          <div class="an2-kpi"><span>누적 일정</span><b>${total}건</b><small>이번 달 · 완료 ${done}건</small></div>
          <div class="an2-kpi"><span>활동 아티스트</span><b>${allN ? artists.length : artRows.filter(r => !r.all).length}팀</b><small>${top ? `최다: ${esc(top.name)} ${top.n}건` : allN ? `전원 일정 ${allN}건` : '이번 달 일정 없음'}</small></div>
          <div class="an2-kpi"><span>운영 배차 차량</span><b>${vehicles.length}대</b><small>이번 달 배차된 차량 ${usedVeh}대</small></div>
          <div class="an2-kpi"><span>현장 지원 매니저</span><b>${managers.length}명</b><small>이번 달 담당 ${usedMgr}명</small></div>
        </div>
        <div class="an2-two">
          <section class="an2-card"><h3>분야별 일정 · ${month}월 ${total}건</h3>${cats.map(([k, n]) => bar(CAT[k], n, maxCat, '#3B45C4')).join('') || '<p class="an2-empty">이번 달 일정이 없어요.</p>'}</section>
          <section class="an2-card"><h3>아티스트별 일정</h3>${artRows.map(r => bar(r.name, r.n, maxArt, r.color)).join('') || '<p class="an2-empty">이번 달 일정이 없어요.</p>'}${allN ? `<p class="an2-note">'전원'은 소속 아티스트 모두가 참여하는 일정이에요</p>` : ''}</section>
        </div>
        <div class="an2-two">
          <section class="an2-card"><h3>많이 간 장소 Top 5</h3>${topLoc.map(([l, n], i) => `<div class="an2-loc"><span class="rk">${i + 1}</span><span class="nm">${esc(l)}</span><b>${n}회</b></div>`).join('') || '<p class="an2-empty">장소 기록이 없어요.</p>'}</section>
          <section class="an2-card"><div class="an2-h"><h3>매니저별 담당 일정</h3><button type="button" class="an2-xls" onclick="Admin.exportExcel()">엑셀 받기</button></div>${mgrRows.map(r => `<div class="an2-mgr"><span class="nm">${esc(r.m.name)}</span><span class="n">${r.n}건 담당</span><span class="d">완료 ${r.d}건</span></div>`).join('') || '<p class="an2-empty">이번 달 담당 일정이 없어요.</p>'}</section>
        </div>
      </div>`;
  }

  // ── 일정 상세 모달 열기 ──
  async function openScheduleDetailModal(schId) {
    const schedules = await window.hqStore.getSchedules();
    const sch = schedules.find(s => s.id === schId);
    if (!sch) return;

    state.activeScheduleId = schId;
    const artists = await window.hqStore.getArtists();
    const art = artists.find(a => a.id === sch.artistId);

      const isAll = sch.artistId === 'ALL' || (sch.artistName && (sch.artistName.includes('전원') || sch.artistName.includes('전체')));
      const displayArtName = isAll ? '전체 아티스트 (전원)' : (sch.artistName || '아티스트');
      const badgeColor = isAll ? '#3B45C4' : (art ? art.color : '#4C57D6');
      const conflictResult = typeof window.hqStore?.checkConflict === 'function' 
        ? window.hqStore.checkConflict(sch) 
        : { hasConflict: false, conflicts: [] };

      let html = `
      ${conflictResult.hasConflict ? `
        <div style="background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.4); border-radius:8px; padding:12px; margin-bottom:16px;">
          <div style="font-size:13px; font-weight:800; color:#f87171; display:flex; align-items:center; gap:6px; margin-bottom:4px;">
            <span>⚠️ 배차/일정 중복 충돌 감지</span>
          </div>
          <div style="font-size:12px; color:#fca5a5; line-height:1.4;">
            ${conflictResult.conflicts.map(c => `
              <div>• <strong>[${esc(c.type === 'vehicle' ? '차량: ' + c.vehicleName : '매니저: ' + c.managerName)}]</strong> 동일 시간대(${esc(c.conflictTime)}) [${esc(c.conflictArtist)}] '${esc(c.conflictScheduleTitle)}'에 중복 배정됨</div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div style="display:flex; justify-content:space-between; align-items:flex-start; border-bottom:1px solid #e2e8f0; padding-bottom:14px; margin-bottom:16px;">
        <div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span style="background:${esc(badgeColor)}; color:#fff; font-size:12px; padding:3px 10px; border-radius:6px; font-weight:700; display:inline-block;">
              ${esc(displayArtName)}
            </span>
            ${(sch.targetMembers && sch.targetMembers !== 'ALL' && Array.isArray(sch.targetMembers)) ? `
              <span style="background:#fdf2f8; color:#db2777; border:1px solid #fbcfe8; font-size:12.5px; padding:2px 8px; border-radius:6px; font-weight:800; display:inline-flex; align-items:center; gap:3px;">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                참여 멤버: ${sch.targetMembers.join(', ')}
              </span>
            ` : `
              <span style="background:#f1f5f9; color:#475569; border:1px solid #e2e8f0; font-size:12px; padding:2px 7px; border-radius:6px; font-weight:700;">
                완전체(전원)
              </span>
            `}
          </div>
          <h2 style="font-size:20px; color:#14161A; font-weight:800; margin:8px 0 4px 0;">${esc(sch.title || '일정명 없음')}</h2>
          <div style="font-size:13px; color:#5B616E; font-weight:600;">📅 ${esc(sch.date)} (${esc(sch.startTime)} ~ ${esc(sch.endTime)})</div>
        </div>
        ${getStatusBadge(sch.status)}
      </div>

      <div class="sd-grid" style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:16px; font-size:13px;">
        <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; display:flex; flex-direction:column; gap:4px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
          <div style="display:flex; align-items:center; gap:8px;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <span style="color:#475569; font-weight:600;">메인 장소:</span> <strong style="color:#14161A;">${esc(sch.location || '미정')}</strong>
          </div>
          ${sch.locationAddress ? `
            <div style="font-size:12px; color:#5B616E; padding-left:23px; word-break:break-all;">
              📍 ${esc(sch.locationAddress)}
            </div>
          ` : ''}
          ${sch.location ? `<div data-venue="${esc(sch.locationAddress || sch.location)}" style="padding-left:23px;"></div>` : ''}
        </div>
        <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; display:flex; align-items:center; gap:8px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          <span style="color:#475569; font-weight:600;">담당 매니저:</span> <strong style="color:#14161A;">${esc(sch.managerName || '미배정')}</strong>
        </div>
        <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; display:flex; align-items:center; gap:8px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l2-6h10l2 6"></path><rect x="3" y="11" width="18" height="8" rx="2"></rect><circle cx="7.5" cy="15.5" r="1.5"></circle><circle cx="16.5" cy="15.5" r="1.5"></circle></svg>
          <span style="color:#475569; font-weight:600;">배차 차량:</span> <strong style="color:#14161A;">${esc(sch.vehicleName || '미배정')}</strong>
        </div>
        <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; display:flex; align-items:center; gap:8px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 4 6 6-9 9H5v-6l9-9z"></path><path d="M18 8l-2-2"></path></svg>
          <span style="color:#475569; font-weight:600;">헤메 샵:</span> <strong style="color:#14161A;">${esc(sch.shopLocation || (sch.shop?.name) || '미경유')}</strong>
        </div>
        ${sch.departure?.place || sch.departurePlace ? `
          <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; display:flex; align-items:center; gap:8px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
            <span style="color:#475569; font-weight:600;">출발 장소:</span> <strong style="color:#14161A;">${esc(sch.departure?.place || sch.departurePlace)}</strong>
          </div>
        ` : ''}
        ${sch.outfit ? `
          <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; display:flex; align-items:center; gap:8px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#db2777" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path></svg>
            <span style="color:#475569; font-weight:600;">의상 컨셉:</span> <strong style="color:#14161A;">${esc(sch.outfit)}</strong>
          </div>
        ` : ''}
        ${(sch.contactName || sch.contactPhone) ? `
          <div style="background:#e2e8f0; padding:10px 12px; border-radius:8px; border:1px solid #cbd5e1; grid-column: span 2; display:flex; align-items:center; gap:8px; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            <span style="color:#475569; font-weight:600;">현장 연락처:</span> <strong style="color:#14161A;">${esc(sch.contactName || '')} ${sch.contactPhone ? `(${sch.contactPhone})` : ''}</strong>
          </div>
        ` : ''}
        ${sch.isSecret ? `
          <div style="background:#fff1f2; border:1px solid #fecdd3; padding:8px 10px; border-radius:6px; grid-column: span 2; display:flex; align-items:center; gap:6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <span style="color:#e11d48; font-weight:700;">대외비 (비공개 일정)</span>
          </div>
        ` : ''}
      </div>

      ${sch.notes ? `
        <div style="background:#e2e8f0; padding:12px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:16px;">
          <div style="font-size:12px; color:#475569; margin-bottom:4px; display:flex; align-items:center; gap:6px; font-weight:700;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            현장 특이사항 / 메모
          </div>
          <div style="font-size:13px; color:#14161A; line-height:1.5;">${esc(sch.notes)}</div>
        </div>
      ` : ''}

      <div style="margin-top:16px;">
        <h4 style="font-size:14px; color:#14161A; margin-bottom:10px; display:flex; align-items:center; gap:6px; font-weight:800;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
          자동 동선 시간표
        </h4>
        <div style="display:flex; flex-direction:column; gap:8px; max-height:220px; overflow-y:auto;">
          ${(sch.timeline || []).map(item => {
            let rawLabel = (item.label || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '').trim();
            let tag = '';
            let restText = rawLabel;
            let badgeBg = '#f1f5f9';
            let badgeColor = '#475569';
            let iconSvg = '';

            const lower = rawLabel.toLowerCase();
            let badgeBorder = '#e2e8f0';
            // 앞의 [꼬리표]를 먼저 봄: '[기상·준비] 출발 준비'가 '현장 이동'으로, '[현장 철수] … 복귀 이동'이 '현장 이동'으로 잘못 붙던 것 (12-16)
            const head = (/^\[([^\]]+)\]/.exec(rawLabel) || [])[1] || '';
            if (head === '기상·준비') {
              tag = '기상·준비';
              badgeBg = '#fffbeb';
              badgeColor = '#b45309';
              badgeBorder = '#fde68a';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
              restText = restText.replace(/^\[기상·준비\]\s*/, '');
            } else if (lower.includes('헤어') || lower.includes('메이크업') || lower.includes('도착 및 스타일링') || lower.includes('헤메')) {
              tag = '헤어·메이크업';
              badgeBg = '#fdf2f8';
              badgeColor = '#db2777';
              badgeBorder = '#fbcfe8';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14 4 6 6-9 9H5v-6l9-9z"/><path d="M18 8l-2-2"/></svg>';
              restText = restText.replace(/^\[?헤어[\/·]메이크업\]?\s*/, '');
            } else if (lower.includes('픽업') || lower.includes('픽업 및 출발')) {
              tag = '픽업 출발';
              badgeBg = '#eff6ff';
              badgeColor = '#2563eb';
              badgeBorder = '#bfdbfe';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l2-6h10l2 6"/><rect x="3" y="11" width="18" height="8" rx="2"/><circle cx="7.5" cy="15.5" r="1.5"/><circle cx="16.5" cy="15.5" r="1.5"/></svg>';
              restText = restText.replace(/^\[?픽업 출발\]?\s*/, '');
            } else if (head !== '현장 철수' && (lower.includes('이동') || lower.includes('출발'))) {
              tag = '현장 이동';
              badgeBg = '#ecfeff';
              badgeColor = '#0891b2';
              badgeBorder = '#a5f3fc';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l2-6h10l2 6"/><rect x="3" y="11" width="18" height="8" rx="2"/><circle cx="7.5" cy="15.5" r="1.5"/><circle cx="16.5" cy="15.5" r="1.5"/></svg>';
              restText = restText.replace(/^\[?현장 이동\]?\s*/, '');
            } else if (lower.includes('철수') || lower.includes('복귀') || lower.includes('종료')) {
              tag = '현장 철수';
              badgeBg = '#ecfdf5';
              badgeColor = '#059669';
              badgeBorder = '#a7f3d0';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>';
              restText = restText.replace(/^\[?현장 철수\]?\s*/, '');
            } else if (lower.includes('메인') || lower.includes('방송') || lower.includes('촬영') || lower.includes('공연')) {
              tag = '메인 일정';
              badgeBg = '#EEF0FD';
              badgeColor = '#3B45C4';
              badgeBorder = '#D5D9F7';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9"/></svg>';
              restText = restText.replace(/^\[?메인 일정\]?\s*/, '');
            } else {
              tag = '일정';
              badgeBg = '#f1f5f9';
              badgeColor = '#475569';
              badgeBorder = '#e2e8f0';
              iconSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/></svg>';
            }

            return `
              <div style="display:flex; gap:10px; align-items:center; background:#e2e8f0; padding:9px 12px; border-radius:8px; font-size:13px; border:1px solid #cbd5e1; box-shadow:0 1px 2px rgba(0,0,0,0.03);">
                <span style="color:#2563eb; font-weight:800; font-family:monospace; min-width:44px;">${esc(item.time)}</span>
                <span style="display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:6px; font-size:12px; font-weight:800; background:${esc(badgeBg)}; color:${esc(badgeColor)}; border:1px solid ${esc(badgeBorder)}; flex-shrink:0;">
                  ${iconSvg}
                  <span>${esc(tag)}</span>
                </span>
                <span style="color:${item.done ? '#94a3b8' : '#14161A'}; text-decoration:${item.done ? 'line-through' : 'none'}; font-weight:600; flex:1;">${esc(restText)}</span>
                ${item.done ? `
                  <span style="margin-left:auto; font-size:12px; color:#059669; font-weight:700; display:inline-flex; align-items:center; gap:3px; background:#ecfdf5; padding:2px 6px; border-radius:4px; border:1px solid #a7f3d0;">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    완료 ${item.doneAt ? `<span style="font-size:12px; opacity:0.8;">(${esc(item.doneAt)})</span>` : ''}
                  </span>
                ` : (item.moving ? `
                  <span style="margin-left:auto; font-size:12px; color:#d97706; font-weight:700; display:inline-flex; align-items:center; gap:4px; background:#fffbeb; padding:2px 6px; border-radius:4px; border:1px solid #fde68a;">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11l2-6h10l2 6"/><rect x="3" y="11" width="18" height="8" rx="2"/></svg>
                    이동중
                  </span>
                ` : '')}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${(() => {
        const st = window.hqStore?.ackState?.(sch);
        if (!st) { const seen = changeSeenAt(sch); return seen ? `<div class="ack-seen-tag" style="margin-top:10px; display:inline-block; padding:3px 9px; border-radius:999px; background:#ecfdf5; border:1px solid #a7f3d0; color:#047857; font-size:12px; font-weight:700;">매니저 확인 ${esc(seen)}</div>` : ''; }
        const req = st.request, res = st.response;
        const at = (l) => (l.date && l.date !== fmtDate(new Date()) ? l.date.slice(5).replace('-', '/') + ' ' : '') + (l.time || '');
        return st.pending
          ? `<div style="margin-top:14px; display:flex; align-items:center; gap:10px; padding:11px 14px; border-radius:10px; background:#fff7ed; border:1px solid #fed7aa; color:#9a3412; font-size:13.5px; font-weight:700;">
               <span style="font-size:16px;">⏳</span><span style="flex:1;">담당 매니저(${esc(sch.managerName || '')})가 아직 확인하지 않았어요 <span style="font-weight:500; color:#c2410c;">· ${esc(at(req))} 변경</span></span>
             </div>`
          : `<div style="margin-top:14px; display:flex; align-items:center; gap:10px; padding:11px 14px; border-radius:10px; background:#ecfdf5; border:1px solid #a7f3d0; color:#047857; font-size:13.5px; font-weight:700;">
               <span style="font-size:16px;">✅</span><span style="flex:1;">${esc(res.managerName || sch.managerName || '담당 매니저')} 확인 완료 <span style="font-weight:500; color:#059669;">· ${esc(at(res))}</span></span>
             </div>`;
      })()}

      ${sch.statusLogs && sch.statusLogs.length > 0 ? `
        <div style="margin-top:16px; border-top:1px solid #cbd5e1; padding-top:14px;">
          <h4 style="font-size:14px; color:#14161A; margin-bottom:8px; display:flex; align-items:center; gap:6px; font-weight:800;">
            <span>⏱️ 변경·진행 이력 (본사 수정 + 현장 기록)</span>
            <span style="font-size:12px; color:#5B616E; font-weight:normal;">(총 ${esc(sch.statusLogs.length)}회 기록)</span>
          </h4>
          <div style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;">
            ${sch.statusLogs.map(log => `
              <div style="display:flex; justify-content:space-between; align-items:center; background:#e2e8f0; padding:6px 10px; border-radius:6px; font-size:12px; border:1px solid #cbd5e1; border-left:3px solid ${log.ackOf ? '#10b981' : '#4C57D6'};">
                <div style="color:#14161A; font-weight:600;">
                  ${esc(log.label)}
                </div>
                <div style="font-size:12px; color:#5B616E; font-family:monospace;">
                  ${esc(log.date && log.date !== fmtDate(new Date()) ? log.date.slice(5).replace('-', '/') + ' ' : '')}${esc(log.time)} (${esc(log.managerName || '현장매니저')})
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    if (el.detailBodyContent) el.detailBodyContent.innerHTML = html;
    if (el.modalScheduleDetail) el.modalScheduleDetail.classList.add('active');
  }

  // 🌟 전역 바인딩 (팝오버 및 외부 클릭 연동)
  window.openScheduleDetailModal = openScheduleDetailModal;
  if (window.Admin) {
    window.Admin.openScheduleDetailModal = openScheduleDetailModal;
    window.Admin.renderCurrentView = async () => { await renderSidebar(); await renderKPI(); await renderCurrentView(); };   // 12/26: 거점 주소를 고친 뒤 일정 화면 다시 그리기
    window.Admin.openScheduleFormModal = (...a) => openScheduleFormModal(...a);   // 11/25: 앞 일정 취소 뒤 '출발지 직접 정하기'
  }

  // ── 일정 등록/수정 모달 열기 ──
  function openScheduleFormModal(dateStr = null, editSch = null) {
    el.formSchedule.reset();
    if (window.Admin && window.Admin.updatePlaceDatalists) {
      window.Admin.updatePlaceDatalists();
    }
    
    // 샵 토글 및 샵 검색 자동완성 이벤트
    if (el.formShopNeeded && el.shopFields) {
      el.formShopNeeded.onchange = () => {
        el.shopFields.style.display = el.formShopNeeded.checked ? 'flex' : 'none';
      };
    }

    if (el.formShopName && el.formShopAddress) {
      const shopDropdown = document.getElementById('shop-search-results');
      
      const renderPresetShops = (query = '') => {
        if (!shopDropdown) return;
        const places = window.Admin ? window.Admin.getPlaces() : [];
        const shops = places.filter(p => p.type === 'shop');
        const filtered = query ? shops.filter(s => s.name.includes(query) || (s.address && s.address.includes(query))) : shops;

        if (filtered.length === 0) {
          shopDropdown.innerHTML = '<div style="padding:10px; text-align:center; color:#5B616E; font-size:12px;">등록된 추천 샵이 없어요. [샵 검색] 버튼으로 검색해보세요.</div>';
        } else {
          shopDropdown.innerHTML = `
            <div style="padding:4px 8px; font-size:12px; color:#94a3b8; font-weight:700; border-bottom:1px solid #f1f5f9; display:flex; justify-content:space-between;">
              <span>⭐ 등록된 헤메샵 목록</span>
              <span>[샵 검색]으로 추가 검색 가능</span>
            </div>
          ` + filtered.map(s => `
            <div class="shop-item-choice" style="padding:8px 10px; border-radius:6px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px solid #f1f5f9; transition:background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
              <div style="flex:1; min-width:0;">
                <div style="font-weight:700; color:#14161A; font-size:13px; display:flex; align-items:center; gap:6px;">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m14 4 6 6-9 9H5v-6l9-9z"/><path d="M18 8l-2-2"/></svg>
                  <span>${esc(s.name)}</span>
                </div>
                <div style="font-size:12px; color:#5B616E; margin-top:2px;">${esc(s.address || '')}</div>
              </div>
              <button type="button" style="padding:4px 8px; font-size:12px; background:#fdf2f8; color:#db2777; border:1px solid #fbcfe8; border-radius:4px; font-weight:700; cursor:pointer; flex-shrink:0;">선택</button>
            </div>
          `).join('');

          shopDropdown.querySelectorAll('.shop-item-choice').forEach((row, idx) => {
            row.addEventListener('click', () => {
              const selected = filtered[idx];
              if (selected) {
                el.formShopName.value = selected.name;
                el.formShopAddress.value = selected.address || '';
              }
              shopDropdown.style.display = 'none';
            });
          });
        }
        shopDropdown.style.display = 'block';
      };

      const doShopSearch = async () => {
        const query = el.formShopName.value.trim();
        if (!query) {
          renderPresetShops();
          return;
        }

        if (!shopDropdown) return;
        shopDropdown.style.display = 'block';
        shopDropdown.innerHTML = `
          <div style="padding:12px; text-align:center; color:#5B616E; font-size:12px; display:flex; align-items:center; justify-content:center; gap:6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite;"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            <span>카카오 & 티맵 샵 검색 중...</span>
          </div>
        `;

        let results = [];
        try {
          if (typeof KakaoAPI !== 'undefined' && KakaoAPI.searchPlace) {
            const kakaoRes = await KakaoAPI.searchPlace(query);
            if (kakaoRes && kakaoRes.length > 0) {
              results = kakaoRes.map(item => ({
                id: item.id || item.place_name,
                name: item.place_name,
                address: item.road_address_name || item.address_name || item.address || '',
                provider: '카카오'
              }));
            }
          }

          if (results.length === 0 && typeof TmapAPI !== 'undefined' && TmapAPI.searchPlace) {
            const tmapRes = await TmapAPI.searchPlace(query);
            if (tmapRes && tmapRes.length > 0) {
              results = tmapRes.map(item => ({
                id: item.id || item.place_name,
                name: item.place_name,
                address: item.address_name || '',
                provider: '티맵'
              }));
            }
          }
        } catch (err) {
          console.error('샵 검색 중 오류:', err);
        }

        if (results.length === 0) {
          shopDropdown.innerHTML = `
            <div style="padding:14px; text-align:center; color:#5B616E; font-size:12px;">
              <div style="color:#ef4444; font-weight:600; margin-bottom:4px;">'${esc(query)}' 검색 결과가 없어요.</div>
              <div>직접 주소를 입력하거나 다른 키워드로 검색해 주세요.</div>
            </div>
          `;
          return;
        }

        shopDropdown.innerHTML = `
          <div style="padding:4px 8px; font-size:12px; color:#94a3b8; font-weight:700; border-bottom:1px solid #f1f5f9;">
            <span>🔍 카카오·티맵 검색 결과 (${esc(results.length)}건)</span>
          </div>
        ` + results.map(item => `
          <div class="shop-search-item" style="padding:8px 10px; border-radius:6px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px solid #f1f5f9; transition:background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
            <div style="flex:1; min-width:0;">
              <div style="font-weight:700; color:#14161A; font-size:13px; display:flex; align-items:center; gap:6px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m14 4 6 6-9 9H5v-6l9-9z"/><path d="M18 8l-2-2"/></svg>
                <span>${esc(item.name)}</span>
                <span style="font-size:12px; background:#fdf2f8; color:#db2777; border:1px solid #fbcfe8; padding:1px 5px; border-radius:4px; font-weight:700;">${esc(item.provider)}</span>
              </div>
              <div style="font-size:12px; color:#5B616E; margin-top:2px;">${esc(item.address || '주소 정보 없음')}</div>
            </div>
            <button type="button" style="padding:4px 8px; font-size:12px; background:#fdf2f8; color:#db2777; border:1px solid #fbcfe8; border-radius:4px; font-weight:700; cursor:pointer; flex-shrink:0;">선택</button>
          </div>
        `).join('');

        shopDropdown.querySelectorAll('.shop-search-item').forEach((row, idx) => {
          row.addEventListener('click', () => {
            const selected = results[idx];
            if (selected) {
              el.formShopName.value = selected.name;
              if (el.formShopAddress) el.formShopAddress.value = selected.address;
            }
            shopDropdown.style.display = 'none';
          });
        });
      };

      el.formShopName.addEventListener('focus', () => {
        if (!el.formShopName.value.trim()) {
          renderPresetShops();
        }
      });

      el.formShopName.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doShopSearch();
        }
      });

      const btnSearchShop = document.getElementById('btn-search-shop') || el.btnSearchShop;
      if (btnSearchShop) {
        btnSearchShop.addEventListener('click', doShopSearch);
      }

      document.addEventListener('click', (e) => {
        const btnShop = document.getElementById('btn-search-shop');
        if (shopDropdown && !el.formShopName.contains(e.target) && (!btnShop || !btnShop.contains(e.target)) && !shopDropdown.contains(e.target)) {
          shopDropdown.style.display = 'none';
        }
      });
    }

    // 출발지(숙소/거점) 선택 시 상세 주소 스마트 자동완성 이벤트
    if (el.formDeparturePlace && el.formDepartureAddress) {
      const departureDropdown = document.getElementById('departure-search-results');

      const renderDepartureDropdown = (query = '') => {
        if (!departureDropdown) return;
        const places = window.Admin ? window.Admin.getPlaces() : [];
        const filtered = query ? places.filter(p => p.name.includes(query) || (p.address && p.address.includes(query))) : places;

        if (filtered.length === 0) {
          departureDropdown.innerHTML = '<div style="padding:10px; text-align:center; color:#5B616E; font-size:12px;">등록된 거점이 없어요. 직접 입력해 주세요.</div>';
        } else {
          departureDropdown.innerHTML = filtered.map(p => {
            let iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
            if (p.type === 'dorm') {
              iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0891b2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
            } else if (p.type === 'office') {
              iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B45C4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="22" x2="9" y2="22.01"/><line x1="15" y1="22" x2="15" y2="22.01"/><line x1="8" y1="6" x2="8" y2="6.01"/><line x1="16" y1="6" x2="16" y2="6.01"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="8" y1="18" x2="8" y2="18.01"/><line x1="16" y1="18" x2="16" y2="18.01"/></svg>';
            } else if (p.type === 'shop') {
              iconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="m14 4 6 6-9 9H5v-6l9-9z"/><path d="M18 8l-2-2"/></svg>';
            }

            return `
              <div class="dept-item-choice" style="padding:8px 10px; border-radius:6px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px solid #f1f5f9; transition:background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
                <div style="flex:1; min-width:0;">
                  <div style="font-weight:700; color:#14161A; font-size:13px; display:flex; align-items:center; gap:6px;">
                    ${iconSvg}
                    <span>${esc(p.name)}</span>
                  </div>
                  <div style="font-size:12px; color:#5B616E; margin-top:2px;">${esc(p.address || '')}</div>
                </div>
                <button type="button" style="padding:4px 8px; font-size:12px; background:#ecfeff; color:#0891b2; border:1px solid #a5f3fc; border-radius:4px; font-weight:700; cursor:pointer; flex-shrink:0;">선택</button>
              </div>
            `;
          }).join('');

          departureDropdown.querySelectorAll('.dept-item-choice').forEach((row, idx) => {
            row.addEventListener('click', () => {
              const selected = filtered[idx];
              if (selected) {
                el.formDeparturePlace.value = selected.name;
                el.formDepartureAddress.value = selected.address || '';
              }
              departureDropdown.style.display = 'none';
            });
          });
        }
        departureDropdown.style.display = 'block';
      };

      el.formDeparturePlace.addEventListener('focus', () => renderDepartureDropdown(el.formDeparturePlace.value.trim()));
      el.formDeparturePlace.addEventListener('input', () => renderDepartureDropdown(el.formDeparturePlace.value.trim()));

      const handleDepartureSelect = () => {
        const val = el.formDeparturePlace.value.trim();
        if (!val) return;
        const places = window.Admin ? window.Admin.getPlaces() : [];
        const matched = places.find(p => p.name.toLowerCase() === val.toLowerCase()) ||
                        places.find(p => (p.type === 'dorm' || p.type === 'office') && (p.name.includes(val) || val.includes(p.name))) ||
                        places.find(p => p.name.includes(val) || val.includes(p.name));
        if (matched && matched.address) {
          el.formDepartureAddress.value = matched.address;
        }
      };
      el.formDeparturePlace.onchange = handleDepartureSelect;

      document.addEventListener('click', (e) => {
        if (departureDropdown && !el.formDeparturePlace.contains(e.target) && !departureDropdown.contains(e.target)) {
          departureDropdown.style.display = 'none';
        }
      });
    }

    if (editSch) {
      el.scheduleFormTitle.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> 일정 정보 수정`;
      el.formSchId.value = editSch.id;
      el.formTitle.value = editSch.title || '';
      if (el.formArtist) {
        el.formArtist.value = editSch.artistId || (editSch.artistName && (editSch.artistName.includes('전원') || editSch.artistName.includes('전체')) ? 'ALL' : '');
      }
      const normCat = (c) => {
        if (!c) return 'music_show';
        const str = String(c).toLowerCase().trim();
        if (str === 'music_show' || str === '음악방송' || str.includes('음악')) return 'music_show';
        if (str === 'broadcast' || str === '예능' || str === '라디오' || str === '방송') return 'broadcast';
        if (str === 'shooting' || str === '화보' || str === '광고' || str === '촬영') return 'shooting';
        if (str === 'event' || str === '행사' || str === '공연' || str === '콘서트') return 'event';
        if (str === 'fansign' || str === '팬사인회' || str === '팬미팅' || str === '팬싸') return 'fansign';
        if (str === 'recording' || str === '녹음' || str === '레슨' || str === '연습') return 'recording';
        if (str === 'overseas' || str === '해외' || str === '투어' || str === '출국') return 'overseas';
        return 'meeting';
      };
      el.formCategory.value = normCat(editSch.category);
      el.formDate.value = editSch.date || '';
      
      // 일정 일자 및 시간 분리 설정
      const curDate = editSch.date || fmtDate(state.currentDate);
      el.formDate.value = curDate;

      let startHm = '10:00';
      if (editSch.startTime) {
        startHm = editSch.startTime.includes('T') ? editSch.startTime.split('T')[1].slice(0, 5) : editSch.startTime.slice(0, 5);
      }
      let endHm = '18:00';
      if (editSch.endTime) {
        endHm = editSch.endTime.includes('T') ? editSch.endTime.split('T')[1].slice(0, 5) : editSch.endTime.slice(0, 5);
      }
      el.formStartTime.value = startHm;
      el.formEndTime.value = endHm;

      // 휠 롤러 피커 디스플레이 텍스트 갱신
      updateDisplayDateTimeTexts();
      
      // 메인 행사장 소요 시간 계산
      if (el.formEventDuration) {
        if (editSch.durationMin) {
          el.formEventDuration.value = editSch.durationMin;
        } else {
          const s = new Date(`${curDate}T${startHm}`);
          const e = new Date(`${curDate}T${endHm}`);
          const diffMin = Math.round((e - s) / (1000 * 60));
          el.formEventDuration.value = (!isNaN(diffMin) && diffMin > 0) ? diffMin : 480;
        }
      }

      el.formLocation.value = editSch.location || '';
      if (el.formLocationAddress) {
        el.formLocationAddress.value = editSch.locationAddress || editSch.address || '';
      }
      if (el.formLocationLat) el.formLocationLat.value = editSch.lat || editSch.locationLat || '';
      if (el.formLocationLng) el.formLocationLng.value = editSch.lng || editSch.locationLng || '';
      if (el.locationSearchResults) el.locationSearchResults.style.display = 'none';

      el.formManager.value = editSch.managerId || '';
      el.formVehicle.value = editSch.vehicleId || '';
      el.formDeparturePlace.value = editSch.departure?.place || editSch.departurePlace || '';
      if (el.formDepartureAddress) {
        el.formDepartureAddress.value = editSch.departure?.address || editSch.departureAddress || '';
      }
      
      // 샵 정보
      const hasShop = !!(editSch.shop?.needed || editSch.shopLocation || editSch.shopName);
      if (el.formShopNeeded) el.formShopNeeded.checked = hasShop;
      if (el.shopFields) el.shopFields.style.display = hasShop ? 'flex' : 'none';
      if (el.formShopName) el.formShopName.value = editSch.shop?.name || editSch.shopName || '';
      if (el.formShopDuration) el.formShopDuration.value = editSch.shop?.durationMin || 90;
      if (el.formShopAddress) el.formShopAddress.value = editSch.shop?.address || editSch.shopAddress || editSch.shopLocation || '';

      // 의상 / 연락처 / 메모
      if (el.formOutfit) el.formOutfit.value = editSch.outfit || '';
      if (el.formContactName) el.formContactName.value = editSch.contactName || editSch.contact?.name || '';
      if (el.formContactPhone) el.formContactPhone.value = editSch.contactPhone || editSch.contact?.phone || '';
      if (el.formNotes) el.formNotes.value = editSch.notes || '';

      // 선택 항목이 채워져 있으면 접힌 칸을 펼쳐서 보여 준다
      try {
        const shopMore = document.getElementById('sch-more-shop'), extraMore = document.getElementById('sch-more-extra');
        if (shopMore) shopMore.open = !!hasShop;
        if (extraMore) extraMore.open = !!(editSch.outfit || editSch.contactName || editSch.contact?.name || editSch.contactPhone || editSch.contact?.phone || editSch.notes);
      } catch (e) { }

      // 상태 / 보안
      if (el.formStatus) el.formStatus.value = editSch.status || '확정';
      if (el.formIsSecret) el.formIsSecret.checked = editSch.isSecret || false;

      // 👥 소속 멤버 참여 선택기 렌더링 (수정 모드)
      if (window.Admin && window.Admin.renderScheduleMemberSelector) {
        window.Admin.renderScheduleMemberSelector(editSch.artistId, editSch.targetMembers || 'ALL');
      }
    } else {
      el.scheduleFormTitle.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4C57D6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> 신규 일정 등록`;
      el.formSchId.value = '';
      try { document.getElementById('sch-more-shop').open = false; document.getElementById('sch-more-extra').open = false; } catch (e) { }
      const baseDate = dateStr || fmtDate(state.currentDate);
      el.formDate.value = baseDate;
      if (el.formManager) el.formManager.value = el.formManager.options.length === 2 ? el.formManager.options[1].value : '';   // 한 명뿐이면 그 사람
      el.formStartTime.value = '10:00';
      el.formEndTime.value = '18:00';

      updateDisplayDateTimeTexts();
      
      if (el.formEventDuration) {
        el.formEventDuration.value = 480;
      }

      if (el.formShopNeeded) el.formShopNeeded.checked = false;
      if (el.shopFields) el.shopFields.style.display = 'none';
      if (el.formShopDuration) el.formShopDuration.value = Number(localStorage.getItem('bp_buffer_shop') || 90);
      
      if (el.formLocationAddress) el.formLocationAddress.value = '';
      if (el.formLocationLat) el.formLocationLat.value = '';
      if (el.formLocationLng) el.formLocationLng.value = '';
      if (el.locationSearchResults) el.locationSearchResults.style.display = 'none';

      if (el.formStatus) el.formStatus.value = '확정';
      if (el.formIsSecret) el.formIsSecret.checked = false;

      // 👥 소속 멤버 참여 선택기 렌더링 (신규 등록 모드 - 기본 전체)
      if (window.Admin && window.Admin.renderScheduleMemberSelector && el.formArtist) {
        window.Admin.renderScheduleMemberSelector(el.formArtist.value, 'ALL');
      }
    }

    // 같은 날 앞 일정에서 이어서 출발 (11/24)
    try {
      window.HQChain.editId = (editSch && editSch.id) || '';
      const dp = document.getElementById('form-departure-place'); if (dp) dp.dataset.auto = '';
      window.HQChain.bind();
      window.HQChain.fill(!!(editSch && editSch.departure && editSch.departure.chained));
    } catch (e) { }

    // 아티스트 선택 변경 시 멤버 목록 즉시 갱신
    if (el.formArtist) {
      el.formArtist.onchange = () => {
        if (window.Admin && window.Admin.renderScheduleMemberSelector) {
          window.Admin.renderScheduleMemberSelector(el.formArtist.value, 'ALL');
        }
      };
    }

    // 해외 투어 칩 (✈️ 비행기 탑승 / 🎤 현지 일정) — 고친 일정이면 저장된 값, 새 일정이면 비움
    try {
      const fl = document.getElementById('form-flight');
      if (fl) fl.value = editSch && typeof editSch.flight === 'boolean' ? String(editSch.flight) : '';
      window.Admin.pickFlight(null);
      if (el.formCategory) el.formCategory.onchange = () => window.Admin.pickFlight(null);
    } catch (e) { }

    el.modalScheduleForm.classList.add('active');
  }

  // ── 이벤트 리스너 설정 ──
  function setupEventListeners() {
    // 메시지 발송 폼 제출
    const formSendMsg = document.getElementById('form-send-message');
    if (formSendMsg) {
      formSendMsg.addEventListener('submit', async (e) => {
        e.preventDefault();
        const targetId   = document.getElementById('msg-target-manager').value;
        const targetName = document.getElementById('msg-target-manager').options[document.getElementById('msg-target-manager').selectedIndex].text;
        const title      = (document.getElementById('msg-title')?.value || '').trim();
        const content    = document.getElementById('msg-content').value.trim();
        const isUrgent   = document.getElementById('msg-is-urgent').checked;

        if (!content) {
          alert('공지 내용을 입력해 주세요.');
          return;
        }

        // AdminData.addBroadcast()로 localStorage 저장 + BroadcastChannel 전송
        if (window.hqStore && typeof window.hqStore.addBroadcast === 'function') {
          try {
            const r = window.hqStore.addBroadcast({ title, content, isUrgent, targetId });
            if (r && typeof r.then === 'function') {
              await r;
              Admin.closeSendMsgModal();
              if (window.Chat) window.Chat.open(targetId && targetId !== 'ALL' ? { managerId: targetId } : { kind: 'all' });
              return;
            }
          } catch (err) { alert('발송하지 못했어요. ' + (err.message || '')); return; }
        } else {
          // fallback: 직접 저장
          const notiData = {
            id: 'noti_' + Date.now(),
            title: title || (isUrgent ? '🚨 긴급 공지' : '📢 본사 공지'),
            content, isUrgent, targetId,
            createdAt: new Date().toISOString()
          };
          const key = 'HQ_NOTIFICATIONS_V2';
          let notis = JSON.parse(localStorage.getItem(key) || '[]');
          notis.push(notiData);
          localStorage.setItem(key, JSON.stringify(notis));
          if (window.hqStore?.broadcast) {
            window.hqStore.broadcast.postMessage({ type: 'NEW_HQ_MESSAGE', payload: notiData });
          }
        }

        alert(`✅ [${targetName}]에게 ${isUrgent ? '긴급 공지' : '공지'}가 발송됐어요.`);
        Admin.closeSendMsgModal();
      });
    }

    // 뷰 전환 탭
    el.viewTabs.forEach(btn => {
      btn.addEventListener('click', (e) => {
        el.viewTabs.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        state.currentView = e.target.dataset.view;
        renderCurrentView();
      });
    });

    // 날짜 이전/다음/오늘
    el.btnPrev.addEventListener('click', () => {
      if (state.currentView === 'month') {
        state.currentDate.setMonth(state.currentDate.getMonth() - 1);
      } else if (state.currentView === 'week') {
        state.currentDate.setDate(state.currentDate.getDate() - 7);
      } else {
        state.currentDate.setDate(state.currentDate.getDate() - 1);
      }
      renderCurrentView();
    });

    el.btnNext.addEventListener('click', () => {
      if (state.currentView === 'month') {
        state.currentDate.setMonth(state.currentDate.getMonth() + 1);
      } else if (state.currentView === 'week') {
        state.currentDate.setDate(state.currentDate.getDate() + 7);
      } else {
        state.currentDate.setDate(state.currentDate.getDate() + 1);
      }
      renderCurrentView();
    });

    el.btnToday.addEventListener('click', () => {
      state.currentDate = new Date();
      renderCurrentView();
    });

    // 휴대폰 ↔ PC 폭이 바뀌면 하루 막대를 다시 그림 (세로 카드 ↔ 가로 막대)
    try { const mq = window.matchMedia('(max-width: 640px)'); const re = () => { if (state.currentView === 'gantt') renderCurrentView(); }; mq.addEventListener ? mq.addEventListener('change', re) : mq.addListener(re); } catch (e) { }

    // 날짜 옆 '캘린더' 버튼: 어느 탭(지도·분석 등)에 있어도 바로 월간 캘린더로 (11-28)
    const calJump = document.getElementById('btn-open-month');
    if (calJump) calJump.addEventListener('click', () => { const t = document.getElementById('btn-view-month'); if (t) t.click(); });

    // 사이드바 아티스트 필터 클릭 위임
    el.artistFilterList.addEventListener('click', (e) => {
      const chip = e.target.closest('.artist-chip');
      if (chip && chip.dataset.artistId) {
        state.selectedArtistFilter = chip.dataset.artistId;
        renderSidebar();
        renderCurrentView();
      }
    });

    // 사이드바 매니저 필터 클릭 위임
    if (el.managerStatusList) {
      el.managerStatusList.addEventListener('click', (e) => {
        const chip = e.target.closest('.artist-chip');
        if (chip && chip.dataset.managerId) {
          state.selectedManagerFilter = chip.dataset.managerId;
          renderSidebar();
          renderCurrentView();
        }
      });
    }

    // ── 🌟 마우스 호버 시 상세 일정 팝오버 카드 표시 (인터랙티브 클릭 지원) ──
    const popover = document.getElementById('hover-schedule-popover');
    let hoverDate = null;
    let hideTimer = null;

    function cancelHide() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    }

    function scheduleHide(delay = 250) {
      cancelHide();
      hideTimer = setTimeout(() => {
        if (popover) {
          popover.style.opacity = '0';
          setTimeout(() => {
            if (hideTimer === null || popover.style.opacity === '0') {
              popover.style.display = 'none';
              hoverDate = null;
            }
          }, 150);
        }
      }, delay);
    }

    if (popover) {
      popover.addEventListener('mouseenter', () => {
        cancelHide();
        popover.style.display = 'block';
        popover.style.opacity = '1';
      });

      popover.addEventListener('mouseleave', () => {
        scheduleHide(150);
      });
    }

    el.scheduleViewport.addEventListener('mouseover', (e) => {
      const cell = e.target.closest('.cal-cell');
      if (!cell || !cell.dataset.date || cell.classList.contains('cal-empty-slot')) {
        scheduleHide(200);
        return;
      }

      cancelHide();
      const dateStr = cell.dataset.date;
      const allSchedules = window.hqStore.getSchedules();
      let daySchedules = allSchedules.filter(s => s.date === dateStr);
      if (state.selectedArtistFilter !== 'ALL') {
        daySchedules = daySchedules.filter(s => s.artistId === state.selectedArtistFilter);
      }
      if (state.selectedManagerFilter && state.selectedManagerFilter !== 'ALL') {
        daySchedules = daySchedules.filter(s => s.managerId === state.selectedManagerFilter);
      }

      if (daySchedules.length === 0) {
        scheduleHide(100);
        return;
      }

      if (hoverDate !== dateStr) {
        hoverDate = dateStr;
        const [y, m, d] = dateStr.split('-');
        const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
        const dayName = ['일', '월', '화', '수', '목', '금', '토'][dateObj.getDay()];

        let popHtml = `
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:8px; margin-bottom:10px;">
            <div style="font-size:14px; font-weight:800; color:#14161A; display:flex; align-items:center; gap:6px;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              ${esc(y)}년 ${Number(m)}월 ${Number(d)}일 (${esc(dayName)})
            </div>
            <span style="background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe; font-size:12px; font-weight:700; padding:2px 8px; border-radius:12px;">
              총 ${esc(daySchedules.length)}건
            </span>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px; max-height:min(380px, calc(100vh - 160px)); overflow-y:auto; padding-right:4px;">
        `;

        daySchedules.forEach(sch => {
          const isAll = sch.artistId === 'ALL' || (sch.artistName && (sch.artistName.includes('전원') || sch.artistName.includes('전체')));
          const allArtists = window.hqStore.getArtists() || [];
          let art = isAll ? null : allArtists.find(a => a.id === sch.artistId);
          if (!art && !isAll && (sch.artistName || sch.artist)) {
            const sName = sch.artistName || sch.artist || '';
            art = allArtists.find(a => sName.includes(a.name.split(' ')[0]) || a.name.includes(sName));
          }
          const isSec = sch.isSecret === true;
          const artColor = isSec ? '#9333ea' : (isAll ? '#0284c7' : (art ? (art.color || '#f59e0b') : '#3B45C4'));
          const badgeText = isAll ? '전원' : (art ? art.name.split(' ')[0] : (sch.artistName || '아티스트'));
          popHtml += `
            <div onclick="Admin.openScheduleDetail(${escJs(sch.id)})" 
              style="background:#e2e8f0; border-radius:8px; padding:10px 12px; border:1px solid #cbd5e1; border-left:4px solid ${esc(artColor)}; cursor:pointer; transition:all 0.15s ease;"
              onmouseover="this.style.background='#cbd5e1'; this.style.borderColor='#94a3b8'; this.style.transform='translateY(-1px)';"
              onmouseout="this.style.background='#e2e8f0'; this.style.borderColor='#cbd5e1'; this.style.transform='none';">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                <span style="font-size:12.5px; font-weight:800; color:#2563eb; font-family:monospace; display:flex; align-items:center; gap:4px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                  ${esc(sch.startTime)} ~ ${esc(sch.endTime)}
                </span>
                <span style="font-size:12px; padding:2px 6px; border-radius:4px; font-weight:700; ${sch.status === '진행중' || sch.status === '이동중' ? 'background:#10b981; color:#fff;' : 'background:#ffffff; color:#475569; border:1px solid #cbd5e1;'}">
                  ${esc(sch.status || '예정')}
                </span>
              </div>
              <div style="font-size:13px; font-weight:800; color:#14161A; margin-bottom:6px; display:flex; align-items:flex-start; gap:6px;">
                <span style="background:${esc(artColor)}; color:#ffffff; font-size:12px; padding:2px 7px; border-radius:4px; font-weight:700; white-space:nowrap; flex-shrink:0; line-height:1.3;">${esc(badgeText)}</span>
                <span style="line-height:1.4; word-break:keep-all; flex:1; min-width:0; color:#14161A;">${esc(sch.title)}</span>
              </div>
              <div style="font-size:12.5px; color:#475569; display:flex; flex-direction:column; gap:4px;">
                <div style="display:flex; align-items:center; gap:5px;">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${esc(artColor)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  <span style="color:#334155; font-weight:500; word-break:keep-all;">${esc(sch.location || '장소 미지정')}</span>
                </div>
                <div style="display:flex; align-items:center; gap:14px; margin-top:2px; flex-wrap:wrap;">
                  <span style="display:inline-flex; align-items:center; gap:4px; color:#475569; white-space:nowrap; font-weight:600;">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5B616E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    ${esc(sch.managerName || '미배정')}
                  </span>
                  <span style="display:inline-flex; align-items:center; gap:4px; color:#475569; white-space:nowrap; font-weight:500;">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#5B616E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M5 11l2-6h10l2 6"></path><rect x="3" y="11" width="18" height="8" rx="2"></rect><circle cx="7.5" cy="15.5" r="1.5"></circle><circle cx="16.5" cy="15.5" r="1.5"></circle></svg>
                    ${esc(sch.vehicleName || '차량 미지정')}
                  </span>
                </div>
              </div>
            </div>
          `;
        });

        popHtml += `</div>
          <div style="font-size:12px; color:#5B616E; text-align:center; margin-top:10px; background:#f8fafc; padding:8px; border-radius:8px; border:1px solid #e2e8f0; display:flex; align-items:center; justify-content:center; gap:5px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <span>일정을 클릭하시면 <strong>상세 정보와 동선 시간표</strong>이 열려요.</span>
          </div>
        `;

        popover.innerHTML = popHtml;
        popover.style.display = 'block';
        popover.style.visibility = 'hidden';

        // 🌟 날짜 셀 기준으로 팝오버 위치를 완벽하게 고정 및 뷰포트 벗어남 방지
        const rect = cell.getBoundingClientRect();
        const popW = popover.offsetWidth || 380;
        const popH = popover.offsetHeight || 300;

        let left = rect.right + 10;
        let top = rect.top;

        // 화면 우측으로 넘치면 셀의 왼쪽에 배치
        if (left + popW > window.innerWidth - 12) {
          left = rect.left - popW - 10;
        }
        if (left < 10) left = 10;
        if (left + popW > window.innerWidth - 10) {
          left = Math.max(10, window.innerWidth - popW - 10);
        }

        // 화면 아래로 넘치면 화면 하단에 맞춰 위로 당김
        if (top + popH > window.innerHeight - 16) {
          top = window.innerHeight - popH - 16;
        }
        if (top < 16) top = 16;

        popover.style.left = `${left}px`;
        popover.style.top = `${top}px`;
        popover.style.visibility = 'visible';
        popover.style.opacity = '1';
      }
    });

    el.scheduleViewport.addEventListener('mouseleave', () => {
      scheduleHide(300);
    });

    // 일정 클릭 위임
    el.scheduleViewport.addEventListener('click', (e) => {
      if (popover) { popover.style.display = 'none'; popover.style.opacity = '0'; }
      const lg = e.target.closest('[data-legend-art]');
      if (lg) {
        const id = lg.dataset.legendArt;
        state.selectedArtistFilter = (id === 'ALL' || state.selectedArtistFilter === id) ? 'ALL' : id;
        try { renderSidebar(); } catch (x) { }
        renderCurrentView();
        return;
      }
      const pill = e.target.closest('.cal-event-pill');
      if (pill && pill.dataset.schId) {
        openScheduleDetailModal(pill.dataset.schId);
        return;
      }
      // 월간 '+3개 더' → 그 날 하루 막대로 (예전엔 칸 누르기로 넘어가 '신규 일정 등록' 창이 열렸음. 12-19 점검)
      const moreEl = e.target.closest('.mv2-more');
      const moreCell = moreEl && moreEl.closest('.cal-cell');
      if (moreCell && moreCell.dataset.date) {
        const [my, mm, md] = moreCell.dataset.date.split('-').map(Number);
        state.currentDate = new Date(my, mm - 1, md);
        const dayTab = document.getElementById('btn-view-day');
        if (dayTab) dayTab.click(); else { state.currentView = 'gantt'; renderCurrentView(); }
        return;
      }
      const cell = e.target.closest('.cal-cell');
      if (cell && cell.dataset.date && !cell.classList.contains('cal-empty-slot')) {
        openScheduleFormModal(cell.dataset.date);
      }
    });

    // 신규 일정 버튼
    el.btnOpenAddSchedule.addEventListener('click', () => {
      openScheduleFormModal();
    });

    // 휠 롤러 피커 디스플레이 텍스트 업데이트 (시:분 전용)
    window.updateDisplayDateTimeTexts = function() {
      const sVal = el.formStartTime ? (el.formStartTime.value || '10:00') : '10:00';
      const eVal = el.formEndTime ? (el.formEndTime.value || '18:00') : '18:00';

      const dispStart = document.getElementById('display-start-time');
      const dispEnd = document.getElementById('display-end-time');

      const formatTimeOnly = (tStr) => {
        if (!tStr) return '오전 10:00';
        const [hhStr, mmStr] = tStr.split(':');
        let h = Number(hhStr) || 0;
        const ampm = h >= 12 ? '오후' : '오전';
        let h12 = h % 12;
        if (h12 === 0) h12 = 12;
        const pad = (n) => String(n).padStart(2, '0');
        return `${ampm} ${pad(h12)}:${mmStr ? mmStr.slice(0, 2) : '00'}`;
      };

      if (dispStart) dispStart.textContent = formatTimeOnly(sVal);
      if (dispEnd) dispEnd.textContent = formatTimeOnly(eVal);
    };

    // 시작 시간 & 종료 시간 <-> 메인 행사장 소요 시간(분) 양방향 자동 계산
    const updateEventDurationFromTimes = () => {
      if (!el.formDate || !el.formStartTime || !el.formEndTime || !el.formEventDuration) return;
      const dVal = el.formDate.value || fmtDate(new Date());
      const sVal = el.formStartTime.value;
      const eVal = el.formEndTime.value;
      if (dVal && sVal && eVal) {
        const s = new Date(`${dVal}T${sVal.slice(0, 5)}`);
        const e = new Date(`${dVal}T${eVal.slice(0, 5)}`);
        const diffMs = e - s;
        if (!isNaN(diffMs) && diffMs > 0) {
          const diffMin = Math.round(diffMs / (1000 * 60));
          el.formEventDuration.value = diffMin;
        }
      }
      if (window.updateDisplayDateTimeTexts) window.updateDisplayDateTimeTexts();
    };

    const updateEndTimeFromDuration = () => {
      if (!el.formDate || !el.formStartTime || !el.formEndTime || !el.formEventDuration) return;
      const dVal = el.formDate.value || fmtDate(new Date());
      const sVal = el.formStartTime.value;
      const duration = Number(el.formEventDuration.value);
      if (sVal && !isNaN(duration) && duration > 0) {
        const s = new Date(`${dVal}T${sVal.slice(0, 5)}`);
        const e = new Date(s.getTime() + duration * 60 * 1000);
        const pad = (n) => String(n).padStart(2, '0');
        const hh = pad(e.getHours());
        const mm = pad(e.getMinutes());
        el.formEndTime.value = `${hh}:${mm}`;
      }
      if (window.updateDisplayDateTimeTexts) window.updateDisplayDateTimeTexts();
    };

    // ── 🎡 휠 스크롤(드럼 롤러) 시간 피커 로직 (오전/오후 + 시 + 분) ──
    const wheelPopover = document.getElementById('wheel-picker-popover');
    const triggerStart = document.getElementById('trigger-start-time');
    const triggerEnd = document.getElementById('trigger-end-time');
    const btnCloseWheel = document.getElementById('btn-close-wheel-picker');
    const btnApplyWheel = document.getElementById('btn-apply-wheel-picker');
    const wheelTitle = document.getElementById('wheel-picker-title');

    const colAmpm = document.getElementById('wheel-col-ampm');
    const colHour = document.getElementById('wheel-col-hour');
    const colMin = document.getElementById('wheel-col-min');

    let currentWheelMode = 'start'; // 'start' | 'end'
    const ITEM_HEIGHT = 32;

    // 롤러 데이터 생성
    const buildWheelOptions = () => {
      if (!colAmpm || !colHour || !colMin) return;

      // 1. 오전/오후
      colAmpm.innerHTML = `
        <div class="wheel-item" data-val="AM" style="height:32px; line-height:32px; text-align:center; font-size:13px; font-weight:700; color:#1e293b; cursor:pointer; scroll-snap-align:center;">오전</div>
        <div class="wheel-item" data-val="PM" style="height:32px; line-height:32px; text-align:center; font-size:13px; font-weight:700; color:#1e293b; cursor:pointer; scroll-snap-align:center;">오후</div>
      `;

      // 2. 시 (01~12)
      let hourHtml = '';
      for (let h = 1; h <= 12; h++) {
        const hStr = String(h).padStart(2, '0');
        hourHtml += `<div class="wheel-item" data-val="${esc(hStr)}" style="height:32px; line-height:32px; text-align:center; font-size:13px; font-weight:700; color:#1e293b; cursor:pointer; scroll-snap-align:center;">${esc(hStr)}시</div>`;
      }
      colHour.innerHTML = hourHtml;

      // 3. 분 (00~55, 5분 단위)
      let minHtml = '';
      for (let m = 0; m < 60; m += 5) {
        const mStr = String(m).padStart(2, '0');
        minHtml += `<div class="wheel-item" data-val="${esc(mStr)}" style="height:32px; line-height:32px; text-align:center; font-size:13px; font-weight:700; color:#1e293b; cursor:pointer; scroll-snap-align:center;">${esc(mStr)}분</div>`;
      }
      colMin.innerHTML = minHtml;

      // 클릭 시 해당 아이템으로 스크롤
      [colAmpm, colHour, colMin].forEach(col => {
        col.querySelectorAll('.wheel-item').forEach((item, idx) => {
          item.addEventListener('click', () => {
            col.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
          });
        });
      });
    };

    const scrollToValue = (col, val) => {
      if (!col) return;
      const items = Array.from(col.querySelectorAll('.wheel-item'));
      const idx = items.findIndex(item => item.getAttribute('data-val') === val);
      if (idx >= 0) {
        col.scrollTop = idx * ITEM_HEIGHT;
      }
    };

    const getSelectedWheelVal = (col) => {
      if (!col) return '';
      const idx = Math.round(col.scrollTop / ITEM_HEIGHT);
      const items = col.querySelectorAll('.wheel-item');
      if (items[idx]) {
        return items[idx].getAttribute('data-val') || '';
      }
      return items[0] ? items[0].getAttribute('data-val') : '';
    };

    const openWheelPicker = (mode) => {
      currentWheelMode = mode;
      buildWheelOptions();

      if (wheelTitle) {
        wheelTitle.textContent = mode === 'start' ? '시작 시간 (위아래 롤러)' : '종료 시간 (위아래 롤러)';
      }

      const curTimeVal = mode === 'start' ? (el.formStartTime.value || '10:00') : (el.formEndTime.value || '18:00');
      const [hStr, mStr] = curTimeVal.split(':');
      let hourNum = Number(hStr) || 0;
      const ampmVal = hourNum >= 12 ? 'PM' : 'AM';
      let h12 = hourNum % 12;
      if (h12 === 0) h12 = 12;
      const h12Str = String(h12).padStart(2, '0');
      let minSnap = String(Math.round((Number(mStr) || 0) / 5) * 5).padStart(2, '0');
      if (Number(minSnap) >= 60) minSnap = '55';

      if (wheelPopover) {
        wheelPopover.style.display = 'block';
        wheelPopover.style.left = mode === 'start' ? '30%' : 'auto';
        wheelPopover.style.right = mode === 'end' ? '0' : 'auto';

        // 롤러 초기 위치로 스크롤
        setTimeout(() => {
          scrollToValue(colAmpm, ampmVal);
          scrollToValue(colHour, h12Str);
          scrollToValue(colMin, minSnap);
        }, 50);
      }
    };

    const applyWheelPicker = () => {
      const selAmpm = getSelectedWheelVal(colAmpm);
      const selHour = getSelectedWheelVal(colHour);
      const selMin = getSelectedWheelVal(colMin);

      let hour24 = Number(selHour) || 0;
      if (selAmpm === 'PM' && hour24 < 12) hour24 += 12;
      if (selAmpm === 'AM' && hour24 === 12) hour24 = 0;
      const hhmm = `${String(hour24).padStart(2, '0')}:${selMin || '00'}`;

      if (currentWheelMode === 'start') {
        if (el.formStartTime) el.formStartTime.value = hhmm;
      } else {
        if (el.formEndTime) el.formEndTime.value = hhmm;
      }

      updateEventDurationFromTimes();
      try { window.HQChain && window.HQChain.fill(); } catch (e) { }
      if (window.updateDisplayDateTimeTexts) window.updateDisplayDateTimeTexts();
      if (wheelPopover) wheelPopover.style.display = 'none';
    };

    if (triggerStart) {
      triggerStart.addEventListener('click', (e) => {
        e.stopPropagation();
        openWheelPicker('start');
      });
    }
    if (triggerEnd) {
      triggerEnd.addEventListener('click', (e) => {
        e.stopPropagation();
        openWheelPicker('end');
      });
    }
    if (btnCloseWheel) {
      btnCloseWheel.addEventListener('click', () => {
        if (wheelPopover) wheelPopover.style.display = 'none';
      });
    }
    if (btnApplyWheel) {
      btnApplyWheel.addEventListener('click', applyWheelPicker);
    }

    if (el.formDate) {
      el.formDate.addEventListener('change', updateEventDurationFromTimes);
    }

    document.addEventListener('click', (e) => {
      if (wheelPopover && wheelPopover.style.display === 'block') {
        if (!wheelPopover.contains(e.target) && (!triggerStart || !triggerStart.contains(e.target)) && (!triggerEnd || !triggerEnd.contains(e.target))) {
          wheelPopover.style.display = 'none';
        }
      }
    });

    // 모달 닫기 버튼 클릭 이벤트
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modalId = e.currentTarget?.getAttribute('data-close') || e.target.getAttribute('data-close');
        const m = document.getElementById(modalId);
        if (m) m.classList.remove('active');
      });
    });

    // 🌟 모달 바깥 바탕 공간(오버레이) 클릭 시 자동 닫기
    document.querySelectorAll('.modal-overlay, .modal-backdrop').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
          if (overlay.id === 'modal-company-subscription') Admin.closeSubscriptionModal();
          if (overlay.id === 'modal-admin-settings') Admin.closeAdminSettingsModal();
          if (overlay.id === 'modal-system-settings') Admin.closeSystemSettingsModal();
        }
      });
    });

    // 🌟 ESC 키를 눌렀을 때도 열려 있는 모달 닫기
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active, .modal-backdrop.active').forEach(m => {
          m.classList.remove('active');
          if (m.id === 'modal-company-subscription') Admin.closeSubscriptionModal();
          if (m.id === 'modal-admin-settings') Admin.closeAdminSettingsModal();
          if (m.id === 'modal-system-settings') Admin.closeSystemSettingsModal();
        });
      }
    });

    // 일정 폼 제출
    el.formSchedule.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (Admin._savingSchedule) return;   // 두 번 눌러도 한 번만 저장
      Admin._savingSchedule = true;
      const submitBtn = el.formSchedule.querySelector('[type="submit"]');
      const submitLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '저장 중… (동선 계산)'; }
      try {
      const schId = el.formSchId.value || 'sch_' + Date.now();
      const artists = await window.hqStore.getArtists();
      const managers = await window.hqStore.getManagers();
      const vehicles = await window.hqStore.getVehicles();

      const isAllArtists = el.formArtist.value === 'ALL';
      const art = isAllArtists ? null : artists.find(a => a.id === el.formArtist.value);
      const mgr = managers.find(m => m.id === el.formManager.value);
      const veh = vehicles.find(v => v.id === el.formVehicle.value);

      // 시작/종료 시간 및 일자 정규화
      let dateVal = el.formDate.value;
      let startVal = el.formStartTime.value;
      let endVal = el.formEndTime.value;

      if (startVal && startVal.includes('T')) {
        dateVal = startVal.split('T')[0];
        startVal = startVal.split('T')[1].slice(0, 5);
      }
      if (endVal && endVal.includes('T')) {
        endVal = endVal.split('T')[1].slice(0, 5);
      }

      // 12-24: 지난 날짜·자정 넘김은 매니저 앱처럼 저장 전에 한 번 확인 (수정할 땐 날짜·시각을 바꿨을 때만)
      const was = (window.hqStore.getSchedules() || []).find(x => x.id === schId) || null;
      const nowD = new Date(), todayYmd = `${nowD.getFullYear()}-${String(nowD.getMonth() + 1).padStart(2, '0')}-${String(nowD.getDate()).padStart(2, '0')}`;
      if (dateVal && dateVal < todayYmd && (!was || was.date !== dateVal) && !(await Ask.confirm(`지난 날짜(${dateVal})예요. 그래도 저장할까요?`, { okLabel: '저장' }))) return;
      if (startVal && endVal && endVal <= startVal && (!was || was.startTime !== startVal || was.endTime !== endVal)
        && !(await Ask.confirm(`종료(${endVal})가 시작(${startVal})${endVal === startVal ? '과 같아요' : '보다 빨라요'}.\n다음날 ${endVal}에 끝나는 일정인가요?`, { okLabel: '저장' }))) return;

      // 참여 멤버 파싱
      const selectedMembersInput = document.getElementById('form-selected-members');
      let targetMembers = 'ALL';
      if (selectedMembersInput && selectedMembersInput.value && selectedMembersInput.value !== 'ALL') {
        try {
          targetMembers = JSON.parse(selectedMembersInput.value);
        } catch (e) {
          targetMembers = selectedMembersInput.value.split(',').map(m => m.trim()).filter(Boolean);
        }
      }

      const schData = {
        id: schId,
        title: el.formTitle.value,
        artistId: el.formArtist.value,
        artistIds: isAllArtists ? artists.map(a => a.id) : [el.formArtist.value],
        artistName: isAllArtists ? '전체 아티스트 (전원)' : (art ? art.name : ''),
        targetMembers: targetMembers,
        category: el.formCategory.value,
        // 해외 투어 칩: 고르면 true/false, 안 고르면 글자 규칙 (null 은 저장 때 빠짐)
        flight: el.formCategory.value === 'overseas' && document.getElementById('form-flight')?.value ? document.getElementById('form-flight').value === 'true' : null,
        date: dateVal,
        startTime: startVal,
        endTime: endVal,
        durationMin: el.formEventDuration ? (Number(el.formEventDuration.value) || 0) : undefined,
        managerId: el.formManager.value,
        managerName: mgr ? mgr.name : '',
        vehicleId: el.formVehicle ? el.formVehicle.value : '',
        vehicleName: veh ? veh.name : '',
        location: el.formLocation.value,
        locationAddress: el.formLocationAddress ? el.formLocationAddress.value : '',
        lat: el.formLocationLat && el.formLocationLat.value ? Number(el.formLocationLat.value) : undefined,
        lng: el.formLocationLng && el.formLocationLng.value ? Number(el.formLocationLng.value) : undefined,
        status: el.formStatus ? el.formStatus.value : '확정',
        outfit: el.formOutfit ? el.formOutfit.value : '',
        contactName: el.formContactName ? el.formContactName.value : '',
        contactPhone: el.formContactPhone ? el.formContactPhone.value : '',
        notes: el.formNotes.value,
        isSecret: el.formIsSecret ? el.formIsSecret.checked : false,
        secretLevel: (el.formIsSecret && el.formIsSecret.checked) ? 'confidential' : 'public',
        shop: {
          needed: el.formShopNeeded ? el.formShopNeeded.checked : false,
          name: el.formShopName ? el.formShopName.value : '',
          durationMin: el.formShopDuration ? (Number(el.formShopDuration.value) || 90) : 90,
          address: el.formShopAddress ? el.formShopAddress.value : ''
        },
        departure: {
          place: el.formDeparturePlace ? el.formDeparturePlace.value : '',
          address: el.formDepartureAddress ? el.formDepartureAddress.value : ''
        }
      };
      // 같은 날 앞 일정 현장에서 이어서 출발 → chained (기상 단계 없음 · 출발은 앞 일정 끝 이후) (11/24)
      try {
        const cp = window.HQChain.prev();
        if (cp && schData.departure.place && schData.departure.place === cp.location) {
          schData.departure = { place: cp.location, address: schData.departure.address || cp.locationAddress || cp.location, chained: true, fromScheduleId: cp.id };
        }
      } catch (e) { }

      // 🚨 배차/매니저 중복 충돌 검사
      if (window.hqStore && window.hqStore.checkConflict) {
        // 12/05 (12/04 점검): 반복 일정이면 첫 날짜만이 아니라 반복으로 만들 날짜마다 겹침 검사
        let checkDates = null;
        try { checkDates = window.AdminRepeat && window.AdminRepeat.previewDates ? window.AdminRepeat.previewDates(schData) : null; } catch (e) { checkDates = null; }
        const conflictResult = { hasConflict: false, conflicts: [] };
        (checkDates || [schData.date]).forEach(d => {
          const r = window.hqStore.checkConflict(d === schData.date ? schData : { ...schData, date: d, id: schData.id + '_rep_' + d });
          if (r && r.hasConflict) { conflictResult.hasConflict = true; r.conflicts.forEach(c => conflictResult.conflicts.push({ ...c, date: d })); }
        });
        if (conflictResult.hasConflict) {
          const md = d => { const p = String(d || '').split('-'); return p.length === 3 ? `${+p[1]}/${+p[2]} ` : ''; };
          const dayTag = c => (checkDates ? md(c.date) : '');
          const warnMsgs = conflictResult.conflicts.map(c => {
            if (c.type === 'vehicle') {
              return `• ${dayTag(c)}🚗 [${c.vehicleName}] 차량이 동일 시간대(${c.conflictTime}) [${c.conflictArtist}] '${c.conflictScheduleTitle}'에 이미 배정되어 있어요.`;
            } else {
              return `• ${dayTag(c)}👤 [${c.managerName}] 매니저가 동일 시간대(${c.conflictTime}) [${c.conflictArtist}] '${c.conflictScheduleTitle}'에 이미 배정되어 있어요.`;
            }
          }).join('\n');

          if (!(await Ask.confirm('⚠️ 같은 시간대에 겹치는 배정이 있어요.\n\n' + warnMsgs + '\n\n그래도 저장할까요?', { okLabel: '저장' }))) return;
        }
      }

      // 동선(교통 예측)은 saveSchedule 안에서 한 번만 계산 (10초 넘으면 추정값)

      // 반복 일정: 새 일정에 반복을 골랐으면 묶음 표시 (나머지 날짜는 저장 뒤에 만듦)
      let repeatDates = null, repeatMsg = '';
      try { repeatDates = window.AdminRepeat ? window.AdminRepeat.decorate(schData) : null; } catch (e) { repeatDates = null; }

      // 알림용: 저장 전의 일정 (새 일정이면 없음)
      let prevSch = null;
      try { prevSch = (await window.hqStore.getSchedules()).find(x => x.id === schData.id) || null; if (prevSch) prevSch = JSON.parse(JSON.stringify(prevSch)); } catch (e) { }

      // 11/23 R15: 매니저가 이미 단계를 누른 오늘 일정의 시작 시각을 바꾸면 저장 전에 한 번 알림 (취소하면 저장 안 함)
      // 12/07 점검: 매니저가 이미 누른(출발·완료) 출발 단계는 건너뜀 — 아티스트 태우고 가는 중에 '출발 07:25→06:55'(지난 픽업)가 아니라
      //            아직 남은 출발(예: 샵에서 현장 이동 09:20→08:50)을 알려 줌. 남은 출발이 없으면 출발 바뀜은 적지 않음
      const firstDep = (tl) => (Array.isArray(tl) ? tl : []).find(x => x && x.time && !x.done && !x.moving && /^\[(픽업|현장 이동)/.test(String(x.label || '')));
      try {
        const ptl = prevSch && Array.isArray(prevSch.timeline) ? prevSch.timeline : [];
        const pressed = ptl.filter(x => x && (x.done || x.moving));
        // 12-24: 이동 중(또는 메인 일정 전)에 장소를 바꿀 때도 '이미 출발했어요'를 먼저 알림
        const locChg = !!prevSch && String(prevSch.location || '').trim() !== String(schData.location || '').trim() && !ptl.some(x => x && x.done && /^\[메인/.test(String(x.label || '')));
        const timeChg = !!prevSch && String(prevSch.startTime || '') !== String(schData.startTime || '');
        if (prevSch && prevSch.date === schData.date && locChg && !timeChg && pressed.some(x => /^\[(픽업|현장 이동|샵 이동)/.test(String(x.label || '')))) {
          const mvs = pressed.find(x => x.movingAtIso), md = mvs ? new Date(mvs.movingAtIso) : null;
          const at = md && !isNaN(md) ? `${String(md.getHours()).padStart(2, '0')}:${String(md.getMinutes()).padStart(2, '0')}에 ` : '';
          if (!(await Ask.confirm(`${schData.managerName || '매니저'}님이 ${at}이미 출발했어요.\n장소 ${prevSch.location || '미정'} → ${schData.location}\n매니저에게 전화도 해 주세요`, { okLabel: '저장' }))) return;
        }
        // 12/26 정밀 점검: 이미 출발한(또는 일정 중인) 일정의 담당을 바꿀 때도 저장 전에 한 번 알림 (장소 변경 확인과 같은 자리)
        const mgrChg = !!prevSch && !!prevSch.managerId && String(prevSch.managerId) !== String(schData.managerId || '') && !ptl.some(x => x && x.done && /^\[메인/.test(String(x.label || '')));
        if (mgrChg && pressed.some(x => /^\[(픽업|현장 이동|샵 이동|헤어|메이크업)/.test(String(x.label || '')))) {
          const mvs = pressed.find(x => x.movingAtIso), md = mvs ? new Date(mvs.movingAtIso) : null;
          const at = md && !isNaN(md) ? `${String(md.getHours()).padStart(2, '0')}:${String(md.getMinutes()).padStart(2, '0')}에 ` : '';
          if (!(await Ask.confirm(`${prevSch.managerName || '지금 담당'}님이 ${at}이미 출발했어요.\n담당 ${prevSch.managerName || '미정'} → ${schData.managerName || '미정'}\n두 매니저에게 전화도 해 주세요`, { okLabel: '저장' }))) return;
        }
        if (prevSch && prevSch.date === schData.date && timeChg && pressed.length) {
          const toMin = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
          const hm = (n) => `${String(Math.floor(((n % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(((n % 60) + 60) % 60).padStart(2, '0')}`;
          const last = pressed[pressed.length - 1];
          const what = String(last.label || '').match(/^\[([^\]]+)\]/)?.[1] || '앞 단계';
          const did = last.moving && !last.done ? `매니저가 이미 ${what} 중이에요` : `매니저가 이미 ${what}를 마쳤어요${last.doneAt ? '(' + last.doneAt + ')' : ''}`;
          const dep = firstDep(ptl), delta = toMin(schData.startTime) - toMin(prevSch.startTime);
          const depTxt = dep && Number.isFinite(delta) && delta ? ` 출발 ${String(dep.time).slice(0, 5)}→${hm(toMin(dep.time) + delta)}로 ${delta < 0 ? '당겨집니다' : '늦춰집니다'}.` : '';
          // 12/27 정밀 점검: 현장으로 이동 중이면 바뀐 시작 시각 기준 '도착 예상 14:42 · 12분 늦음' (매니저 앱 이동 카드와 같은 계산)
          let etaTxt = '';
          try {
            const nx = ptl[ptl.indexOf(last) + 1], at = Date.parse(last.movingAtIso || '');
            if (last.moving && !last.done && at && nx && /^\[메인/.test(String(nx.label || ''))) {
              const dsc = String(last.desc || ''), mv = /이동 약 (\d+)분/.exec(dsc), rs = /휴게소 (\d+)분/.exec(dsc);
              const buf = +((/(\d+)분 전\(\d{1,2}:\d{2}\)/.exec(String(nx.desc || '')) || [])[1] ?? 10);
              if (mv && Number.isFinite(toMin(schData.startTime))) {
                const e = new Date(Math.max(Date.now(), at + (+mv[1] + (rs ? +rs[1] : 0)) * 60000));
                const est = e.getHours() * 60 + e.getMinutes(), tgt = toMin(schData.startTime) - buf;
                const lateBy = ((est - tgt) % 1440 + 2160) % 1440 - 720;
                const lt = lateBy >= 60 ? `${Math.floor(lateBy / 60)}시간${lateBy % 60 ? ` ${lateBy % 60}분` : ''}` : `${lateBy}분`;
                etaTxt = `\n도착 예상 약 ${hm(est)} · ${lateBy > 0 ? `${lt} 늦음 (새 도착 목표 ${hm(tgt)})` : `새 도착 목표 ${hm(tgt)} 안에 도착`}`;
              }
            }
          } catch (e) { etaTxt = ''; }
          if (!(await Ask.confirm(`${did}.${depTxt}${etaTxt}${etaTxt ? '\n' : ' '}매니저에게 전화도 해 주세요`, { okLabel: '저장' }))) return;
        }
      } catch (e) { console.warn('진행 중 일정 변경 확인 실패', e); }

      // 12/25 대표 결정: 담당·주소가 빈 채로 조용히 저장되지 않게 한 번 확인 (수정할 땐 그 칸을 바꿨을 때만, 취소로 바꾸는 저장은 묻지 않음)
      if (!['취소', 'cancelled'].includes(schData.status)) {
        if (!schData.managerId && (!prevSch || prevSch.managerId) && !(await Ask.confirm('담당 매니저를 아직 고르지 않았어요.\n담당 없이 저장할까요?', { okLabel: '담당 없이 저장', cancelLabel: '담당 고르기' }))) {
          el.formManager.focus(); return;
        }
        const locTxt = String(schData.location || '').trim(), hasAddr = !!String(schData.locationAddress || '').trim() || /[가-힣]\d*(로|길|동|리|가)\s*\d/.test(locTxt);
        const locSame = !!prevSch && String(prevSch.location || '').trim() === locTxt && !String(prevSch.locationAddress || '').trim();
        if (locTxt && !hasAddr && !locSame && !(await Ask.confirm(`'${locTxt}'의 주소가 비어 있어요.\n[위치 검색]을 눌러 목록에서 골라 주세요. 주소가 없으면 출발 시각과 길안내가 틀릴 수 있어요.`, { okLabel: '주소 없이 저장', cancelLabel: '주소 고르기' }))) {
          el.formLocation.focus(); return;
        }
      }

      // 11/25: 상태를 '취소'로 바꿔 저장할 때도, 이 현장에서 이어서 출발하는 일정이 있으면 먼저 묻기
      let chainF = { action: 'none', deps: [] };
      if (prevSch && !['취소', 'cancelled'].includes(prevSch.status) && ['취소', 'cancelled'].includes(schData.status)) {
        try { chainF = await window.HQChainCancel.ask({ ...prevSch, title: schData.title || prevSch.title }, '취소'); } catch (e) { chainF = { action: 'none', deps: [] }; }
        if (chainF.action === 'back') return;
      }

      let queuedOnly = false;
      try {
        await window.hqStore.saveSchedule(schData);
        if (window.ScheduleNotify) window.ScheduleNotify.afterSave(prevSch, schData).then(m => { if (m) setTimeout(() => alert(m), 1200); }).catch(() => { });   // 담당 매니저에게 자동 알림
        // 변경 이력: 본사에서 누가 무엇을 바꿨는지 일정에 기록
        try {
          const who = (localStorage.getItem('admin_bp_user_name') || localStorage.getItem('bp_user_name') || '본사') + ' (본사)';
          const changes = prevSch && window.ScheduleNotify?.historyDiff ? window.ScheduleNotify.historyDiff(prevSch, schData) : null;
          // 담당 매니저(서버 계정)가 있으면 '확인했습니다' 응답을 요청
          const mid = schData.managerId;
          const me = window.SupabaseClient?.currentUser?.id;
          const ack = (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(mid || '') && mid !== me) ? { need: true, managerId: mid } : null;
          if (!prevSch) await window.hqStore.addStatusLog(schData.id, { label: '[일정 등록] 본사에서 새 일정을 등록했어요', managerName: who, ack });
          else if (changes && changes.length) {
            // 첫 출발 시각이 바뀌었으면 같이 남김 (매니저 앱 '본사 변경' 띠에 그대로 보임)
            try {
              const a = firstDep(prevSch.timeline), b = firstDep(((await window.hqStore.getSchedules()).find(x => x.id === schData.id) || {}).timeline);
              if (a && b && prevSch.date === schData.date && String(a.time).slice(0, 5) !== String(b.time).slice(0, 5)) changes.push(`출발 ${String(a.time).slice(0, 5)}→${String(b.time).slice(0, 5)}`);
            } catch (e) { }
            await window.hqStore.addStatusLog(schData.id, { label: '[일정 수정] ' + changes.join(' · '), managerName: who, ack });
          }
        } catch (e) { console.warn('변경 이력 기록 실패', e); }   // (알림은 기다리지 않음)
        try { if (window.AdminRepeat) repeatMsg = await window.AdminRepeat.afterSave(prevSch, schData, repeatDates, submitBtn); } catch (e) { console.warn('반복 일정 처리 실패', e); }
      } catch (err) {
        console.warn('saveSchedule warning (로컬 저장 유지):', err);
        if (!err.localSaved) {
          alert('일정을 저장하지 못했어요: ' + (err.message || '알 수 없는 오류'));
          return;
        }
        queuedOnly = true;
      }

      el.modalScheduleForm.classList.remove('active');
      await renderSidebar();
      await renderKPI();
      await renderCurrentView();
      alert(queuedOnly
        ? `⏳ [${schData.title || '일정'}] 이 컴퓨터에 저장했지만 아직 서버에 올라가지 않았어요.\n인터넷이 연결되면 자동으로 올라가며, 화면 아래 노란 표시가 사라지면 완료예요.`
        : (!(window.SupabaseClient?.isConfigured && window.SupabaseClient.currentUser?.id)
          ? `✅ [${schData.title || '일정'}] 이 컴퓨터에만 저장됐어요(체험 모드).`
          : `✅ [${schData.title || '일정'}] 일정이 서버에 저장됐어요.`) + (repeatMsg ? '\n' + repeatMsg : '')
        // 대표 결정(12-26): 같은 매니저 앞뒤 일정과 잠잘 시간이 5시간 안이면 한 줄
        + (() => { try { const all = window.hqStore.getSchedules() || []; const n = typeof sleepGapNote === 'function' ? sleepGapNote(all.find(x => x && x.id === schData.id) || schData, all) : ''; return n ? '\n\n' + n : ''; } catch (e) { return ''; } })());
      // 시간을 바꾸거나 취소했으면 현장 담당자에게 보낼 문자 초안 (연락처가 있는 일정만)
      if (prevSch && window.DraftSheet) window.DraftSheet.afterHqChange(prevSch, schData);
      if (chainF.action === 'repoint' && chainF.fb) {
        const n = await window.HQChainCancel.repoint(chainF.deps, chainF.fb, schData, '취소');
        if (n) { setTimeout(() => alert(`↪ 이어지는 일정 ${n}개를 ${chainF.fb.place}에서 출발로 바꿨어요. 기상 단계도 다시 넣었어요.`), 1600); await renderCurrentView(); }
      } else if (chainF.action === 'manual') window.HQChainCancel.openManual(chainF.deps);
      // 11/27 점검: 앞 일정이 끝나는 시각을 바꾸면(예: 녹화 1시간 연장), 이 현장에서 이어서 출발하는 일정의 동선도 다시 계산
      //  (예전에는 다음 일정이 예전 끝 시각 기준 출발 그대로 남아, 녹화 중인데 '15:43 출발'로 보였음)
      // 12/29 정밀 점검: 앞 일정 장소를 바꿔도(회의실 → 여의도 KBS) 이어서 출발하는 일정의 출발지가 옛 장소 그대로 남아
      //   이동 없이 '같은 건물'로 계산되던 것 → 장소가 바뀌어도 다시 계산 (출발지는 refollow 에서 새 장소로)
      const placeChanged = prevSch && (String(prevSch.location || '') !== String(schData.location || '') || String(prevSch.locationAddress || '') !== String(schData.locationAddress || ''));
      if (prevSch && chainF.action === 'none' && !['취소', 'cancelled'].includes(schData.status)
        && prevSch.date === schData.date && (String(prevSch.endTime || '') !== String(schData.endTime || '') || placeChanged)) {
        try {
          const m = await window.HQChainCancel.refollow(schData, prevSch.endTime);
          if (m) { setTimeout(() => alert(m), 1800); await renderCurrentView(); }
        } catch (e) { console.warn('이어지는 일정 다시 계산 실패', e); }
      }
      } finally {
        Admin._savingSchedule = false;
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitLabel; }
      }
    });

    // 일정 수정 버튼
    if (el.btnEditSchedule) {
      el.btnEditSchedule.addEventListener('click', async () => {
        const schId = state.activeScheduleId || window.Admin.currentDetailScheduleId;
        const schedules = await window.hqStore.getSchedules();
        const sch = schedules.find(s => s.id === schId);
        if (sch) {
          el.modalScheduleDetail.classList.remove('active');
          openScheduleFormModal(null, sch);
        }
      });
    }

    // 동선 다시 계산: 그 날짜·그 시각에 도착하는 기준의 예측 교통(티맵 타임머신)으로 출발 시간들을 새로 잡는다
    const btnRetime = document.getElementById('btn-retime-schedule');
    if (btnRetime) {
      btnRetime.addEventListener('click', async () => {
        const schId = state.activeScheduleId || window.Admin.currentDetailScheduleId;
        const sch = (await window.hqStore.getSchedules()).find(s => s.id === schId);
        if (!sch) return;
        const label = btnRetime.innerHTML;
        btnRetime.disabled = true; btnRetime.textContent = '교통 예측 계산 중…';
        try {
          const fresh = await window.hqStore.generateSmartTimelineAsync(JSON.parse(JSON.stringify(sch)));
          const old = Array.isArray(sch.timeline) ? sch.timeline : [];
          // 이미 진행한 단계(완료·이동중) 표시는 그대로 유지
          const merged = fresh.map((st, i) => {
            const o = old[i];
            const sameKind = o && String(o.label || '').split(']')[0] === String(st.label || '').split(']')[0];
            return sameKind ? { ...st, done: !!o.done, doneAt: o.doneAt || null, moving: !!o.moving } : st;
          });
          const changes = merged.map((st, i) => (old[i] && old[i].time !== st.time) ? `${String(st.label || '').replace(/^\[([^\]]+)\].*$/, '$1')} ${old[i].time}→${st.time}` : null).filter(Boolean);
          const notes = merged.filter(st => /예측|기준|추정/.test(st.desc || '')).map(st => '· ' + String(st.label || '').replace(/^\[([^\]]+)\].*$/, '$1') + ': ' + (typeof fmtTravelDesc === 'function' ? fmtTravelDesc : (x => x))((String(st.desc).match(/이동 약 \d+분/) || [''])[0]) + ' (' + (String(st.desc).match(/· ([^·]+?)\)\s*$/) || ['', ''])[1] + ')');
          if (!changes.length) { alert('✅ 그날 교통 예측으로 다시 계산해 봤는데 바뀐 시간이 없어요.\n\n' + notes.join('\n')); return; }
          if (!(await Ask.confirm('그날 교통 예측으로 다시 계산한 결과예요.\n\n' + changes.join('\n') + '\n\n' + notes.join('\n') + '\n\n이대로 바꿀까요? (담당 매니저에게 확인 요청이 가요)', { okLabel: '바꾸기' }))) return;
          await window.hqStore.updateSchedule(schId, { timeline: merged });
          const mid = sch.managerId, me = window.SupabaseClient?.currentUser?.id;
          const ack = (/^[0-9a-f-]{36}$/i.test(mid || '') && mid !== me) ? { need: true, managerId: mid } : null;
          const who = (localStorage.getItem('admin_bp_user_name') || '본사') + ' (본사)';
          await window.hqStore.addStatusLog(schId, { label: '[동선 재계산] ' + changes.join(' · '), managerName: who, ack });
          await renderCurrentView(); await renderKPI();
          if (window.Admin.openScheduleDetail) await window.Admin.openScheduleDetail(schId);
        } catch (e) {
          alert('동선을 다시 계산하지 못했어요: ' + (e.message || '오류'));
        } finally { btnRetime.disabled = false; btnRetime.innerHTML = label; }
      });
    }

    // 외부 협력자용 공유 링크 (앱 설치 없이 일정 하나만 보기)
    const btnShare = document.getElementById('btn-share-schedule');
    if (btnShare) {
      btnShare.addEventListener('click', () => {
        const schId = state.activeScheduleId || window.Admin.currentDetailScheduleId;
        if (window.ScheduleShare) window.ScheduleShare.open(schId);
      });
    }

    // 이 일정 복사: 내용은 그대로, 날짜는 다음 날로 새 일정 입력창을 연다 (저장하기 전까지 아무것도 만들어지지 않음)
    const btnCopy = document.getElementById('btn-copy-schedule');
    if (btnCopy) {
      btnCopy.addEventListener('click', async () => {
        const schId = state.activeScheduleId || window.Admin.currentDetailScheduleId;
        const sch = (await window.hqStore.getSchedules()).find(s => s.id === schId);
        if (!sch) return;
        const copy = JSON.parse(JSON.stringify(sch));
        copy.id = '';
        const d = new Date((copy.date || fmtDate(new Date())) + 'T00:00:00');
        d.setDate(d.getDate() + 1);
        copy.date = fmtDate(d);
        copy.status = '확정';
        el.modalScheduleDetail.classList.remove('active');
        openScheduleFormModal(null, copy);
        el.formSchId.value = '';
        el.scheduleFormTitle.textContent = '일정 복사 (새 일정으로 저장돼요)';
      });
    }

    // 일정 삭제 버튼
    if (el.btnDeleteSchedule) {
      el.btnDeleteSchedule.addEventListener('click', async () => {
        const schId = state.activeScheduleId || window.Admin.currentDetailScheduleId;
        let cur = null;
        try { cur = (await window.hqStore.getSchedules()).find(x => x.id === schId) || null; if (cur) cur = JSON.parse(JSON.stringify(cur)); } catch (e) { }
        const isCx = cur && ['취소', 'cancelled'].includes(cur.status);
        // 매니저 앱과 같게: 지우지 않고 '취소됨'으로 남기기 / 이미 취소된 일정은 다시 살리기 (11-18)
        const a = !cur ? await Ask.confirm('이 일정을 삭제할까요? 로드플래너에서도 즉시 삭제돼요.', { okLabel: '삭제', danger: true })
          : isCx ? await Ask.confirm(`"${cur.title}" 은(는) 취소된 일정이에요.\n다시 살리면 동선·알림이 돌아와요. 완전히 지우면 기록도 없어져요.`, { okLabel: '완전히 삭제', danger: true, extraLabel: '↩️ 다시 살리기', cancelLabel: '닫기' })
          : await Ask.confirm(`"${cur.title}" (${cur.date} ${cur.startTime}) 일정을 어떻게 할까요?\n'취소됨으로 남기기'는 기록·경비를 남기고 동선·알림에서만 빼요.\n'삭제'는 담당 매니저 화면에서도 완전히 사라져요.`, { okLabel: '삭제', danger: true, extraLabel: '🌧️ 취소됨으로 남기기 (기록 유지)', cancelLabel: '닫기' });
        // 11/25: 이 현장에서 이어서 출발하는 일정이 있으면, 취소·삭제 전에 그 일정 출발지를 어떻게 할지 묻기
        let chain = { action: 'none', deps: [] };
        if (cur && ((a === 'extra' && !isCx) || a === true)) {
          try { chain = await window.HQChainCancel.ask(cur, a === true ? '삭제' : '취소'); } catch (e) { console.warn('이어지는 일정 확인 실패', e); chain = { action: 'none', deps: [] }; }
          if (chain.action === 'back') return;
        }
        const afterChain = async (verb) => {
          if (chain.action === 'repoint' && chain.fb) {
            const n = await window.HQChainCancel.repoint(chain.deps, chain.fb, cur, verb);
            if (n) setTimeout(() => alert(`↪ 이어지는 일정 ${n}개를 ${chain.fb.place}에서 출발로 바꿨어요. 기상 단계도 다시 넣었어요.`), 400);
          } else if (chain.action === 'manual') {
            window.HQChainCancel.openManual(chain.deps);
          }
        };
        if (a === 'extra') {
          let patch;
          if (isCx) patch = { status: '예정' };
          else {
            const why = await Ask.text({ title: '취소 이유 (선택)', placeholder: '예: 우천 취소', value: '' });
            if (why === null) return;
            const t = new Date(); const hm = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
            patch = { status: '취소', notes: [`[취소 ${t.getMonth() + 1}/${t.getDate()} ${hm}] ${String(why || '').trim() || '일정 취소'}`, cur.notes].filter(Boolean).join('\n') };
          }
          try { await window.hqStore.updateSchedule(schId, patch); }
          catch (err) { alert('바꾸지 못했어요: ' + (err?.message || err)); return; }
          const next = { ...cur, ...patch };
          if (window.ScheduleNotify) window.ScheduleNotify.afterSave(cur, next).then(m => { if (m) setTimeout(() => alert(m), 1200); }).catch(() => { });   // 담당 매니저에게 취소·되살림 알림
          if (!isCx && window.DraftSheet) window.DraftSheet.afterHqChange(cur, next, false);   // 현장 담당자에게 취소 안내 문자 초안
          el.modalScheduleDetail.classList.remove('active');
          if (!isCx) await afterChain('취소');
          await renderSidebar();
          await renderKPI();
          await renderCurrentView();
          return;
        }
        if (a === true) {
          let delSch = null;
          try { delSch = (await window.hqStore.getSchedules()).find(x => x.id === schId) || null; if (delSch) delSch = JSON.parse(JSON.stringify(delSch)); } catch (e) { }
          await window.hqStore.deleteSchedule(schId);
          if (window.ScheduleNotify) window.ScheduleNotify.afterDelete(delSch).then(m => { if (m) alert(m); }).catch(() => { });
          try { if (window.AdminRepeat) { const m = await window.AdminRepeat.afterDelete(delSch); if (m) alert(m); } } catch (e) { }
          if (delSch && window.DraftSheet) window.DraftSheet.afterHqChange(delSch, null, true);   // 현장 담당자에게 취소 안내 문자 초안
          el.modalScheduleDetail.classList.remove('active');
          await afterChain('삭제');
          await renderSidebar();
          await renderKPI();
          await renderCurrentView();
        }
      });
    }

    // 신규 매니저 계정 생성 폼 (슬롯 제한 확인)
    if (el.formCreateManager) {
      el.formCreateManager.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 🚨 자리가 없으면 먼저 결제 (결제가 끝나야 매니저를 등록할 수 있음)
        if (!window.hqStore.canAddManager()) {
          window.Admin.openSubscriptionModal({ need: 1 });
          return;
        }

        const name = document.getElementById('new-mgr-name').value.trim();
        const emailEl = document.getElementById('new-mgr-email');
        const email = emailEl ? emailEl.value.trim() : '';
        const pw = document.getElementById('new-mgr-pw').value;
        const phone = document.getElementById('new-mgr-phone').value.trim();

        if (!email || !email.includes('@')) {
          alert('올바른 회사 이메일 주소를 입력해 주세요. (예: user@company.com)');
          return;
        }

        if (pw.length < 8) {
          alert('비밀번호는 최소 8자 이상이어야 해요.');
          return;
        }

        const submitButton = el.formCreateManager.querySelector('button[type="submit"]');
        if (submitButton) submitButton.disabled = true;
        try {
          if (!window.SupabaseClient?.isConfigured) throw new Error('계정 관리 서버에 연결할 수 없어요.');
          const result = await window.SupabaseClient.signUp(email, pw, name, 'manager', phone);
          if (!result.user?.id) throw new Error('서버 계정 생성이 확인되지 않았어요.');
          await window.hqStore.addManager({ id: result.user.id, name, email, phone, role: 'manager', assignedArtists: [] });
          alert('✅ 매니저 계정이 생성됐어요. 입력한 이메일과 비밀번호로 바로 로그인할 수 있어요.');
        } catch (error) {
          alert(error.message || '계정 생성에 실패했어요. 서버 설정을 확인해 주세요.');
          return;
        } finally {
          if (submitButton) submitButton.disabled = false;
        }

        el.formCreateManager.reset();
        window.Admin.updateManagerSlotUI();
        await window.Admin.renderManagerManagementList();
        await populateSelectOptions();
        await renderSidebar();
      });
    }

    // 매니저 정보 수정 폼 제출
    const formEditMgr = document.getElementById('form-edit-manager');
    if (formEditMgr) {
      formEditMgr.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-mgr-id').value;
        const name = document.getElementById('edit-mgr-name').value.trim();
        const emailEl = document.getElementById('edit-mgr-email');
        const email = emailEl ? emailEl.value.trim() : '';
        const phone = document.getElementById('edit-mgr-phone').value.trim();
        const pwEl = document.getElementById('edit-mgr-pw');
        const password = pwEl ? pwEl.value : '';

        if (!email || !email.includes('@')) {
          alert('올바른 이메일 주소를 입력해 주세요.');
          return;
        }

        if (password && password.length < 8) {
          alert('비밀번호는 최소 8자 이상이어야 해요.');
          return;
        }

        const updatePayload = { name, email, phone };
        if (password) {
          updatePayload.password = password;
        }

        try {
          await window.hqStore.updateManager(id, updatePayload);
        } catch (error) {
          alert(error.message || '계정 수정에 실패했어요.');
          return;
        }
        const modal = document.getElementById('modal-manager-edit');
        if (modal) modal.classList.remove('active');

        await window.Admin.renderManagerManagementList();
        await populateSelectOptions();
        await renderSidebar();
        alert(`✅ [${name}] 매니저 정보${password ? ' 및 비밀번호' : ''}가 성공적으로 수정됐어요.`);
      });
    }

    // 아티스트 추가 및 수정 폼 제출
    if (el.formArtistAdd) {
      el.formArtistAdd.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('edit-artist-id').value;
        const name = document.getElementById('new-artist-name').value.trim();
        const type = document.getElementById('new-artist-type').value;
        const members = Number(document.getElementById('new-artist-members').value) || 1;
        const color = document.getElementById('new-artist-color').value;
        const icon = (document.getElementById('new-artist-icon') ? document.getElementById('new-artist-icon').value : 'star') || 'star';
        const emoji = (document.getElementById('new-artist-emoji') ? document.getElementById('new-artist-emoji').value.trim() : '') || '✨';
        const image = document.getElementById('new-artist-image') ? document.getElementById('new-artist-image').value.trim() : '';
        const care = document.getElementById('new-artist-care') ? document.getElementById('new-artist-care').value.trim() : '';
        const status = (document.getElementById('new-artist-status') ? document.getElementById('new-artist-status').value : '활동중') || '활동중';
        const memberListRaw = (document.getElementById('new-artist-member-list') ? document.getElementById('new-artist-member-list').value : '').trim();
        const memberList = memberListRaw ? memberListRaw.split(',').map(m => m.trim()).filter(Boolean) : [];

        try {
        if (editId) {
          await window.hqStore.updateArtist(editId, {
            name,
            type,
            members: memberList.length > 0 ? memberList.length : members,
            memberList,
            status,
            color,
            icon,
            emoji,
            image,
            careInfo: care,
            care: care
          });
          alert(`✅ [${name}] 아티스트 정보가 수정됐어요.`);
        } else {
          const newArt = {
            id: 'art_' + Date.now(),
            name,
            type,
            members: memberList.length > 0 ? memberList.length : members,
            memberList,
            status,
            color,
            icon,
            emoji,
            image,
            careInfo: care,
            care: care
          };
          await window.hqStore.addArtist(newArt);
          alert(`✅ [${name}] 아티스트가 성공적으로 등록됐어요.`);
        }
        } catch (err) { alert(err.message || '아티스트를 저장하지 못했어요.'); return; }

        el.modalArtistForm.classList.remove('active');
        await window.Admin.renderArtistManagementList();
        await populateSelectOptions();
        await renderSidebar();
        await renderKPI();
        await renderCurrentView();
      });
    }

    // 차량 추가 및 수정 폼 제출
    const formVehicleAdd = document.getElementById('form-vehicle-add');
    if (formVehicleAdd) {
      formVehicleAdd.addEventListener('submit', async (e) => {
        e.preventDefault();
        const editId = document.getElementById('edit-vehicle-id').value;
        const name = document.getElementById('new-vehicle-name').value.trim();
        const number = document.getElementById('new-vehicle-number').value.trim();
        const type = document.getElementById('new-vehicle-type').value;
        const seats = Number(document.getElementById('new-vehicle-seats').value) || 7;
        const status = document.getElementById('new-vehicle-status').value;
        const defaultArtist = document.getElementById('new-vehicle-artist') ? document.getElementById('new-vehicle-artist').value : '';
        const driver = document.getElementById('new-vehicle-driver') ? document.getElementById('new-vehicle-driver').value.trim() : '';
        const notes = document.getElementById('new-vehicle-notes') ? document.getElementById('new-vehicle-notes').value.trim() : '';

        const vehPayload = {
          name,
          number,
          type,
          seats,
          status,
          defaultArtist,
          driver,
          notes
        };

        try {
          if (editId) {
            vehPayload.id = editId;
            await window.hqStore.saveVehicle(vehPayload);
            alert(`✅ [${name}] 차량 정보가 수정됐어요.`);
          } else {
            vehPayload.id = 'veh_' + Date.now();
            await window.hqStore.saveVehicle(vehPayload);
            alert(`✅ [${name}] 차량이 성공적으로 등록됐어요.`);
          }
        } catch (err) { alert(err.message || '차량을 저장하지 못했어요.'); return; }

        const modal = document.getElementById('modal-vehicle-form');
        if (modal) modal.classList.remove('active');
        await window.Admin.renderVehicleManagementList();
        await populateSelectOptions();
      });
    }

    // 메인 행사장 카카오/티맵 위치 검색 핸들러
    if (el.btnSearchLocation && el.formLocation) {
      const doLocationSearch = async () => {
        const query = el.formLocation.value.trim();
        if (!query) {
          alert('검색할 행사장 명칭이나 키워드를 입력해 주세요. (예: 상암 SBS, KBS 신관, 올림픽홀)');
          el.formLocation.focus();
          return;
        }

        if (!el.locationSearchResults) return;
        el.locationSearchResults.style.display = 'block';
        el.locationSearchResults.innerHTML = `
          <div style="padding:12px; text-align:center; color:#5B616E; font-size:12px; display:flex; align-items:center; justify-content:center; gap:6px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite;"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            <span>카카오 & 티맵 위치 검색 중...</span>
          </div>
        `;

        let results = [];
        try {
          if (typeof KakaoAPI !== 'undefined' && KakaoAPI.searchPlace) {
            const kakaoRes = await KakaoAPI.searchPlace(query);
            if (kakaoRes && kakaoRes.length > 0) {
              results = kakaoRes.map(item => ({
                id: item.id || item.place_name,
                name: item.place_name,
                address: item.road_address_name || item.address_name || item.address || '',
                lat: item.y,
                lng: item.x,
                provider: '카카오'
              }));
            }
          }
          
          if (results.length === 0 && typeof TmapAPI !== 'undefined' && TmapAPI.searchPlace) {
            const tmapRes = await TmapAPI.searchPlace(query);
            if (tmapRes && tmapRes.length > 0) {
              results = tmapRes.map(item => ({
                id: item.id || item.place_name,
                name: item.place_name,
                address: item.address_name || '',
                lat: item.y,
                lng: item.x,
                provider: '티맵'
              }));
            }
          }
        } catch (err) {
          console.error('위치 검색 중 오류:', err);
        }

        if (results.length === 0) {
          el.locationSearchResults.innerHTML = `
            <div style="padding:14px; text-align:center; color:#5B616E; font-size:12px;">
              <div style="color:#ef4444; font-weight:600; margin-bottom:4px;">검색 결과가 없어요.</div>
              <div>도로명 주소를 직접 입력창에 입력하실 수 있어요.</div>
            </div>
          `;
          return;
        }

        el.locationSearchResults.innerHTML = results.map(item => `
          <div class="loc-search-item" style="padding:8px 10px; border-radius:6px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1px solid #f1f5f9; transition:background 0.15s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
            <div style="flex:1; min-width:0;">
              <div style="font-weight:700; color:#14161A; font-size:13px; display:flex; align-items:center; gap:6px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${esc(item.name)}</span>
                <span style="font-size:12px; background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe; padding:1px 5px; border-radius:4px; font-weight:700;">${esc(item.provider)}</span>
              </div>
              <div style="font-size:12px; color:#5B616E; margin-top:2px;">${esc(item.address || '주소 정보 없음')}</div>
            </div>
            <button type="button" style="padding:4px 8px; font-size:12px; background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe; border-radius:4px; font-weight:700; cursor:pointer; flex-shrink:0;">선택</button>
          </div>
        `).join('');

        el.locationSearchResults.querySelectorAll('.loc-search-item').forEach((row, idx) => {
          row.addEventListener('click', () => {
            const selected = results[idx];
            if (selected) {
              el.formLocation.value = selected.name;
              if (el.formLocationAddress) el.formLocationAddress.value = selected.address;
              if (el.formLocationLat) el.formLocationLat.value = selected.lat || '';
              if (el.formLocationLng) el.formLocationLng.value = selected.lng || '';
            }
            el.locationSearchResults.style.display = 'none';
          });
        });
      };

      el.btnSearchLocation.addEventListener('click', doLocationSearch);
      el.formLocation.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          doLocationSearch();
        }
      });

      // 외부 클릭 시 검색 결과 닫기
      document.addEventListener('click', (e) => {
        if (el.locationSearchResults && el.btnSearchLocation && el.formLocation) {
          if (!el.formLocation.contains(e.target) && !el.btnSearchLocation.contains(e.target) && !el.locationSearchResults.contains(e.target)) {
            el.locationSearchResults.style.display = 'none';
          }
        }
      });
    }
  }

  // Run
  Admin.updateHeaderUserInfo();
  init();
});

// 11/24: 본사 등록 — 같은 날·같은 매니저(또는 아티스트)의 앞 일정이 있으면 출발 장소를 그 현장으로 채우고
//        '앞 일정에서 이어서' 안내를 보여 줌 (저장 시 departure.chained → 기상 단계 없음, 출발은 도착 시각 기준·앞 일정 끝 이후)
window.HQChain = {
  editId: '',
  // 같은 날 바로 앞 일정 (규칙을 거르기 전)
  raw() {
    const g = (id) => document.getElementById(id);
    const date = g('form-date')?.value, start = g('form-start-time')?.value;
    const managerId = g('form-manager')?.value || '', artistId = g('form-artist')?.value || '';
    if (!date || !start) return null;
    const list = (window.hqStore?.getSchedules?.() || []).filter(s => s && s.id !== this.editId && s.date === date
      && !['취소', 'cancelled'].includes(s.status) && s.location && s.startTime && s.endTime
      && s.endTime >= s.startTime && s.endTime <= start
      && ((managerId && s.managerId === managerId) || (artistId && artistId !== 'ALL' && (s.artistId === artistId || (Array.isArray(s.artistIds) && s.artistIds.includes(artistId))))));
    list.sort((a, b) => String(b.endTime).localeCompare(String(a.endTime)));
    return list[0] || null;
  },
  prev() {
    const p = this.raw();
    // 대표 결정(12-24): 바로 앞이 출국(비행기 탑승) 배웅이면 이어서 출발하지 않음 (매니저 앱과 같은 규칙)
    if (p && typeof isDepartureSchedule === 'function' && isDepartureSchedule(p)) return null;
    // 대표 결정(12-26): 국내선 탑승 다음 일정도 이어서 안 함 (매니저 앱과 같은 규칙)
    if (p && typeof isDomesticFlight === 'function' && isDomesticFlight(p)) return null;
    return p;
  },
  fill(keep = false) {
    const dep = document.getElementById('form-departure-place');
    if (!dep) return;
    const addr = document.getElementById('form-departure-address');
    let hint = document.getElementById('form-chain-hint');
    if (!hint) {
      hint = document.createElement('div'); hint.id = 'form-chain-hint';
      hint.style.cssText = 'display:none; margin-top:6px; font-size:12.5px; font-weight:700; color:#3B45C4;';
      (dep.parentElement || dep).insertAdjacentElement('afterend', hint);
    }
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const show = (html) => { hint.style.display = html ? 'block' : 'none'; hint.innerHTML = html || ''; };
    const clearAuto = () => { if (['1', 'flight', 'pick'].includes(dep.dataset.auto)) { dep.value = ''; if (addr) addr.value = ''; dep.dataset.auto = ''; } };
    const raw = this.raw(), p = this.prev();
    // 대표 결정(12-26): 앞 일정이 국내선 탑승이면 출발지를 비우고 현지 출발지를 넣게
    if (!p && raw && typeof isDomesticFlight === 'function' && isDomesticFlight(raw)) {
      if (['1', 'pick'].includes(dep.dataset.auto)) { dep.value = ''; if (addr) addr.value = ''; }
      if (!dep.value.trim()) dep.dataset.auto = 'flight';
      show(`✈️ 앞 일정 '${esc(raw.title)}'(${esc(String(raw.startTime).slice(0, 5))})이 국내선 탑승이라 이어서 출발하지 않아요. 도착 공항·현지 숙소처럼 이 일정의 출발지를 넣어 주세요.`);
      return;
    }
    if (p) {
      // 대표 결정(12-26): 앞 일정과 4시간 넘게 떨어져 있으면 자동으로 채우지 않고 버튼으로 물어봄
      const toMin = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
      const gap = toMin(document.getElementById('form-start-time')?.value) - toMin(p.endTime);
      const longGap = Number.isFinite(gap) && gap >= 240;
      if (dep.dataset.auto === 'flight') { dep.value = ''; if (addr) addr.value = ''; dep.dataset.auto = ''; }
      if (keep || (!longGap && (dep.dataset.auto === '1' || !dep.value.trim()))) {
        dep.value = p.location; dep.dataset.auto = '1';
        if (addr) addr.value = p.locationAddress || p.location;
      } else if (longGap && dep.dataset.auto === '1' && dep.value === p.location) clearAuto();
      if (dep.value === p.location) show(`↪ 앞 일정 '${esc(p.title)}'(${esc(String(p.endTime).slice(0, 5))} 끝) 현장에서 이어서 출발해요 · 기상 단계는 빼요`);
      else if (longGap) show(`앞 일정 '${esc(p.title)}'(${esc(String(p.endTime).slice(0, 5))} 끝)에서 ${typeof fmtMinKo === 'function' ? fmtMinKo(gap) : gap + '분'} 떨어져 있어요. 그 사이 숙소에 다녀오면 출발 장소를 따로 넣어 주세요.
        <button type="button" onclick="HQChain.apply()" style="margin-left:6px; min-height:30px; padding:0 10px; border:1px solid #3B45C4; border-radius:8px; background:#fff; color:#3B45C4; font-size:12.5px; font-weight:800; cursor:pointer;">↪ '${esc(p.location)}'에서 바로 출발</button>`);
      else show('');
    } else {
      clearAuto();
      show('');
    }
  },
  apply() {
    const dep = document.getElementById('form-departure-place'), addr = document.getElementById('form-departure-address'), p = this.prev();
    if (!dep || !p) return;
    dep.value = p.location; dep.dataset.auto = 'pick';   // 버튼으로 고른 것 (4시간 넘어도 그대로 둠)
    if (addr) addr.value = p.locationAddress || p.location;
    try { addr && addr.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) { }
    this.fill();
  },
  bind() {
    ['form-date', 'form-manager', 'form-artist'].forEach(id => {
      const e = document.getElementById(id);
      if (e && !e.dataset.chainBound) { e.dataset.chainBound = '1'; e.addEventListener('change', () => this.fill()); }
    });
    const dep = document.getElementById('form-departure-place');
    if (dep && !dep.dataset.chainBound) { dep.dataset.chainBound = '1'; dep.addEventListener('input', () => { dep.dataset.auto = ''; this.fill(); }); }
  },
};

// 11/25: 본사가 앞 일정을 취소·삭제할 때, 그 현장에서 이어서 출발하던 일정(departure.chained)을 같이 정리
//        [사옥(또는 그날 원래 출발지)에서 출발로 바꾸기] / [출발지는 직접 정하기] / [돌아가기]
window.HQChainCancel = {
  dependents(id) {
    if (!id) return [];
    return (window.hqStore?.getSchedules?.() || []).filter(s => s && s.id !== id && s.departure && typeof s.departure === 'object'
      && s.departure.chained && s.departure.fromScheduleId === id && !['취소', 'cancelled'].includes(s.status))
      .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.startTime || '').localeCompare(String(b.startTime || '')));
  },
  // 바꿔 넣을 출발지: ① 등록된 거점 중 사옥(type 'office', 이름에 '사옥'이 있으면 그것) ② 없으면 취소하는 일정의 그날 원래 출발지(이어서 출발이면 앞으로 거슬러)
  fallbackPlace(cur) {
    let places = [];
    try { places = (window.Admin && window.Admin.getPlaces ? window.Admin.getPlaces() : window.hqStore.getPlaces()) || []; } catch (e) { }
    const offices = places.filter(p => p && p.type === 'office' && String(p.name || '').trim());
    const o = offices.find(p => /사옥/.test(p.name)) || offices[0];
    if (o) return { place: o.name, address: o.address || o.name, label: /사옥/.test(o.name) ? '사옥' : o.name };
    const all = window.hqStore?.getSchedules?.() || [];
    let s = cur, guard = 0;
    while (s && s.departure && typeof s.departure === 'object' && s.departure.chained && guard++ < 10) s = all.find(x => x.id === s.departure.fromScheduleId);
    const d = s && s.departure;
    const place = d && typeof d === 'object' ? String(d.place || '').trim() : String(d || '').trim();
    if (place && !(d && typeof d === 'object' && d.chained)) return { place, address: (typeof d === 'object' && d.address) || place, label: place };
    return null;
  },
  // 버튼에 넣을 짧은 이름 ('SBS 파워FM 라디오 생방송' → '라디오')
  shortName(title) {
    const t = String(title || '').trim();
    if (t.length <= 8) return t || '다음 일정';
    const kw = ['라디오', '팬미팅', '팬사인회', '사인회', '쇼케이스', '콘서트', '공연', '시상식', '화보', '광고', '뮤직비디오', '인터뷰', '리허설', '녹화', '촬영', '생방송', '행사', '미팅'];
    return kw.find(k => t.includes(k)) || (t.slice(0, 8).trim() + '…');
  },
  josa(word, a, b) {
    const c = String(word || '').replace(/[…\s'")\]>]+$/, '').slice(-1).charCodeAt(0);
    if (!(c >= 0xAC00 && c <= 0xD7A3)) return word + b;
    return word + ((c - 0xAC00) % 28 ? a : b);
  },
  /** 묻기. verb: '취소' | '삭제'. 이어지는 일정이 없으면 { action:'none' } */
  async ask(cur, verb = '취소') {
    const deps = this.dependents(cur && cur.id);
    if (!deps.length) return { action: 'none', deps };
    const fb = this.fallbackPlace(cur);
    const who = deps.length === 1 ? this.josa(this.shortName(deps[0].title), '은', '는') : `이어지는 ${deps.length}개 일정은`;
    const whoPlain = deps.length === 1 ? this.shortName(deps[0].title) : `이어지는 ${deps.length}개 일정`;
    const buttons = [];
    if (fb) buttons.push({ label: `${verb}하고, ${who} ${fb.label}에서 출발로 바꾸기`, value: 'repoint', kind: 'ok' });
    buttons.push({ label: `${verb}하고, ${whoPlain} 출발지는 직접 정하기`, value: 'manual', kind: fb ? 'line' : 'ok' });
    buttons.push({ label: '돌아가기', value: 'back', kind: 'plain' });
    const action = await Ask.choose({
      title: `'${cur.title || '일정'}'${this.josa(cur.title || '일정', '을', '를').slice(String(cur.title || '일정').length)} ${verb}할까요?`,
      desc: `이 현장에서 이어서 출발하는 일정이 ${deps.length}개 있어요.`,
      notes: deps.map(d => ({ head: `${String(d.startTime || '').slice(0, 5)} ${d.title || ''}`, sub: `지금: ${d.departure.place || cur.location || '앞 일정 현장'}에서 출발 · 기상 단계 없음` })),
      buttons,
    });
    return { action: action || 'back', deps, fb };
  },
  /** 이어지는 일정들의 출발지를 바꾸고 동선을 다시 계산 (기상 단계가 다시 들어감) */
  async repoint(deps, fb, cur, verb = '취소') {
    const who = (localStorage.getItem('admin_bp_user_name') || localStorage.getItem('bp_user_name') || '본사') + ' (본사)';
    let n = 0;
    for (const d of deps) {
      const before = JSON.parse(JSON.stringify(d));
      const next = JSON.parse(JSON.stringify(d));
      next.departure = { place: fb.place, address: fb.address || fb.place };
      delete next.chainLateMin;
      try { window.hqStore._previewTL = null; } catch (e) { }   // 등록창 미리보기 동선을 다시 쓰지 않게
      try {
        await window.hqStore.saveSchedule(next);
        n++;
      } catch (e) { if (e && e.localSaved) n++; else { console.warn('이어지는 일정 출발지 변경 실패', e); continue; } }
      try { await window.hqStore.addStatusLog(next.id, { label: `[일정 수정] 앞 일정 '${cur.title || ''}' ${verb} · 출발지 ${before.departure.place || '앞 일정 현장'} → ${fb.place}`, managerName: who }); } catch (e) { }
      try { if (window.ScheduleNotify) window.ScheduleNotify.afterSave(before, next).catch(() => { }); } catch (e) { }
    }
    return n;
  },
  /** 11/27: 앞 일정(cur)의 끝 시각이 바뀌었을 때, 이어서 출발하는 일정들의 동선을 다시 계산하고 본사에 알릴 글을 돌려줌 (없으면 '')
   *  출발 = max(계산 출발, 앞 일정 끝) 규칙(holdChainDepart)이 새 끝 시각으로 다시 적용됨 */
  async refollow(cur, prevEnd) {
    const deps = this.dependents(cur && cur.id);
    if (!deps.length) return '';
    const who = (localStorage.getItem('admin_bp_user_name') || localStorage.getItem('bp_user_name') || '본사') + ' (본사)';
    const depOf = (tl) => (Array.isArray(tl) ? tl : []).find(x => x && /^\[(픽업|현장 이동)/.test(String(x.label || '')));
    const lines = []; let anyLate = false;
    for (const d of deps) {
      const before = JSON.parse(JSON.stringify(d));
      const next = JSON.parse(JSON.stringify(d));
      delete next.chainLateMin;
      // 12/29: '이어서 출발'은 앞 일정 현장에서 나가는 것 → 앞 일정 장소가 바뀌었으면 출발지도 새 장소로
      const curPlace = String((cur && cur.location) || '').trim();
      let moved = '';
      if (curPlace && next.departure && typeof next.departure === 'object'
        && (String(next.departure.place || '') !== curPlace || String(next.departure.address || '') !== String(cur.locationAddress || curPlace))) {
        moved = `${next.departure.place || '-'}→${curPlace}`;
        next.departure = { ...next.departure, place: curPlace, address: cur.locationAddress || curPlace };
      }
      try { window.hqStore._previewTL = null; } catch (e) { }
      try { await window.hqStore.saveSchedule(next); } catch (e) { if (!(e && e.localSaved)) { console.warn('이어지는 일정 다시 계산 실패', e); continue; } }
      const saved = (window.hqStore.getSchedules() || []).find(x => x.id === d.id) || next;
      const o = depOf(before.timeline), n = depOf(saved.timeline);
      const ot = o ? String(o.time || '').slice(0, 5) : '', nt = n ? String(n.time || '').slice(0, 5) : '';
      const late = /(\d+)분 늦음/.exec(String((n && n.desc) || ''));
      if (late) anyLate = true;
      if (ot === nt && !late && !moved) continue;
      const endPart = String(prevEnd || '').slice(0, 5) !== String(cur.endTime || '').slice(0, 5) ? ` 끝 ${prevEnd ? String(prevEnd).slice(0, 5) + '→' : ''}${String(cur.endTime || '').slice(0, 5)}` : '';
      try { await window.hqStore.addStatusLog(d.id, { label: `[일정 수정] 앞 일정 '${cur.title || ''}'${endPart}${moved ? ` 장소 ${moved}` : ''} · 출발 ${ot || '-'} → ${nt || '-'}`, managerName: who }); } catch (e) { }
      try { if (window.ScheduleNotify) window.ScheduleNotify.afterSave(before, saved).catch(() => { }); } catch (e) { }
      lines.push(`· ${String(d.startTime || '').slice(0, 5)} ${d.title || ''}: ${moved ? `출발지 ${moved} · ` : ''}출발 ${ot || '-'} → ${nt || '-'}${late ? ` (약 ${late[1]}분 늦게 도착)` : ''}`);
    }
    if (!lines.length) return '';
    return `${anyLate ? '⚠️' : '↪'} 이어서 출발하는 일정 ${lines.length}개의 동선을 다시 계산했어요.\n${lines.join('\n')}${anyLate ? '\n담당 매니저와 다음 현장에 늦는다고 알려 주세요.' : ''}`;
  },
  /** 직접 정하기: 첫 일정의 수정 창을 열고, 출발지 칸을 비워 둠 (이어서 출발 표시는 뺌) */
  openManual(deps) {
    const d = deps && deps[0];
    if (!d || typeof window.Admin?.openScheduleFormModal !== 'function') return;
    const copy = JSON.parse(JSON.stringify(d));
    copy.departure = { place: '', address: '' };
    window.Admin.openScheduleFormModal(null, copy);
    setTimeout(() => { try { const f = document.getElementById('form-departure-place'); f.scrollIntoView({ block: 'center' }); f.focus(); } catch (e) { } }, 300);
  },
};
