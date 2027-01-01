#!/usr/bin/env node
/*
 * 로드플래너 자동 점검 — 한 번에 실행
 *   node tests/run.cjs            전체
 *   node tests/run.cjs sync ack   이름에 해당 글자가 들어간 것만
 *
 * - 화면 테스트(tests/web): 내장 브라우저(Playwright)로 실제 화면 코드를 실행 (서버는 가짜로 대신함)
 * - 서버 테스트(tests/server): 서버 함수 로직(예약 알림·경로 함수)을 가짜 DB로 실행
 * - 마지막에 패키징 검사(비밀키·문법·링크)
 * 127.0.0.1 주소 = 개발 모드(예시 자료 허용), 0.0.0.0 주소 = 운영과 같은 모드
 */
// 시험은 한국 시간 기준 (TZ 없이 돌려도 같게) — 아래 자식 프로세스에도 env 로 같이 넘어감
process.env.TZ = process.env.TZ || 'Asia/Seoul';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const TESTS = [
  // [이름, 파일, 실행 인자, 반드시 나와야 하는 결과들]
  ['매니저 앱 화면·XSS', 'web/app-xss-test.cjs', ['$DEMO', 'src'], [/page errors: 0/]],
  ['본사 화면·XSS', 'web/admin-xss-test.cjs', ['$DEMO', 'src'], [/"xss":0/, /"pageErrors":0/]],
  ['로그인 (매니저)', 'web/login-test.cjs', [], [/"role":"manager","screen":"screen-home"/]],
  ['서버 기준 동기화 (sync)', 'web/sot-test.cjs', [], [/"addFailThrew": true/, /"afterFail": "art_kjm_1"/, /"remoteDelete": 0/, /"eventsWhenUnchanged": \[\]/, /"backup": "거절될 일정,옛 자료"/]],
  ['확인했습니다 (ack)', 'web/ack-test.cjs', [], [/"before":1/, /"after":0/]],
  ['자동 길안내 (?go=next)', 'web/autonav-test.cjs', [], [/navs \["서울 강남구 압구정로79길 19"\]/, /profileRow true/]],
  ['출발 15분 전 화면 알림', 'web/dep-alert-test.cjs', [], [/13분 뒤 출발/, /"fireAt"/, /"🚗 다음 일정 · 11:25 출발 next-X-1 true"\n \]/, /"cleared": 0/]],
  ['이동 중 지연 예상', 'web/delay-test.cjs', [], [/지연 예상 약 15분/, /"log": "\[지연 예상\]/]],
  ['길안내 좌표 (이름+주소)', 'web/nav-fix-test.cjs', [], [/tmap:\/\/route\?goalname=/, /kakaomap:\/\/route\?ep=/, /goalname=%EA%B0%95%EB%82%A8%EC%95%84%EB%A5%B4%EB%88%84%EB%B3%B4%EC%94%A8%ED%8B%B0&goalx=127.0281&goaly=37.4934/]],
  ['그날 교통 예측 동선', 'web/tm-test.cjs', [], [/그날 교통 예측/, /현재 교통 기준/]],
  ['완료 단계 접기', 'web/fold-test.cjs', [], [/완료된 단계 2개/]],
  ['현장 메모', 'web/venue-test.cjs', [], [/현장 메모 2/, /지하 2층 B구역 주차/]],
  ['예약 알림 (출발·밤 요약·본사 알림 끄기)', 'server/rem-test.mts', [], [/13분 뒤 출발/, /매니저 확인 대기 1건 · 담당 미지정 1건/, /개인유료일정/, /개인무료일정/, /prefOff hq: 0 mgr: [1-9]/, /pre: 3 3 🚗 다음 일정 · 10:55 출발 next-s1-0 true/, /sameTag: true/, /변경 확인 대기 1건 · 앱에서 \[모두 확인했습니다\] 한 번이면 끝/]],
  ['이동 시간 학습·문자 초안·반복 날짜 (계산)', 'server/learn-test.cjs', [], [/samples: 5/, /pm: \{"avg":75,"n":3,"slot":"퇴근 시간대","all":5\}/, /none: null/, /late: 김지훈 PD님, 안녕하세요\. 루나스 김태현 매니저입니다\. \/ 교통 상황으로 KBS 신관 도착이 약 15분/, /15:00 시작으로 변경/, /title: 루나스 김태현 본부장입니다\. 매니저입니다\./, /sms:01012345678&body=.*sms:01012345678\?body=a/, /weekdays: 2026-11-13,2026-11-16,2026-11-17,2026-11-18/, /monthly31: 2027-01-31,2027-03-31,2027-05-31/, /later: b$/m]],
  ['CEO플래너 기능 (학습 표시·반복 등록/같이 수정·삭제·문자 초안·조정 요청·모두 확인)', 'web/ceo-features-test.cjs', ['$DEMO'], [/"learn":"📊 실제 기록 · 출발지 → 현장 평균 75분 \(퇴근 시간대 3번\) · 계획\(52분\)보다 23분 더/, /"rep":\{"n":3,"dates":"[^"]+","oneSeries":true,"idx":"0,1,2","tl":true\}/, /"prop":\{"msg":"🔁 이후 반복 일정 2건도 같이 바꿨어요\.","after":"20:00,20:00,20:00"\}/, /"del":\{"msg":"🔁 이후 반복 일정 1건도 지웠어요\.","left":1\}/, /"draft":\{"ok":true,"text":"김지훈 PD님.*15:00 시작으로 변경.*","none":false,"noPhone":false\}/, /"todo":\{"shown":true,"act":"확인했어요","stage":"seen"\}/, /"card":"⚠️ 일정이 30분 겹쳐요 루나스 라디오 생방송 ~14:00 끝 루나스 팬사인회 13:30 출발 본사에 조정 요청","asked":"asked","askedCard":true,"seenCard":true,"doneCard":true,"ackBefore":2,"ackBtn":true,"ackAfter":0/, /"on":"15분 늦어요"/, /"sms":true/, /errs \[\]/]],
  ['아침 재계산·출발 지연', 'server/rem2-test.mts', [], [/retimed: 1/, /late: 1/, /출발 지연 7분/]],
  ['결제 서버 확인·알림 안내 (화면)', 'web/billing-test.cjs', [], [/"ui":\{"before":true,"after":false,"total":"132,000원","btn":"월 132,000원 결제하기"\}/, /"amount":120000/, /"tampered":"blocked"/, /"ok":"success"/, /"noAuto":true/, /"pro":\{"total":"20,000원","tabs":"none","note":true\}/, /"shown":true,"afterOn":true,"nativeHidden":true/]],
  ['결제 서버 로직 (금액 조작·권한)', 'server/pay-test.mts', [], [/"mgrBlocked":"FORBIDDEN"/, /"tamper":"AMOUNT_MISMATCH"/, /"otherUser":"ORDER_NOT_FOUND"/, /"slots":2/, /"rejected":"REJECT_CARD_COMPANY"/, /"companyMgrPro":"FORBIDDEN"/, /"indieAmount":20000/, /"indieRowCompany":null/, /"indieStatus":true/, /"indieStd":"FORBIDDEN"/, /"vat":"140000\/14000\/154000"/, /"belowUsed":"SLOTS_BELOW_USED 매니저가 3명 등록돼 있어요. 1자리를/, /"orderIdFmt":true/, /"prepared":154000/, /"prorateQuote":"prorate\/1\/10\/30\/6660\/666\/7326\/176000"/, /"prorateDone":"prorate\/3\/true"/, /"renewKind":"month\/176000"/, /"stale":"STALE_ORDER\/false"/, /"reducePay":"REDUCE_NO_PAYMENT"/, /"reduce":"reduce\/0\/1\/132000\/2\/1\/SLOTS_BELOW_USED\/"/, /"addClearsReduce":true/, /"free":"FREE_PERIOD,FREE_PERIOD,FREE_PERIOD,FREE_PERIOD\/false\/FAILED\/true\/true\/52\/true"/, /"openPromo":false/]],
  ['자정 넘는 일정 (전날 픽업·순서)', 'web/midnight-test.cjs', [], [/"depart0030":"23:35"/, /"inferred":"-1,-1,-1,0,0"/, /"order":"19:35 20:00 22:00 01:00 03:00"/, /"badge":3/]],   // 새벽 출국은 2시간30분 전 공항 도착 (11/17)
  ['자정 넘는 일정 (서버 알림 날짜)', 'server/midnight-rem-test.mts', [], [/"offs":\[-1,-1,0,0,0\]/, /"late":\[0,1\]/]],
  ['앱 스케줄 등록 (출발지·매니저·연타·겹침·결제 주소)', 'web/register-test.cjs', [], [/"mgrDefault":"me-uuid"/, /"shopDefault":""/, /"autoEnd":"12:30"/, /"savedCount":1/, /"departure":"출발지 미정"/, /"shop":false/, /겹치는 일정/, /"company":"100%엔터","qmarks":1,"phone":""/]],
  ['기상·준비는 하루 한 번', 'web/wake-multi-test.cjs', [], [/"wakeCount":1/, /"firstTitle":"\[기상/]],
  ['제목에 헤어·메이크업·스타일링이 있어도 메인 일정 단계가 보임 (12-02 R22)', 'web/shop-title-test.cjs', [], [/"mains":"루나스 헤어·메이크업,화보 스타일링 미팅,드라마 촬영"/]],
  ['날짜별 버튼·지난 일정 회색 (미래 잠금·지난 날 완료만)', 'web/dayguard-test.cjs', [], [/"F":\{"move":0,"wait":true,"now":true,"pastBanner":false,"gray":0,"staleDone":false\}/, /"P":\{"move":0,"wait":false,"now":false,"pastBanner":true,"gray":2/, /"T":\{"move":0,"wait":false,"now":true,"pastBanner":false,"gray":0/, /그날이 아니에요/, /완료\]만/]],
  ['로드톡: 종 → 공지(본사 긴급 공지 포함), 아래 로드톡 → 대화', 'web/talk-tab-test.cjs', ['$DEMO'], [/bottom: 대화/, /bell: 공지 \| .*테스트 긴급/, /errors: 0/]],
  ['로드톡 공지|대화 화면 → 대화방 열기·나가기 (아래 메뉴·닫기)', 'web/chat-exit-test.cjs', ['$DEMO'], [/"talkScreen":"공지대화","rooms":2/, /"backClose":true\} errs \[\]/, /"open":true,"navVisible":true,"chatAboveNav":true,"noSideScroll":true,"closeBtn":"[^"]*","closedByHome":true,"toggleClose":true,"direct":".*?all.*?","backToTalk":true/]],
  ['로그아웃: 앞사람 집·회사·샵 주소·퇴근 기록을 지움 (같은 폰 다른 계정)', 'web/logout-clear-test.cjs', ['$DEMO'], [/"loggedOut":true,"left":\[\],"homeInState":false/, /errs \[\]/]],
  ['위 막대 이름·회사 줄 (겹침 없음) · 로그아웃은 내 정보에서', 'web/header-user-test.cjs', ['$DEMO'], [/"i14":\{"name":"박진우 팀장님 · KJM 엔터테인먼트 · 본사 연결됨","noLogoutInHeader":true,"fits":true,"noHScroll":true\}/, /"loggedOut":true/, /"se":\{"name":"박진우 팀장님 · KJM 엔터테인먼트 · 본사 연결됨","noLogoutInHeader":true,"fits":true,"noHScroll":true\}/, /errs \[\]/]],
  ['본사 창이 떠 있을 때 뒤 화면 안 움직임', 'web/modal-scroll-test.cjs', ['$DEMO'], [/"open":true,"bgStill":true,"modalScrolls":true,"unlockedAfterClose":true\} errs \[\]/]],
  ['로그아웃: 회사 일정 사본(HQ_)도 지움 · 못 보낸 변경 있으면 먼저 물어봄 (12/04 점검 3번)', 'web/logout-company-copy-test.cjs', ['$DEMO'], [/"seedPending":1,"before":true,"warn":true,"cancel":\{"stillIn":true,"loggedIn":true,"kept":true\},"after":\{"loggedOut":true,"hqLeft":\[\],"bpSchedules":null\}/, /errs \[\]/]],
  ['등록 창 장소 검색 (행사장·출발지)', 'web/place-suggest-test.cjs', ['$DEMO'], [/"listShown":true,"filled":"SBS프리즘타워\|서울 마포구 상암산로 82","closed":true,"dep":"SBS프리즘타워 \(서울 마포구 상암산로 82\)","empty":true,"calls":true,"enterSearch":true,"enterPick":true,"enterOther":true\} errs \[\]/]],
  ['위치 동의 (동의 전 위치 안 읽음 · 긴급 지원 위치 버튼 · 동의 화면 · 철회 · 내 정보 · 약관/방침)', 'web/location-test.cjs', ['$DEMO'], [/"before":\{"geo":0,"btn":true/, /"after":\{"state":"yes","geo":true,"gps":true/, /"withdrawn":\{"pos":true,"geo":true,"btn":true\}/, /"privacy":\{"loc":true,"old":false,"anth":true\}\} errs \[\]/]],
  ['광고 (무료 개인 매니저만 띠·전면 광고, 회사·유료는 없음)', 'web/ads-test.cjs', ['$DEMO'], [/"company":\{"bar":false,"full":false\}/, /"free":\{"bar":true,"tag":"광고","above":true\}/, /"closable":true,"capped":true,"paid":\{"bar":false,"full":false\}\} errs \[\]/]],
  ['차량관리 (개인: 아래 메뉴 · 차량 등록 무료 · 경비 기록 유료 · 회사는 정비 항목 숨김)', 'web/vehicle-test.cjs', ['$DEMO'], [/"navOrder":"home,artists,ai,vehicle,profile","free":\{"screen":"vehicle","active":true,"empty":true,"locked":true\}/, /"title":"카니발 · 12가 3456","call":"tel:15885114","fuel":true/, /"formCat":"fuel\|8","cost":\{"screen":"vehicle","total":"70,000원","items":1,"tools":true,"month":true\},"expOpen":"vehicle","companyCats":true\} errs \[\]/]],
  ['본사 일정 등록창 (왼쪽 입력만 휠로 움직임 · 동선과 저장 버튼은 오른쪽 맨 아래 고정)', 'web/hq-route-scroll-test.cjs', ['$DEMO'], [/"btnY0":880,"formScrolled":true,"sideTop":(9[0-9]|100),"btnBottom":880,"vh":900,"oldBtnHidden":true\} \[\]/]],
  ['본사 일정 등록창 옆 동선 (실제 교통 계산 · 오른쪽 등록 버튼 · 저장 때 같은 동선 재사용)', 'web/hq-route-side-test.cjs', ['$DEMO'], [/"busy":"sr-basis busy"/, /"basis":"✓ [^"]*그날 교통 예측 기준/, /"calls":1/, /"saved":\{"ok":true,"move":"이동 약 52분[^"]*","extraCalls":0,"closed":true\}\} \[\]/]],
  ['12/22 정밀 점검: 샵을 거쳐 이어서 출발하는 일정도 앞 일정 끝 전에는 출발 안 함 (늦으면 몇 분 늦음 안내)', 'web/qa-1222-test.cjs', ['$DEMO'], [/"asyncDep":"11:00","asyncAfterPrev":true,"asyncShopAfter":true,"asyncLate":true,"syncDep":"11:00","syncLate":true,"soloBefore":true,"soloNoNote":true\} errs \[\]/]],
  ['12/17 점검: 지금 할 일 이동 단계는 다음에 누를 버튼만 파랗게 (출발 전 [출발] · 이동중 [도착])', 'web/nowcard-next-btn-1217-test.cjs', ['$DEMO'], [/"before":"출발\*,도착"/, /"moving":"● 이동중,도착\*"/, /errs \[\]/]],
  ['본사 웹 시안 (오늘 현황·월간 3줄·보기 탭·오른쪽 패널·동선 미리보기·공지 미리보기·지연 기준)', 'web/hq-v2-test.cjs', ['$DEMO'], [/"todayDefault":true/, /"kpi":\{"n":6,"first":"지연 · 미확인","hot":true,"sub":true\},"month":\{"rows":3,"more":"\+\d개 더","legend":true\},"sideStatus":true/, /"views":\{"week":true,"gantt":true,"kanban":true,"map":true,"analytics":true\}/, /"newPanel":\{"right":true,"tall":true,"preview":true,"side":true\},"notice":\{"card":true,"urgent":true,"noXss":true,"btn":"\d+명에게 긴급 발송"\}/, /"artists":\{"rows":\d+,"search":true,"title":"소속 아티스트 관리"\},"artistSearch":1,"artistDel":true,"vehicles":\{"sum":3,"rows":\d+\},"expenses":\{"pend":1,"done":1,"noXss":true\},"chips":\{"n":\d+,"synced":true\},"talk":\{"panel":true,"notice":true,"late":true\},"mgrChips":true/, /"push":true\},"saved":"30"\} errs \[\]/]],
  ['경비 기록 (앱 등록·합계·복사·삭제·개인 잠금 / 본사 정산)', 'web/expenses-test.cjs', ['$DEMO'], [/"screen":"0원","enterKeepsOpen":true,"total":"55,000원"/, /"noXss":true,"copy":true,"afterDelete":"3,000원","fromSchedule":true,"indieLocked":true/, /"hq":\{"open":true,"total":true,"rows":3,"noXss":true\},"hqFilter":"2 true","hqClosed":true\} errs \[\]/]],
  ['긴급 지원 전체 화면 (상황 고르고 두 번 눌러 보내기·위치·시각 첨부)', 'web/sos-test.cjs', ['$DEMO'], [/"screen":true,"idle":"보낼 내용을 골라 주세요","noSendWithoutType":true,"confirm":"한 번 더 누르면 보내져요\|0"/, /"urgent":true,"hasTime":true,"hasGps":true,"hasMemo":true/, /"links":"tel:119,tel:112","noHScroll":true\} errs \[\]/]],
  ['로드톡 공지 탭 (긴급 맨 위·확인했어요·N명 중 M명 확인)', 'web/talk-test.cjs', ['$DEMO'], [/"first":\{"urgent":true,"title":"해외 투어 의전 동선 지침","tag":"긴급 · 확인 필요","count":"본사 총괄 · 3명 중 1명 확인"\},"noXss":true,"badge":"2"/, /"after":\{"need":0,"acked":"확인함","count":"본사 총괄 · 3명 중 2명 확인/, /errs \[\]/]],
  ['로드비서 답변 신고 (AI 답변에만 버튼·이유 적고 저장·신고함 표시·두 번 안 됨)', 'web/ai-report-test.cjs', ['$DEMO'], [/"welcomeBtn":0/, /"btn":"신고"/, /"title":"이 답변을 신고할까요\?"/, /"saved":\{"t":"rp_ai_reports","reason":"틀린 정보예요","question":"내일 일정 알려줘","answer":"내일은 일정이 없어요\."\}/, /"after":\{"btn":"신고함","toast":"신고했어요\. 고맙습니다\."\}/, /"again":"이미 신고한 답변이에요\."\} errs \[\]/]],
  ['11/17 아침 점검 고친 것 (출국 2시간30분 전 공항·바뀐 시간·우천 취소로 남기기·경비 음수·긴급 보고·로그인 빈칸·로드비서 안내·본사 알림 상자)', 'web/morning-fix-test.cjs', ['$DEMO'], [/"loginEmpty":"이메일을 입력해 주세요\.\|shown"/, /"r7":\{"overseas":"150@04:30","airportWord":"150@09:30","pickup":"10@11:50","normal":"10@13:50"\}/, /"r8":"바뀐 시간\\n기상 10:30 → 11:30\\n출발 11:30 → 12:30\\n시작 13:00 → 14:00\\n종료 19:00 → 20:00"/, /"r9":\{"status":"취소","note":true,"deleted":0,"inRoute":false,"inList":true/, /"r9revive":"예정"/, /"sos":"둘러보기에서는 본사로 보내지 않아요/, /"exp":\{"v":"5000","t":"금액은 0보다 큰/, /"ai":\{"disabled":false,"toasts":\["둘러보기에서는 AI를 쓸 수 없어요/, /"toastCss":true\} errs \[\]/]],
  ['11/18 점검: 해외 투어 분류 공항 여유(현지 공연장 보통 · 귀국편 150분) · 본사 내일 미배정에서 취소 일정 빼기', 'web/departure-kind-test.cjs', ['$DEMO'], [/"dome":"false@10"/, /"narita":"true@150"/, /"out":"true@150"/, /"pickup":"false@10"/, /"returnPickup":"false@10"/, /"gimpoIntl":"true@150"/, /"normal":"false@10"\} errs \[\]/, /unassigned-cancel: true/]],
  ['11/22 점검: 주소로 고른 장소 = 건물 (친 주소) · 등록 창 현장 메모', 'web/fix-1122-test.cjs', ['$DEMO'], [/"noAddrNoMemo":true/, /"filled":"문화콘텐츠센터 \(상암동 1605\)\|서울 마포구 매봉산로 31"/, /"memo":"[^"]*출연자 출입구 후문 · 지하 3층 주차/, /"dep":"문화콘텐츠센터 \(서울 마포구 매봉산로 31\)"/, /"split":"\{\\"name\\":\\"문화콘텐츠센터\\",\\"addr\\":\\"상암동 1605\\"\}"/, /errs \[\]/]],
  ['11/23 점검: 본사가 시각만 고쳐 저장해도 매니저 완료 표시 유지 · 다른 날로 옮기면 안 옮김', 'web/fix-1123-test.cjs', ['$DEMO'], [/"keep":"\[기상·준비\]\|true\|08:40\|10:30"/, /"moved":true/, /"otherDay":false/, /errs \[\]/]],
  ['11/27 점검 R19: 앞 일정 끝 시각을 늦추면 이어서 출발하는 일정 동선도 다시 계산 (출발 밀림·늦음 알림)', 'web/fix-1127-test.cjs', ['$DEMO'], [/"before":"16:05\|false","after":"16:30\|true"/, /끝 15:30→16:30 · 출발 16:05 → 16:30/, /이어서 출발하는 일정 1개의 동선을 다시 계산했어요/, /errs \[\]/]],
  ['11/24 점검: 차에 타면 자동 길안내가 안 누른 지난 단계 대신 지금 갈 현장으로', 'web/fix-1124-test.cjs', ['$DEMO'], [/"step":"15:20 현장 이동 → 올림픽공원[^"]*","sameAsHome":true,"shop":false/, /errs \[\]/]],
  ['12/07 실사용 점검 S1: 픽업 출발 뒤 본사가 시작을 당기면 확인 창·변경 기록에 남은 출발(샵→현장 이동)을 적음', 'web/fix-1207-test.cjs', ['$DEMO'], [/"ask":"매니저가 이미 픽업 출발 중이에요\. 출발 09:20→08:50로 당겨집니다\./, /"log":"\[일정 수정\] 시작 10:00→09:30 · 출발 09:20→08:50"/, /errs \[\]/]],
  ['11/23 점검 (2): 본사 변경 한 줄 띠·변경 확인 기록 · 30분 안 출발 카드 위 · 저장 전 경고 · 체험 모드 문구 · 매니저 확인 태그 · 공유 (출발·픽업 숨김·장소·메모)', 'web/fix-1123b-test.cjs', ['$DEMO'], [/"band":"본사 변경 08:42 · 시작 11:00→10:30 · 출발 09:32→09:02 확인","bandAboveNow":true,"nowKicker":"지금 할 일 · 현장 이동","nowTime":"09:02","fold":"기상·준비 08:00 · 지남 완료","wakeInList":false,"shareBtn":true,"log":"\[변경 확인\] \d\d:\d\d\|log_hq1","bandAfter":false,"shareToast":"체험 모드에서는 공유 링크를 만들 수 없어요","fab":true/, /"cancelAsk":"매니저가 이미 기상·준비를 마쳤어요\(08:40\)\. 출발 \d\d:\d\d→\d\d:\d\d로 당겨집니다\. 매니저에게 전화도 해 주세요","cancelKept":"11:00","okStart":"10:30","log":"\[일정 수정\] 시작 11:00→10:30 · 출발 \d\d:\d\d→\d\d:\d\d","tag":"매니저 확인 \d\d:\d\d","saved":"[^"]*이 컴퓨터에만 저장됐어요\(체험 모드\)\."/, /"share":\{"dep":false,"wake":false,"pickup":false,"main":true,"loc":"📍 MBC 드림센터","memo":"메모 · <img src=x onerror=alert\(1\)>3층 대기실","xss":false\}/, /errs \[\]/]],
  ['11/24 지금 할 일: 메인 일정 진행 중 (진행 중 알약·끝/다음 출발 줄·길안내 항상·담당자 줄은 진행 중에만 숨김·시작 전/끝난 뒤 그대로)', 'web/inprog-card-test.cjs', ['$DEMO'], [/"during":\{"kicker":"지금 할 일 · 메인 일정","late":true,"pill":"진행 중","line":"11:30 끝 · 다음 출발 \d\d:\d\d","nextOk":true,"sameColor":true,"navs":2,"contact":false,"order":"line>navs>acts","done":"완료"\}/, /"before":\{[^}]*"pill":"","line":"","nextOk":null,"sameColor":null,"navs":2,"contact":true,"order":"acts>navs>contact"/, /"after":\{[^}]*"pill":"\d+분 지남","line":""[^}]*"contact":true,"order":"acts>navs>contact"/, /errs \[\]/]],
  ['11/19 점검: 이어서 출발은 앞 일정 끝 뒤로 · 앞 현장 철수 단계 빼고 다음 현장으로 이동', 'web/fix-1119-test.cjs', ['$DEMO'], [/"hold":"16:30\|true\|25"/, /"free":"16:05\|true"/, /"returns":1/, /"nowToSbs":true/, /errs \[\]/]],
  ['11/18 점검 2차: 밤샘 퇴근 · 지금 할 일 넘기기 · 이어서 출발(기상 빼기·늦음 경고) · 닫기 · 바뀐 시간 전날 · 취소 카드 회색 · 본사 취소됨으로 남기기 · 취소 문자 초안 · 해외 투어 칩 · 국내선 50분', 'web/fix-1118b-test.cjs', ['$DEMO'], [/"r1":"true\|2026-11-18\|true","r1morning":"hidden","r1pm":"shown"/, /"r2":"16:30\|C 팬사인회\|5분 지남"/, /"r3fill":"상암 MBC\|↪ 앞 일정 '라디오 녹음'\(16:30 끝\)/, /"r3late":"앞 일정이 16:30에 끝나 \d\d:\d\d쯤 도착해요\."/, /"r3":\{"saved":true,"chained":true,"dep":"서울 마포구 성암로 267","wake":0,"plainWake":1\}/, /"r4":"닫기\|🌧️ 취소됨으로 남기기 \(기록 유지\)\|삭제"/, /"r9":"현장 담당자에게 취소를 알릴까요\?\|닫기\|문자 초안","r9sheet":true,"r9noPhone":true/, /"r5":"바뀐 시간\\n출발 전날 23:25 → 00:25/, /"r6":\{"grey":true,"blue":true\}/, /"r10":\{"row":"none>flex","v":"true","domeFlight":"true@150","naritaLocal":"false@10","noChip":"true@150","payload":true\}/, /"r11":\{"jeju":"50","gimhae":"50","gimpoIntl":"150","normal":"10","desc":true\}/, /"r8src":true,"r8open":"clicked","r8btns":"닫기\|🌧️ 취소됨으로 남기기 \(기록 유지\)\|삭제","r8":"취소\|true\|1","r8again":"닫기\|↩️ 다시 살리기\|완전히 삭제","r8revive":"예정"\} errs \[\]/]],
  ['본사 날짜 표시: 오늘/N일 뒤 · 오늘로 버튼 · 캘린더 바로가기', 'web/hq-date-nav-test.cjs', ['$DEMO'], [/"today":\{"chip":"오늘","btn":"오늘","view":"gantt"\}/, /"plus2":\{"chip":"2일 뒤","btn":"오늘","view":"gantt"\}/, /"month":\{"chip":"이번 달","btn":"오늘","view":"month"\}/, /"legend":\{"a":true,"onlyA":true,"on":true,"back":true,"oneLine":"[0-9]{4}년 [0-9]{1,2}월"\}/, /errs \[\]/]],
  ['본사 하루 막대 (휴대폰 세로 카드 · 태블릿 가로 스크롤)', 'web/gantt-scroll-test.cjs', ['$DEMO'], [/"phone":\{"mobile":true,"steps":2,"title":"오후 생방송","clickable":true/, /"tablet":\{"scrolled":true,"barVisible":true,"sticky":"sticky"\}/, /errs \[\]/]],
  ['홈 주간 점·내일 미리보기: 고른 담당 아티스트 기준 (전원 일정은 항상)', 'web/artist-filter-dots-test.cjs', ['$DEMO'], [/"all":"0111000","onlyA":"0101000","onlyB":"0011000","peekA":true,"peekB":true/, /errs \[\]/]],
  ['퇴근 카드: 오늘·일정 있던 날에만', 'web/workend-show-test.cjs', ['$DEMO'], [/"noWork":false,"work":true,"otherDay":false/, /errs \[\]/]],
  ['메인 일정 금색 외곽선 · 임시 동선 서울→부산 · 늦게 끝난 실제 동선 자동 반영 · 시간 표기', 'web/main-gold-fallback-test.cjs', ['$DEMO'], [/"rests":"0,15,30","busanRest":true/, /"roughFirst":true,"lateOk":true,"hm":true/, /"busan":(2\d\d|3\d\d)/, /"seoul":35/, /"note":true/, /"border":"rgb\(201, 160, 80\)"/, /errs \[\]/]],
  ['12/14 실사용 점검: 뒤 단계를 완료하면 안 누른 앞 단계(새벽 기상·출발)로 지금 할 일이 되돌아가지 않음', 'web/nowcard-skip-1214-test.cjs', ['$DEMO'], [/"before":true,"after":true,"notBack":true,"listHasDep":true\}/, /errs \[\]/]],
  ['12/15 정밀 점검: 이어서 출발한 마지막 일정 복귀 길안내는 처음 출발지로 · 하나뿐인 일정 취소 시 빈 화면 대신 취소됐어요', 'web/qa-1215-test.cjs', ['$DEMO'], [/"wrap":\{"home":true,"notPrev":true,"nav":true\}/, /"today":"오늘 일정이 취소됐어요 ?야외 버스킹 13:00"/, /"future":"3\/19 일정이 취소됐어요 ?쇼케이스 13:00"/, /errs \[\]/]],
  ['12/14 점검: 끝난 메인 일정의 지남은 끝 시각부터', 'web/main-late-from-end-1214-test.cjs', ['$DEMO'], [/"during":true,"after":true,"notFromStart":true\}/, /errs \[\]/]],
  ['12/16 정밀 점검: 본사 일정 상세 동선 꼬리표 (기상·준비·현장 철수가 현장 이동으로 붙지 않음)', 'web/hq-detail-tag-1216-test.cjs', ['$DEMO'], [/"wake":true,"move":true,"wrap":true\} errs \[\]/]],
  ['12/20 정밀 점검: 취소 일정은 오늘 현황·상황판·지연에서 빠짐 · 해외 분류라도 국내선이면 50분', 'web/qa-1220-test.cjs', ['$DEMO'], [/\{"total0":true,"noLate":true,"boardClean":true,"flight":"50,50,150"\}/, /errs \[\]/]],
  ['12/21 정밀 점검: 김포공항 국내선 도착 마중은 10분 전 (국내선 탑승 50분·국제선 150분 그대로)', 'web/qa-1221-test.cjs', ['$DEMO'], [/"buf":"10,10,50,50,150,10"/, /"desc":"true\|true"/, /errs \[\]/]],
  ['12/19 정밀 점검: 본사 월간 +n개 더 → 그 날 하루 막대', 'web/month-more-1219-test.cjs', ['$DEMO'], [/"more":true,"noForm":true,"dayView":true,"all6":true,"cellStillAdds":true\}/, /errs \[\]/]],
  ['12/19 정밀 점검: 앱 일정 수정에서 시작만 바꾸면 원래 길이 유지 (새 일정은 +2시간)', 'web/edit-keep-dur-1219-test.cjs', ['$DEMO'], [/\{"edit":"12:00","overnight":"00:30","fresh":"16:00"\}/, /errs \[\]/]],
  ['12/25 대표 결정: 매니저가 본인이 등록한 일정만 수정 → 본사 알림 (담당·비공개·남의 일정은 막힘 · 상태만 누르면 본사가 고친 장소 안 덮음)', 'web/own-edit-1225-test.cjs', [], [/"hq":\{"edit":false,"ask":true\},"own":\{"edit":true,"ask":false\},"lock":\[true,true\],"overlapAsk":true,"edit":\{"start":"14:00","mgr":true,"kept":1,"dep":"숙소","sent":\["start_time"\],"left":true,"log":true,"notice":\["매니저가 일정을 수정했어요\|루나스 · 내가 넣은 행사 \(2027-03-10 15:00\)\|시작 15:00 → 14:00"\],"pending":0\},"stale":\["고척돔","in_progress"\],"deny":\["막힘","막힘","막힘"\]\} errs \[\]/]],
  ['12/25 대표 결정: 밤 기상 카드 3시간 전부터 · 샵 단계 길안내는 샵 · 끊긴 채 저장 문구(두 번 등록 안 됨) · 개인 번호 창 · 본사 담당/주소 빈칸 확인 · 긴급 공지 인원', 'web/apply-1225-test.cjs', ['$DEMO'], [/"shop":\{"stage":true,"dest":"서울 강남구 압구정로79길 19","nav":true\},"eve":\["0101","0101","1000"\],"restDay":\["0011","1000"\],"offEdit":true,"failNew":\{"closed":true,"added":1\},"phone":\[true,false\],"mgr0":"담당을 선택해 주세요","hq":\{"mgrAsk":true,"addrAsk":true,"kept":0,"saved":1\},"notice":\["현장 매니저 전체 \(4명\)",4,"4명에게 긴급 발송"\],"brand":false\} errs \[\]/]],
  ['12/24 저녁 실사용 점검: 내 정보 버전은 화면 번호 + 스토어 안내 · 끊김 경비 화면 숨은 timeout 오류 없음', 'web/version-expenses-1225-test.cjs', ['$DEMO'], [/\{"label":true,"oldLabel":false,"ask":\[true,true,false\],"expShown":true,"timeoutErr":false\} errs \[\]/]],
  ['12/26 다음 묶음: 행사장 상세 주소·좌표 서버 저장 · 화면 720 이하 + 버튼은 위로 · 등록 창 취소 확인 · 분석 전원 일정 · 출발한 일정 담당 변경 확인', 'web/next-1226-test.cjs', ['$DEMO'], [/\{"venue":\{"sent":\["서울 영등포구 여의공원로 13",37\.5247,126\.9171,"압구정 숙소"\],"sameName":false,"back":\["서울 영등포구 여의공원로 13",37\.5247,126\.9171,"압구정 숙소"\]\},"fab763":\[true,false\],"fab700":\[false,true\],"cancelEmpty":\[false,false\],"askText":true,"keep":\[true,"연말 시상식"\],"closed":false,"an":\["5팀","전원 일정 1건","5팀"\],"mgrAsk":\[true,true\],"mgrKept":"mgr_2"\} errs \[\]/]],
  ['12/26 추천대로: 국내선 다음은 현지 출발지 · 4시간 넘으면 버튼으로 이어서 · 잠잘 시간 경고 · 비밀번호를 잊었어요 · 거점 주소 바꾸면 앞으로 일정도', 'web/reco-1226-test.cjs', ['$DEMO'], [/\{"forgot":\[true,true\],"flight":\["",true\],"long":\[true,true,true\],"longApply":\["성수 스튜디오",true\],"short":\["성수 스튜디오",true\],"sleepOk":\[true,true,true,true,true\],"hqForgot":true,"hqChain":\{"flight":\["",true\],"long":\[true,true,true\],"apply":\["성수 스튜디오",true\]\},"placeAsk":true,"placeDone":true,"placeSch":\["서울 강남구 압구정로 300\|true","서울 강남구 압구정로 300\|true"\]\} errs \[\]/]],
  ['12/27 실무 일정 한 주: 같은 날 앞 일정 끝 단계 다시 맞춤 · 연습·팬사인회 끝 문구 · 출국 전 회의 · 같은 건물 메인 카드 길안내 없음', 'web/practice-1227-test.cjs', ['$DEMO'], [/\{"dry":true,"live":true,"fan":true,"practice":true,"meet":true,"runthrough":true,"afterDelete":true,"afterCancel":true,"nowWait":true\} errs \[\]/]],
  ['12/25 정밀 점검: 오늘 일정 있는 날도 내일 새벽 일정의 오늘 밤 기상이 지금 할 일에 · 마지막 철수 뒤 맨 위로 · 본사 비밀번호 8자 안내 · 켜 둔 하루 막대 지금 선 갱신', 'web/qa-1225-test.cjs', ['$DEMO'], [/\{"listed":true,"lastCard":true,"scrollTop":0,"now2230":true,"tmr":"내일 3\/11\(목\) · 오늘 밤 기상 \d\d:\d\d · [^"]*","now":true,"pwLabel":"8자 이상,8자 이상","leg0":"지금 15:00","leg1":"지금 15:02"\} errs \[\]/]],
  ['12/26 정밀 점검: [출발]만 누른 이동 카드가 메인 끝·다음 출발 뒤에도 남지 않음 · 오늘 밤 장거리 출발 시각엔 출발 카드', 'web/qa-1226-test.cjs', ['$DEMO'], [/\{"stillMoving":true,"at2240":true,"at2305":true,"wake":true,"go15":true,"go40":true\} errs \[\]/]],
  ['12/27 정밀 점검: 취소·남의 일정(서버 id)이 임시 동선으로 되살아나지 않음 · 거점 주소 바꾸면 \'이름 (주소)\' 출발지 일정도', 'web/qa-1227-test.cjs', ['$DEMO'], [/\{"before":true,"cancel":\[true,true\],"other":\[true,true\],"mine":true,"users":\["pa","pb"\]\} errs \[\]/]],
  ['01/02 정밀 점검: 앱에서 끝 시각 늘리면 이어서 출발하는 다음 일정도 다시 계산', 'web/qa-0102-test.cjs', ['$DEMO'], [/"moved":true,"note":true\} errs \[\]/]],
  ['01/02 정밀 점검: 아침 재계산이 이미 지난 출발·기상을 고치지 않음 (서버)', 'server/qa-0102-test.mts', [], [/\{"pastPick":null,"futurePick":true,"wakeKept":true,"noNow":true\}/]],
  ['12/27 추천대로: 자정 넘은 기상도 오늘 밤 카드 · 국제선/국내선 안내 · 이어서 안내 조사 · 끊김 대충 계산 안내 · 본사 이동 중 도착 예상', 'web/reco-1227-test.cjs', ['$DEMO'], [/\{"before3h":\[true,true\],"night":\[true,true,true,true\],"press":true,"hint":true,"josa":true,"offline":\[true,true\],"eta":\[true,true\]\} errs \[\]/]],
  ['12/24 적용: 출국 뒤 이어서 안 함 · 남의 일정은 담당 이름만 · 지난 출발·늦음 안내 · 끝난 밤샘 문구 · 다음 달 · 경비 종류 · 본사 확인 창', 'web/apply-1224-test.cjs', ['$DEMO'], [/"chain":\{"depart":null,"normal":"f2"\},"others":\{"hqPress":true,"mgrPress":0,"name":true,"nav":true,"empty":true\},"depTyped":"청담 사옥","gone":true,"late":"도착 예상 약 16:10 · 20분 늦음","onTime":"","night1":true,"night2":true,"cal":\["4월 1일","3월 15일"\],"exp":\{"none":true,"blocked":true\},"hqPast":true,"hqNight":true,"hqChain":\[null,"f2"\],"hqMoving":true,"hqSaved":0\} errs \[\]/]],
  ['12/23 정밀 점검: 소속 매니저 내 일정 빈 날 안내는 본사가 취소한 일정을 세지 않음', 'web/qa-1223-test.cjs', ['$DEMO'], [/\{"live":true,"cancelOnly":true\}/, /errs \[\]/]],
  ['12/19 대표 결정: 자정 넘김 촬영 중에는 오늘에 전날 촬영을 진행 중으로 (오늘 보기·끝+2시간 뒤 진짜 오늘)', 'web/overnight-today-1219-test.cjs', ['$DEMO'], [/\{"note":true,"inProg":true,"noLate":true,"todayBtn":true,"later":true\}/, /errs \[\]/]],
  ['12/18 실사용 점검: 마지막 철수 완료 뒤 앞 단계로 되돌아가지 않음 · 본사는 진행 중인 샵/현장·넘긴 단계를 응답 없음으로 안 셈', 'web/day-end-hq-wait-1218-test.cjs', ['$DEMO'], [/"noCard":true,"ended":true,"workEndTop":true,"hasHelper":true,"shop":"현장 이동","radio":null,"afterNext":null,"live":"현장 철수","noStart":"픽업 출발"\}/, /errs \[\]/]],
  ['12/21 실사용 점검: 자정 넘어 끝난 날의 하루 끝 화면은 그 날짜로 · 다음 날은 \'오늘\' (새벽 3시 숙소 도착)', 'web/dayend-after-midnight-1221-test.cjs', ['$DEMO'], [/\{"afterMidnight":true,"sameDay":true\}/, /errs \[\]/]],
  ['12/19 점검 적용: 휴식 칸 취소선 없음 · 이동 카드 도착 목표·실제 출발(본사가 시각 바꿔도) · 차량 문제 문자 · 변경 알림 출발 줄 · 지연 알리기 창 · 내일 첫 출발', 'web/apply-1219-test.cjs', ['$DEMO'], [/"rest":\{"struck":false,"text":"같은 장소에서 대기 \(30분\)"\},"target":true,"actual":true,"keptActual":true,"chip":"차량 문제로 늦어요\|[^"]*차량 문제로 킨텍스 제2전시장 도착이 늦어질 것 같습니다/, /"dep":"🚗 출발 09:20 → 08:50 · 현장\(SBS 목동 사옥\)\|"/, /"late":\{"box":true,"sent":"⏰ 지연 예상 약 20분[^"]*매니저가 고른 값\)","log":"\[지연 예상\] 약 20분/, /"tmr":"내일 3\/13\(토\) · 기상 \d\d:\d\d · \d\d:\d\d 숙소 출발 → 청담 샵 13:00 가요대전 2일차 리허설"/, /errs \[\]/]],
  ['12/19 점검 적용: 이동 중 도착 목표 15분 전 매니저 알림 · 목표 지나면 본사 알림 (서버)', 'server/rem-moving-1219-test.mts', [], [/\{"before":0,"soon":1,"again":0,"hq":1,"hqAgain":0,"reported":0\}/, /도착 목표 13:50 · 아직 이동 중이에요 .*\?late=1/, /도착 늦음 12분 · 김태현 매니저/]],
  ['12/9 예시 일정 점검 (같은 장소 이동 없음 · 앞 일정 있으면 기상 없음 · 오후 출발 준비 · 끝 문구)', 'web/demo-review-1209-test.cjs', ['$DEMO'], [/"con":"\[메인 일정\] \[현장 철수\]"/, /"jeju":"\[현장 이동\] \[메인 일정\] \[현장 철수\]","flyWrap":"\[현장 철수\] 탑승 완료"/, /"meet":"\[메인 일정\] \[현장 철수\]","meetWrap":"\[현장 철수\] 일정 종료"/, /"pm":"\[기상·준비\]출발준비 /, /"fanWrap":"\[현장 철수\] 일정 종료 및 복귀 이동"/, /"rehWrap":"\[현장 철수\] 같은 장소에서 다음 일정 대기"/, /errs \[\]/]],
  ['본사 설정 저장 → 동선 다시 계산 (진행 표시 · 일정마다 서버 저장 · 메이크업 시간 유지 · 기본 90분)', 'web/settings-recalc-test.cjs', ['$DEMO'], [/"fin":"done"/, /"defaultVal":"90","midText":"동선 다시 계산 중 \d\/2","midDisabled":true,"calls":"a1:150,a2:90","afterDisabled":false/, /errs \[\]/]],
  ['Google 로그인 꺼져 있으면 버튼 숨김 · 이메일 계정 링크', 'web/google-hide-test.cjs', ['$DEMO'], [/"off":\{"google":false,"kakao":true\}/, /"link":\{"email":true,"title":"이메일 계정으로 로그인"\}/, /"on":\{"google":true\}/, /errs \[\]/]],
  ['Apple 로그인 (아이폰 앱만 버튼·취소·nonce 해시·이름 저장·서버 꺼짐 안내·탈퇴 때 연결 끊기 코드)', 'web/apple-test.cjs', ['$DEMO'], [/"web":\{"btn":false,"kakao":true\}/, /"app":\{"btn":"Apple로 계속하기","visible":true\}/, /"cancel":\{"posted":1,"signed":false,"toasts":0\}/, /"login":\{"scopes":true,"nonceHashed":true,"provider":"apple","token":"ID.TOKEN.X","name":"김하늘","fin":\{"prov":"supabase","name":"김하늘","role":"indie_manager"\},"prov":"apple"\}/, /"disabled":"Apple 로그인은 아직 준비 중이에요\. 곧 열어 드릴게요\."/, /"wdCancel":\{"called":false,"code":null,"scopes":false\}/, /"wdOk":\{"called":true,"code":"APPLE_CODE_1","scopes":false\}/, /"privacy":true\} errs \[\]/]],
  ['회원 탈퇴 (둘러보기 안내·탈퇴 글자 확인·개인 매니저 정리·대표는 메일 요청·본사 메뉴·삭제 안내 페이지)', 'web/withdraw-test.cjs', ['$DEMO'], [/"button":"회원 탈퇴"/, /"demo":"둘러보기에서는 지울 계정이 없어요\."/, /"indieTitle":"회원 탈퇴","indieDesc":true/, /"wrongWord":\{"err":"'탈퇴'라고 적어 주세요\.","calls":0,"open":true\}/, /"done":"계정을 지웠어요"/, /"after":\{"calls":1,"screen":"login","left":\[\]\}/, /"ceo":"대표 계정은 바로 지울 수 없어요","ceoBtns":"닫기\/메일로 요청하기"/, /"hqMenu":true,"hqCeo":"대표 계정은 바로 지울 수 없어요"/, /"page":\{"h1":"로드플래너 계정 삭제 안내","steps":true,"mail":true\}/, /errs \[\]/]],
  ['출시 기념 무료 기간 (앱 모든 기능·결제 페이지 안내만·본사 52명·구독 창 대신 안내)', 'web/promo-test.cjs', ['$DEMO'], [/"loginHint":"[^"]*출시 기념 · 2027년 2월 28일까지 무료 \(모든 기능\)/, /"app":\{"free":true,"text":"2027년 2월 28일까지 무료","paid":true,"hasPaid":false,"can":true,"profile":"2027년 2월 28일까지 무료 출시 기념으로/, /"sub":"개인 매니저 · 무료 기간"/, /"upgrade":\{"free":true,"noPayBtn":true,"noPrice":true,"noAuto":true\}/, /"artists":"2027년 2월 28일까지 무료 · 아티스트/, /"pay":\{"notice":true,"title":"2027년 2월 28일까지 무료","mainHidden":true,"tossInit":0,"testBanner":false\}/, /"hq":\{"free":true,"total":52,"fee":0,"plan":"2027년 2월 28일까지 무료","canAdd":true\}/, /"hqModal":\{"payModalOpen":false,"asked":"2027년 2월 28일까지 무료"\}/, /errs \[\]/]],
  ['개인 매니저 (메뉴 4개·무료 제한·유료 2만원·직접 수정)', 'web/indie-test.cjs', ['$DEMO'], [/"nav":"오늘,아티스트,로드비서,차량관리,내정보"/, /"noHQ":true/, /"free":true,"active":true/, /"upsell":true/, /"noSos":true,"locks":1/, /"upgrade":true/, /\\"free\\":\{\\"autonav\\":false,\\"alerts\\":true,\\"traffic\\":false\}/, /\\"paid\\":\{\\"autonav\\":true,\\"alerts\\":true,\\"traffic\\":true\}/, /\\"company\\":true/, /"aiEdit":true,"aiRole":"indie"/, /errs \[\]/]],
  ['AI 비서 화면 (메뉴 위치·확인 카드·등록 창 채움)', 'web/ai-test.cjs', ['$DEMO'], [/"navOrder":"오늘,캘린더,로드비서,로드톡,내정보"/, /"lockShown":true/, /"fit":true/, /"sent":true,"card":true/, /"place":true/, /"title":"뮤직뱅크 사전녹화","date":"2026-11-08","start":"14:00"/, /"shop":"정샘물 청담"/, /"homeBack":true\} errs \[\]/]],
  ['AI 비서 서버 (로그인·한도·지난 날짜·실제 장소만·변경·중복·넓은 장소·크레딧 알림·안전장치·캐시)', 'server/ai-test.mts', [], [/"noLogin":401/, /"pastRejected":true/, /"addr":"서울 영등포구 여의공원로 13"/, /"cache":true/, /"update":true/, /"dupBlocked":true,"dupThenUpdate":"update"/, /"ambSchedule":true,"ambOkWithHall":null,"ambNearby":true/, /"updBadIdx":true,"updSame":true,"updCancelMix":true,"updCancelOk":null/, /"places":"상암 국밥 230"/, /"hanjaRetry":true,"cardRetry":true,"cleanFallback":true,"cleanStrip":"좋아요 끝","replyOk":null/, /"visionModel":"claude-sonnet-5-5"/, /"credit":"502 AI가 잠시 대답하 ops=1 ai_credit key=yes"/, /"errKind":"ai_credit,ai_key,"/, /"serverDate":true,"noDupCard":true/, /"limit":"429/, /"indie":"true\/false 429 true"/, /"indiePaid":true/, /"indieFree":true/, /"noUndefined":true/, /"rulesStable":true/]],
  ['AI 비서 변경 카드 (본사 수정 창·매니저 로드톡 요청)', 'web/ai-update-test.cjs', ['$DEMO'], [/"secretHidden":true/, /"ctxIdx":true,"card":true/, /"start":"18:30","submit":"수정 저장"/, /"done":"수정 창 다시 열기","noNewSchedule":1,"mgrBtn":true,"mgrOpened":1\} errs \[\]/]],
  ['경로 함수 (타임머신)', 'server/route-at-test.mts', [], [/predictionType/, /예측할 수 없는 시간/]],
];

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent((req.url || '/').split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '0.0.0.0', () => resolve(srv));
  });
}

