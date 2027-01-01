// 01/02 정밀 점검: 아침 재계산(05:30)이 이미 지난 출발·기상을 고치지 않음 (실무 한 주 1/2 음악중심 드라이 리허설: 04:35 픽업 → 05:30에 '04:35→04:48'로 바뀌고 확인 요청)
import { retimeSchedule } from '../../supabase/functions/reminders/logic.ts';
const mk = (pick: string, shop: string, move: string, wake: string, start: string) => ({ id: 's1', start_time: start + ':00', location: 'MBC 상암 신사옥 공개홀 (서울 마포구 성암로 267)',
  departure_info: { place: '루나스 숙소', address: '서울 용산구 독서당로 111' }, shop_info: { needed: true, name: '루체', address: '서울 강남구 압구정로 1', durationMin: 90 },
  timeline_items: [
    { time: wake, label: '[기상·준비] 기상 및 외출 준비', desc: '첫 출발 60분 전' },
    { time: pick, label: '[픽업 출발] 숙소 픽업 및 출발', desc: '이동 약 25분 + 버퍼 10분 배정' },
    { time: shop, label: '[헤어·메이크업] 루체 도착 및 스타일링', desc: '' },
    { time: move, label: '[현장 이동] 현장으로 출발', desc: '이동 약 38분 + 버퍼 10분 배정' },
    { time: start, label: '[메인 일정] 드라이 리허설', desc: '10분 전(' + start + ') 현장 도착' },
    { time: '08:30', label: '[현장 철수] 같은 장소에서 다음 일정 대기', desc: '' }] });
const route = async (svc: string, p: any) => {
  if (svc.startsWith('kakao')) return { documents: [{ x: '127.0', y: '37.5' }] };
  if (svc === 'tmap_route_at') return { features: [{ properties: { totalTime: 48 * 60 } }] };   // 느려짐
  return null;
};
const R: any = {};
// ① 새벽 샵 경유: 픽업 04:35가 이미 지난 05:30 → 손대지 않음
R.pastPick = await retimeSchedule(route, mk('04:35', '05:10', '06:40', '03:35', '07:30'), '2027-01-02', 330);
// ② 첫 출발이 아직 앞(06:20)이지만 기상(05:20)은 지남 → 출발은 고치고 기상은 그대로
const r2: any = await retimeSchedule(route, mk('06:20', '06:55', '08:25', '05:20', '09:30'), '2027-01-02', 330);
R.futurePick = r2 && r2.timeline ? r2.timeline[1].time !== '06:20' : false;
R.wakeKept = r2 && r2.timeline ? r2.timeline[0].time === '05:20' && !r2.changes.some((c: string) => /기상/.test(c)) : false;
// ③ 시각을 안 넘기면(예전 호출) 예전처럼 계산
const r3: any = await retimeSchedule(route, mk('06:20', '06:55', '08:25', '05:20', '09:30'), '2027-01-02');
R.noNow = !!(r3 && r3.timeline && r3.changes.some((c: string) => /기상/.test(c)));
console.log(JSON.stringify({ pastPick: R.pastPick, futurePick: R.futurePick, wakeKept: R.wakeKept, noNow: R.noNow }));
