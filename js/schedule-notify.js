/* 본사가 일정을 만들거나 바꾸거나 지우면, 담당 매니저의 로드톡 1:1방으로 자동 알림(+푸시)을 보냅니다. */
(function () {
  'use strict';
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  // 바뀌면 알릴 항목 (이름은 알림 문구에 그대로 쓰임)
  const FIELDS = [
    ['date', '날짜'], ['startTime', '시작'], ['endTime', '종료'], ['location', '장소'],
    ['vehicleName', '차량'], ['title', '제목'], ['status', '상태'], ['contactName', '현장 담당자']
  ];

  const ACK_HINT = '👉 앱 홈에서 [확인했습니다]를 눌러 주세요';
  function dateLabel(s) {
    if (!s.date) return '';
    const d = new Date(s.date + 'T00:00:00');
    if (isNaN(d)) return s.date;
    return `${d.getMonth() + 1}/${d.getDate()}(${DAYS[d.getDay()]})`;
  }
  function when(s) { return [dateLabel(s), s.startTime ? s.startTime + (s.endTime ? '~' + s.endTime : '') : ''].filter(Boolean).join(' '); }
  function head(s) { return `${s.title || '일정'}${s.artistName ? ' (' + s.artistName + ')' : ''}`; }
  function startsWithin(s, hours) {
    if (!s.date || !s.startTime) return false;
    const t = new Date(`${s.date}T${s.startTime}:00`).getTime();
    const diff = t - Date.now();
    return !isNaN(t) && diff > -3600e3 && diff <= hours * 3600e3;
  }
  function norm(v) { return String(v ?? '').trim(); }
  // 실제로 바뀐 것만 잡는다: 차량은 ID로 비교(이름 표기 차이 무시), 비어 있는 상태값은 '변경 없음'으로 본다
  function same(k, prev, next) {
    if (k === 'vehicleName' && (prev?.vehicleId || next?.vehicleId)) return norm(prev?.vehicleId) === norm(next?.vehicleId);
    if (k === 'managerName' && (prev?.managerId || next?.managerId)) return norm(prev?.managerId) === norm(next?.managerId);
    if (k === 'status' && !norm(next?.[k])) return true;
    return norm(prev?.[k]) === norm(next?.[k]);
  }

  // 이전/이후 비교 → ['시작: 14:00 → 15:00', ...]
  function diff(prev, next) {
    const out = [];
    for (const [k, label] of FIELDS) {
      if (!same(k, prev, next)) out.push(`• ${label}: ${norm(prev[k]) || '없음'} → ${norm(next[k]) || '없음'}`);
    }
    return out;
  }
  function isMember(id) {
    if (!UUID.test(id || '')) return false;
    try { const m = (window.hqStore?.getManagers?.() || []).find(x => x.id === id); return !m || !['ceo', 'hq_admin'].includes(m.role); } catch (e) { return true; }
  }
  function myId() { return window.SupabaseClient?.currentUser?.id || ''; }

  // 결과: { ok:true } 또는 { ok:false, reason:'사유' }  (화면에 안내하기 위해 사유를 돌려준다)
  async function send(managerId, title, body, urgent) {
    if (!managerId) return { ok: false, reason: '담당 매니저가 지정되지 않았어요.' };
    if (!window.Chat || !window.Chat.available()) return { ok: false, reason: '서버에 연결되어 있지 않아요. 새로고침 후 다시 시도해 주세요.' };
    if (managerId === myId()) return { ok: false, reason: '담당자가 로그인한 본인이에요.' };
    if (!UUID.test(managerId)) return { ok: false, reason: '선택한 담당자는 서버 계정이 없어 알림을 보낼 수 없어요. (서버에서 만든 매니저를 선택하세요)' };
    if (!isMember(managerId)) return { ok: false, reason: '본사 계정에는 알림을 보내지 않아요.' };
    try { await window.Chat.sendNotice({ targetId: managerId, title, content: body, isUrgent: !!urgent }); return { ok: true }; }
    catch (e) { console.warn('일정 알림 전송 실패', e); return { ok: false, reason: e.message || '전송 오류' }; }
  }
  const note = (r) => r ? (r.ok ? '🔔 담당 매니저에게 알림을 보냈어요.' : '⚠️ 담당 매니저 알림을 보내지 못했어요: ' + r.reason) : null;

  // 아직 안 누른 첫 출발(픽업·현장 이동) — 저장된 동선(서버 기준) 우선
  function firstDep(tl) { return (Array.isArray(tl) ? tl : []).find(x => x && x.time && !x.done && !x.moving && /^\[(픽업|현장 이동)/.test(String(x.label || ''))); }
  function departChange(prev, next) {
    try {
      if (!prev || !next || prev.date !== next.date) return '';
      const saved = (window.hqStore?.getSchedules?.() || []).find(x => x.id === next.id);
      const a = firstDep(prev.timeline), b = firstDep((saved && saved.timeline) || next.timeline);
      if (!a || !b) return '';
      const ta = String(a.time).slice(0, 5), tb = String(b.time).slice(0, 5);
      if (ta === tb) return '';
      const where = String(b.label || '').replace(/^\[[^\]]+\]\s*/, '').replace(/\s*(픽업 및 출발|출발 및 이동|으로 출발|로 출발|출발)$/, '').replace(/\s*\([^()]*\d[^()]*\)/g, '').trim().slice(0, 16);
      return `🚗 출발 ${ta} → ${tb}${where ? ' · ' + where : ''}`;
    } catch (e) { return ''; }
  }
  // 비공개 일정은 알림 미리보기에 내용을 싣지 않는다
  function secretMsg(s, what) { return [`🔒 비공개 일정이 ${what}됐어요.`, '앱에서 일정을 확인해 주세요.']; }

  const ScheduleNotify = {
    diff, when, departChange,
    // 저장 직후: prev(이전 값, 새 일정이면 null), next(저장한 값)
    async afterSave(prev, next) {
      try {
        const urgent = startsWithin(next, 3);
        const newMgr = next.managerId, oldMgr = prev?.managerId;
        const secret = !!next.isSecret;
        if (!prev || (oldMgr !== newMgr)) {      // 새 일정이거나 담당이 바뀜 → 새 담당에게 "새 일정"
          const lines = secret ? secretMsg(next, '배정') : [when(next) + (next.location ? ' · ' + next.location : ''), next.vehicleName ? '차량: ' + next.vehicleName : '', next.notes ? '메모: ' + String(next.notes).slice(0, 80) : ''].filter(Boolean);
          const r = await send(newMgr, '📅 새 일정 배정 · ' + (secret ? '비공개' : head(next)), lines.concat([ACK_HINT]).join('\n'), urgent);
          if (prev && oldMgr && oldMgr !== newMgr) {  // 이전 담당에게 "해제"
            await send(oldMgr, '📅 일정 담당 해제 · ' + (prev.isSecret ? '비공개' : head(prev)), prev.isSecret ? '비공개 일정 담당에서 제외됐어요.' : `${when(prev)} 일정은 다른 매니저가 담당해요.`, false);
          }
          return note(r);
        }
        const changes = diff(prev, next);
        if (!changes.length) return null;
        const isCx = v => ['취소', 'cancelled'].includes(norm(v));
        const canceled = isCx(next.status) && !isCx(prev.status);
        // 12-19 (12/18 점검): 아직 남은 출발 시각이 바뀌었으면 잠금화면에 보이는 첫 줄에 '🚗 출발 09:20 → 08:50 · 현장(…)으로'
        //   (운전 중 매니저가 알림을 열지 않고도 몇 시에 나가야 하는지 앎 · 이미 누른 출발은 빼고 다음 출발만)
        const depLine = (!canceled && !secret) ? departChange(prev, next) : '';
        const lines = secret ? secretMsg(next, canceled ? '취소' : '변경') : [depLine, when(next) + (next.location ? ' · ' + next.location : ''), ...changes].filter(Boolean);
        return note(await send(newMgr, (canceled ? '❌ 일정 취소 · ' : '📅 일정 변경 · ') + (secret ? '비공개' : head(next)), lines.concat([ACK_HINT]).join('\n'), urgent || canceled && startsWithin(next, 24)));
      } catch (e) { console.warn('일정 알림 오류', e); return '⚠️ 담당 매니저 알림을 보내지 못했어요: ' + (e.message || '오류'); }
    },
    // 삭제 직후
    async afterDelete(sch) {
      try {
        if (!sch) return null;
        const body = sch.isSecret ? '비공개 일정이 삭제됐어요.' : `${when(sch)}${sch.location ? ' · ' + sch.location : ''}\n이 일정은 삭제됐어요.`;
        return note(await send(sch.managerId, '❌ 일정 삭제 · ' + (sch.isSecret ? '비공개' : head(sch)), body, startsWithin(sch, 3)));
      } catch (e) { console.warn('일정 알림 오류', e); return '⚠️ 담당 매니저 알림을 보내지 못했어요: ' + (e.message || '오류'); }
    }
  };
  // 변경 이력용 비교 (알림 항목 + 담당 매니저)
  ScheduleNotify.historyDiff = function (prev, next) {
    const out = [];
    for (const [k, label] of FIELDS.concat([['managerName', '담당 매니저'], ['notes', '메모']])) {
      if (!same(k, prev, next)) out.push(k === 'notes' ? '메모 변경' : `${label} ${norm(prev?.[k]) || '없음'}→${norm(next?.[k]) || '없음'}`);
    }
    return out;
  };
  window.ScheduleNotify = ScheduleNotify;
})();