(async () => {
  const filter = process.argv.slice(2).map(s => s.toLowerCase());
  const srv = await serve();
  const port = srv.address().port;
  const env = { ...process.env, BASE_DEMO: `http://127.0.0.1:${port}`, BASE_PROD: `http://0.0.0.0:${port}` };
  const results = [];
  for (const [name, file, args, expects] of TESTS) {
    if (filter.length && !filter.some(f => (name + file).toLowerCase().includes(f))) continue;
    const full = path.join(__dirname, file);
    const cmd = file.endsWith('.mts') ? ['--experimental-strip-types', '--no-warnings', full] : [full];
    const argv = args.map(a => a === '$DEMO' ? env.BASE_DEMO : a);
    const t0 = Date.now();
    const r = await new Promise((res) => {
      const { spawn } = require('child_process');
      const ch = spawn(process.execPath, [...cmd, ...argv], { cwd: __dirname, env });
      let out = '';
      ch.stdout.on('data', d => out += d); ch.stderr.on('data', d => out += d);
      const timer = setTimeout(() => ch.kill('SIGKILL'), 120000);
      ch.on('close', (code) => { clearTimeout(timer); res({ code, out }); });
    });
    const missing = expects.filter(re => !re.test(r.out));
    const crashed = /TypeError|ReferenceError|SyntaxError|Unhandled|ERR_CONNECTION/.test(r.out);
    const ok = r.code === 0 && !missing.length && !crashed;
    results.push({ name, ok, ms: Date.now() - t0 });
    console.log(`${ok ? '✅' : '❌'} ${name} (${((Date.now() - t0) / 1000).toFixed(1)}초)`);
    if (!ok) {
      if (missing.length) console.log('   빠진 결과: ' + missing.map(String).join(', '));
      console.log('   ' + r.out.trim().split('\n').slice(-12).join('\n   '));
    }
  }
  srv.close();

  if (!filter.length) {
    const chk = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'package_split.cjs'), '--check-only'], { encoding: 'utf8' });
    const ok = chk.status === 0;
    results.push({ name: '패키징 검사 (비밀키·문법·링크)', ok });
    console.log(`${ok ? '✅' : '❌'} 패키징 검사 (비밀키·문법·링크)`);
    if (!ok) console.log(chk.stdout.split('\n').slice(-15).join('\n'));
  }
  const fail = results.filter(r => !r.ok).length;
  console.log(`\n${fail ? '❌' : '🎉'} ${results.length - fail}/${results.length} 통과`);
  process.exit(fail ? 1 : 0);
})();
