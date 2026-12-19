// 12/19 (12/18 실사용 점검 · 대표 결정 ③): 이동 중인데 도착 목표 15분 전이면 매니저, 목표 10분 넘게 지나면 본사에 알림
import { run } from '../../supabase/functions/reminders/logic.ts';
const mk = (logs: any[] = []) => ([{ id: 'mv-1', title: '가요대전 리허설', date: '2026-12-24', start_time: '14:00:00', location: '킨텍스 제2전시장 (경기 고양시 일산서구 킨텍스로 217-59)', manager_id: 'm1', is_secret: false, status: 'scheduled', status_logs: logs,
  departure_info: { place: 'SBS 목동 사옥', chained: true }, shop_info: { needed: false },
  timeline_items: [
    { time: '12:31', label: '[현장 이동] SBS 목동 사옥 출발 및 이동', desc: '이동 약 69분 + 버퍼 10분', done: false, moving: true },
    { time: '14:00', label: '[메인 일정] 가요대전 리허설', desc: '장소 / 10분 전(13:50) 현장 도착 완료 후 정시 시작', done: false },
    { time: '16:00', label: '[현장 철수] 같은 장소에서 다음 일정 대기', desc: '', done: false }],
  artists: { name: '에이펙스' }, vehicles: null, profiles: { name: '김태현 매니저', company_id: 'co' } }]);
let rows = mk();
const logged = new Set<string>(); const sent: any[] = [];
const db: any = { from(t: string) {
  const q: any = { select() { return q; }, in() { return q; }, not() { return q; }, eq() { return q; }, update() { return q; },
    insert(r: any) { if (logged.has(r.key)) return Promise.resolve({ error: { code: '23505' } }); logged.add(r.key); return Promise.resolve({ error: null }); },
    delete() { return { in: () => Promise.resolve({}) }; },
    then(res: any) {
      if (t === 'schedules') return res({ data: rows, error: null });
      if (t === 'push_subscriptions') return res({ data: [{ id: 'p', endpoint: 'e', p256dh: 'k', auth: 'a' }] });
      if (t === 'profiles') return res({ data: [{ id: 'ceo' }] });
      return res({ data: [] });
    } };
  return q; } };
const send = async (_s: any, p: string) => { sent.push(JSON.parse(p)); };
const T = (s: string) => Date.parse(s + '+09:00');
const r1 = await run(db, send, T('2026-12-24T13:20:00'));      // 목표 13:50까지 30분 → 아직 아님
const r2 = await run(db, send, T('2026-12-24T13:36:00'));      // 14분 전 → 매니저
const r3 = await run(db, send, T('2026-12-24T13:41:00'));      // 같은 알림은 한 번만
const r4 = await run(db, send, T('2026-12-24T14:02:00'));      // 12분 지남 → 본사
const r5 = await run(db, send, T('2026-12-24T14:07:00'));      // 한 번만
rows = mk([{ date: '2026-12-24', label: '[지연 예상] 약 16분 · 도착 예상 14:05 (목표 13:50)' }]); logged.clear();
const r6 = await run(db, send, T('2026-12-24T14:02:00'));      // 매니저가 이미 지연 보고 → 본사 알림 없음
console.log(JSON.stringify({ before: r1.moving, soon: r2.moving, again: r3.moving, hq: r4.movingLate, hqAgain: r5.movingLate, reported: r6.movingLate }));
for (const s of sent) console.log(' >', s.title, '|', String(s.body).replace(/\n/g, ' / '), '|', s.url);
