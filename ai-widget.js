/* ───────────────────────────────────────────────────────────────
   예일유치원 · AI 입학상담 도우미 (무료 내장 위젯)

   · 외부 AI 서비스/서버 호출 없이 이 파일 안의 지식베이스(KB)만으로 답합니다.
     → 비용 0원, 개인정보가 외부로 나가지 않습니다.
   · KB의 사실은 content.js(최신 main)에 안내된 내용만 사용했습니다.
     확인되지 않은 항목(반별 담임 성명, 정류장·시간,
     정원·경쟁률, 방학 일정 등)은 지어내지 않고 전화/상담 신청으로 연결합니다.
   ─────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var PHONE_TEXT = '02-2215-0084';
  var PHONE_TEL = 'tel:0222150084';
  var FORM_HASH = '#admission/3'; // 입학 안내 > 입학 상담 (신청서)

  /* ── 지식베이스 ───────────────────────────────────────────── */
  var KB = [
    {
      id: 'hours',
      strong: ['운영시간', '하루일과', '몇시까지', '몇시에', '아침돌봄', '등원시간', '하원시간', '돌봄시간', '종일반', '일과표'],
      weak: ['시간', '일과', '등원', '하원', '돌봄', '오전', '오후'],
      answer:
        '예일유치원의 하루일과입니다.\n' +
        '· 아침돌봄 07:30~09:00 (방과후과정 이용 유아)\n' +
        '· 교육과정 09:00~14:00\n' +
        '· 방과후과정 14:00~19:00\n\n' +
        '하원 차량은 4시차와 5시차가 있으며, 도보(개별) 하원은 오후 4시(16:00) 이후 자율 하원입니다. (방과후과정 14:00~19:00 운영시간 내)\n' +
        '도보 등원과 행사가 있는 날에는 9시 30분까지 등원할 수 있게 해 주세요.\n' +
        '통학차량은 등원 8시차·9시차로 운행하며 노선별 도착 시간이 다르고, 아침돌봄 등원 시간(07:30부터)과는 다릅니다.\n\n' +
        '아이의 등·하원 시간은 반과 차수에 따라 달라 확인이 필요합니다. 희망 등원·하원 시간을 입학상담 신청서에 남겨주시면 원장님 카카오톡으로 전달되어 확인 후 안내드리겠습니다.',
      actions: [
        { t: '하루일과 안내 보기', hash: '#notice/0' },
        { t: '통학버스 안내 보기', hash: '#admission/2' }
      ]
    },
    {
      id: 'class',
      strong: ['반이름', '반편성', '무슨반', '어떤반', '나리반', '누리반', '다솜반', '다온반', '새빛반', '새별반', '5세', '6세', '7세', '만5세', '만4세', '만3세'],
      weak: ['반', '연령'],
      answer:
        '2027학년도 반 이름을 소개합니다.\n' +
        '· 5세 — 나리반 · 누리반 (유치원 생활에 익숙해지며 친구와 놀이하는 즐거움을 알아가는 반)\n' +
        '· 6세 — 다솜반 · 다온반 (놀이를 스스로 계획하고 친구와 생각을 나누며 관계를 넓혀 가는 반)\n' +
        '· 7세 — 새빛반 · 새별반 (놀이를 깊이 이어 가고 자신의 생각을 표현하며 한 해를 마무리해 가는 반)\n\n' +
        '반별 담임 선생님과 연령별 세부 활동은 확정된 뒤 안내드립니다.',
      actions: [{ t: '반 이야기 보기', hash: '#about/1' }]
    },
    {
      id: 'clay',
      strong: ['도예토', '흙놀이', '특색교육', '특색활동', '찰흙', '도자기', '흙으로', '숲활동', '숲유치원', '숲교육', '숲체험', '숲', '논문', '연구'],
      weak: ['흙', '특색', '프로그램'],
      answer:
        "예일의 대표 특색교육은 '숲과 연계한 도예토 흙놀이'입니다.\n" +
        '숲에서 만난 나뭇잎·솔방울·가지를 교실로 가져와 도예토로 표현하며, 원장의 유아교육 석사 연구 「숲 활동과 연계한 도예토 기반 흙놀이 실행연구」와 현장 실천을 바탕으로 계획합니다.\n\n' +
        '완성된 작품을 따라 만드는 미술수업이 아니라, 아이가 스스로 "무엇을 만들까, 어떻게 붙일까" 생각하고 다시 시도하는 과정을 중요하게 봅니다. 숲에 가지 못하는 날에도 자연물을 교실로 이어 와 놀이가 계속됩니다.\n\n' +
        '이 밖에도 숲생태와 텃밭, 연령별 신체활동(5세 공놀이·6세 훌라후프·7세 줄넘기), 문해력 책보, 독후활동과 언어전달, 세계문화체험, 쿠킹클래스, 디지털·AI 코딩 놀이, 리더십교육 발표왕, 일상 속 사회정서교육 등 모두 11가지 특색교육이 있습니다.',
      actions: [{ t: '도예토 흙놀이 자세히 보기', hash: '#post/edu-01' }]
    },
    {
      id: 'bus',
      strong: ['통학', '통학버스', '통학차량', '셔틀', '버스', '차량', '정류장', '노선', '권역', '픽업', '태워', '데리러'],
      weak: ['차', '거리'],
      answer:
        '예일유치원은 등·하원 통학차량 2대(39인승 1대·25인승 1대)를 운행합니다. 통학버스 종합보험과 책임보험에 가입되어 있습니다.\n\n' +
        '· 등원 8시차 · 9시차 / 하원 4시차 · 5시차\n' +
        '· 운행 권역 — 휘경동(신규 운행 확정: 해모로·브라운스톤·SK뷰·휘경자이), 장안권(장안동), 답십리·청계·전농권(청량리 그라시엘 포함)\n\n' +
        '차수별 출발·도착 시간과 정류장은 노선에 따라 다릅니다. 거주하시는 동이나 도로명을 알려 주시면 운행 가능 여부와 탑승 시간을 확인해 드립니다(02-2215-0084). 2027학년도 확정 노선과 시간표는 정해지는 대로 홈페이지에 안내합니다.\n' +
        '차량비는 교육비(95,400원)에 포함되어 있습니다. 2027학년도 교육비 안내(공지사항)에서 함께 확인하실 수 있습니다.\n\n' +
        '아파트 단지별 정류장과 도착 시간은 개별 확인이 필요합니다. 거주 지역을 입학상담 신청서에 남겨주시면 원장님 카카오톡으로 전달되어 확인 후 안내드리겠습니다.',
      actions: [
        { t: '통학버스 안내 보기', hash: '#admission/2' },
        { t: '전화로 노선 확인', href: PHONE_TEL }
      ]
    },
    {
      id: 'docs',
      strong: ['서류', '제출서류', '입학원서', '원서', '주민등록등본', '등본', '동의서', '준비물', '서류준비'],
      weak: ['준비', '제출'],
      answer:
        '입학 관련 제출 서류는 다음과 같습니다.\n' +
        '· 주민등록등본 1통\n' +
        '· 입학원서\n' +
        '· 각종 동의서\n\n' +
        '서류의 세부 양식과 제출 일정은 입학이 확정된 뒤 유치원에서 별도로 안내합니다.',
      actions: [
        { t: '입학 관련 서류 페이지', hash: '#admission/1' },
        { t: '입학 상담 신청', hash: FORM_HASH }
      ]
    },
    {
      id: 'docs-consult',
      strong: ['서류상담', '입학서류상담', '서류와상담', '서류및상담', '입학절차', '입학과정'],
      weak: [],
      answer:
        '입학 서류와 상담 신청을 함께 안내드립니다.\n\n' +
        '■ 제출 서류 — 주민등록등본 1통, 입학원서, 각종 동의서 (세부 양식·제출 일정은 입학 확정 후 안내)\n\n' +
        '■ 상담 신청 — ① 홈페이지 입학 상담 신청서(확인 후 연락) ② 전화 02-2215-0084\n\n' +
        '신청서에는 아이 이름·생년월일, 보호자 연락처, 희망 입학 시기(또는 상담 후 결정)를 적어 주시고, 거주 지역·희망 등원·하원 시간·문의사항은 선택으로 남겨 주시면 됩니다.',
      actions: [
        { t: '입학 상담 신청서 쓰기', hash: FORM_HASH },
        { t: '전화 상담', href: PHONE_TEL }
      ]
    },
    {
      id: 'admission',
      strong: ['모집', '원서접수', '접수', '전형', '추첨', '발표', '등록', '우선모집', '일반모집', '마감', '언제부터', '입학일정', '모집요강', '지원'],
      weak: ['일정', '입학'],
      answer:
        '2027학년도 입학 전형 일정입니다(2026년 11월 기준).\n' +
        '· 우선모집 접수 11.2~11.4 · 발표 11.9 · 등록 11.10~11.11\n' +
        '· 일반모집 접수 11.17~11.23 · 발표 11.26 · 등록 11.27~11.30\n\n' +
        '현재 접수 상황과 추가 모집 여부, 2028학년도 일정은 02-2215-0084로 문의해 주세요. 2027학년도 우선모집 2순위 대상에는 통학차량 운행구간 거주자가 포함되어 있습니다.',
      actions: [
        { t: '모집 안내 보기', hash: '#admission/0' },
        { t: '전화로 문의', href: PHONE_TEL }
      ]
    },
    {
      id: 'tuition',
      strong: ['교육비', '원비', '학비', '비용', '얼마', '월비용', '특성화비', '차량비', '부담금', '인상'],
      weak: ['돈', '가격', '월'],
      answer:
        '2027학년도 교육비는 다음과 같습니다.\n' +
        '· 교육비 — 95,400원 (차량비 포함)\n' +
        '· 방과후비 — 35,000원\n' +
        '· 방과후 특성화활동비 — 160,000원 (6과목)\n\n' +
        '방과후 특성화활동 6과목은 공통 5과목(라라플레이 놀이영어 · 정글비트 파닉스 · 브로드웨이 뮤지컬영어 · 감성음악 · 놀이체육)과 연령별 1과목(5·6세 펀아트미술 / 7세 실험과학 — 처음본과학·회로과학)입니다. (2027학년도 운영 계획)\n\n' +
        '개별 해당 여부(방과후과정·차량 이용 등)와 자세한 내용은 입학상담 신청서를 남겨주시면 원장님 카카오톡으로 전달되어 확인 후 안내드리고, 02-2215-0084로도 확인하실 수 있습니다.',
      actions: [
        { t: '교육비 안내 보기', hash: '#post/2026-12-08-2027-tuition-guide' },
        { t: '전화로 확인', href: PHONE_TEL }
      ]
    },
    {
      id: 'programs',
      strong: ['방과후프로그램', '특성화', '특성화활동', '영어', '파닉스', '뮤지컬', '음악', '체육', '미술', '과학', '한글', '수학', '코딩', '레고', '발표', '오후활동', '과목'],
      weak: ['방과후', '수업', '활동'],
      answer:
        '2027학년도 오후 특성화활동과 방과후 프로그램입니다.\n\n' +
        '■ 오후 특성화활동 — 공통 5과목 + 연령별 1과목 = 1인 6과목(계획)\n' +
        '라라플레이 놀이영어 · 정글비트 파닉스 · 브로드웨이 뮤지컬영어 · 감성음악 · 놀이체육 + 연령별 펀아트미술(5·6세) 또는 실험과학(처음본과학·회로과학)\n\n' +
        '■ 방과후 프로그램\n' +
        '놀이로 만나는 한글 · 생활과 놀이 속 수 · 씽커토이(5세) · 레고블럭(6·7세) · 자유놀이와 편안한 오후, 그리고 댄스수업 · 플레이팩토 · 멘사보드\n\n' +
        '방과후 프로그램의 대상 연령과 주당 횟수는 추후 안내합니다.',
      actions: [
        { t: '오후 특성화활동 보기', hash: '#education/2' },
        { t: '방과후 프로그램 보기', hash: '#education/3' }
      ]
    },
    {
      id: 'meal',
      strong: ['급식', '식단', '식단표', '알레르기', '영양사', '점심', '간식', '급식비'],
      weak: ['밥', '메뉴', '음식'],
      answer:
        '급식은 영양사 1명, 조리사 1명, 조리원 1명이 함께 준비합니다(2026학년도 입학설명회 교직원 현황 기준).\n\n' +
        '월간 식단표와 알레르기 안내, 영양교육 운영 내용은 확정된 자료를 받은 뒤 홈페이지에 게시합니다. 아이의 알레르기나 식이 관련 상담은 02-2215-0084로 문의해 주세요.',
      actions: [{ t: '급식 안내 보기', hash: '#notice/2' }]
    },
    {
      id: 'facility',
      strong: ['시설', '강당', '키즈카페', '놀이터', '교실', '실내놀이', '공간'],
      weak: ['건물', '층'],
      answer:
        '예일유치원의 실내 공간입니다.\n' +
        '· 강당 — 신체활동과 음악·표현활동, 공연과 행사 등 다양한 경험을 함께 나누는 공간\n' +
        '· 키즈카페 — 아이들이 몸을 움직이고 친구와 어울리며 놀이의 즐거움을 나누는 실내 놀이공간\n\n' +
        '시설 사진은 실제 유치원 시설을 촬영한 것으로, 사람이 나오지 않는 사진만 사용했습니다.\n' +
        '방문·견학 가능 여부와 시간은 02-2215-0084로 확인해 주세요.',
      actions: [{ t: '시설 소개 보기', hash: '#about/2' }, { t: '전화로 문의', href: PHONE_TEL }]
    },
    {
      id: 'events',
      strong: ['행사', '행사일정', '연간행사', '축제', '예술제', '입학식', '졸업식', '수료식', '소풍', '캠프', '생일', '현장학습'],
      weak: ['일정표', '계획'],
      answer:
        '2027학년도 교육행사(안)입니다.\n' +
        '· 3월 입학식·신체검사·1학기 학부모 상담 / 4월 식목일 행사·봄 소풍 / 5월 어린이날·어버이날·아빠 참여수업\n' +
        '· 6월 예일 나눔마트 / 7월 물놀이 기간·여름방학식 / 8월 개학식\n' +
        '· 9월 가을 소풍·추석 행사·학부모 참여수업 / 10월 졸업캠프·2학기 학부모 상담 / 11월 입학설명회·졸업·수료사진 촬영\n' +
        '· 12월 크리스마스 행사·겨울방학식 / 1월 개학식·예일예술제 / 2월 설 행사·오리엔테이션·수료식 및 졸업식\n\n' +
        '매월 생일파티, 쿠킹&베이킹 클래스, 숲 활동, 주제별 현장학습이 있습니다. 확정된 날짜는 행사가 가까워질 때 다시 안내합니다.',
      actions: [{ t: '연간 행사계획안 보기', hash: '#events/0' }]
    },
    {
      id: 'location',
      strong: ['위치', '주소', '오시는길', '지하철', '몇번출구', '찾아가는', '어디에있', '어디있'],
      weak: ['어디', '방문', '근처'],
      answer:
        '예일유치원은 서울 동대문구 전농동에 있습니다.\n' +
        '정확한 위치 안내와 방문 상담 가능 시간은 02-2215-0084로 확인해 주세요. 통학버스 운행 권역(휘경동·장안동·답십리·청계·전농권)에 거주하시면 차량 이용도 함께 확인하실 수 있습니다.',
      actions: [
        { t: '전화로 위치 문의', href: PHONE_TEL },
        { t: '통학버스 안내 보기', hash: '#admission/2' }
      ]
    },
    {
      id: 'staff',
      strong: ['교직원', '선생님', '담임', '원장', '교사', '선생님성함', '성함'],
      weak: ['누가', '인원'],
      answer:
        '예일유치원은 영양사 1명, 조리사 1명, 조리원 1명이 급식을 함께 준비하는 것으로 안내되어 있습니다(2026학년도 입학설명회 교직원 현황 기준).\n\n' +
        '반별 담임 선생님 성함과 전체 교직원 현황은 확정된 뒤 안내드립니다. 2027학년도 반은 5세 나리반·누리반, 6세 다솜반·다온반, 7세 새빛반·새별반입니다.\n' +
        '궁금한 점은 02-2215-0084로 문의해 주세요.', 
      actions: [{ t: '반 이야기 보기', hash: '#about/1' }, { t: '전화로 문의', href: PHONE_TEL }]
    },
    {
      id: 'consult',
      strong: ['상담', '문의', '전화', '연락', '견학', '설명회', '체험', '방문상담', '카카오', '카톡'],
      weak: ['얘기', '이야기'],
      answer:
        '입학 상담은 두 가지 방법으로 하실 수 있습니다.\n' +
        '① 전화 02-2215-0084 — 가장 빠릅니다\n' +
        '② 홈페이지 입학 상담 신청서 — 확인 후 연락드립니다\n\n' +
        '아이 나이, 거주하시는 동, 궁금한 점을 함께 알려 주시면 더 정확히 안내드릴 수 있습니다.',
      actions: [
        { t: '입학 상담 신청서 (원장님 카카오톡 전달)', hash: FORM_HASH },
        { t: '전화 상담 02-2215-0084', href: PHONE_TEL }
      ]
    },
    {
      id: 'age',
      strong: ['몇살', '나이', '입학가능', '입학대상', '대상연령', '출생', '2021년', '2022년', '2020년', '2019년', '생일'],
      weak: ['유아', '아이'],
      answer:
        '2027학년도 예일유치원은 5세 나리반·누리반, 6세 다솜반·다온반, 7세 새빛반·새별반으로 운영됩니다.\n\n' +
        '아이의 출생 연도에 따른 입학 가능 여부와 반 배정은 확정된 기준으로 안내드려야 하므로, 02-2215-0084로 확인해 주세요.',
      actions: [
        { t: '전화로 확인', href: PHONE_TEL },
        { t: '반 이야기 보기', hash: '#about/1' }
      ]
    },
    {
      id: 'greet',
      strong: ['안녕', '반가', '고마', '감사', '수고'],
      weak: [],
      answer:
        '안녕하세요! 궁금한 점이 있으시면 언제든 물어봐 주세요 🌸\n' +
        '운영시간, 2027 반 이름, 도예토 특색교육, 통학버스 권역, 입학 서류·상담 중 궁금한 것을 골라 주셔도 됩니다.',
      actions: []
    }
  ];

  var FALLBACK = {
    answer:
      '그 부분은 홈페이지에 안내된 내용만으로는 정확히 답하기 어렵습니다.\n' +
      '아이 나이와 거주하시는 동, 궁금한 점을 입학상담 신청서에 남겨 주시면 원장님 카카오톡으로 전달되어 확인 후 안내드립니다. 전화 02-2215-0084로 문의하셔도 됩니다.',
    actions: [
      { t: '입학 상담 신청서 (원장님 카카오톡 전달)', hash: FORM_HASH },
      { t: '전화 상담 02-2215-0084', href: PHONE_TEL }
    ]
  };

  var QUICK = [
    { label: '운영시간(아침돌봄·방과후)', id: 'hours' },
    { label: '2027 새 반 이름', id: 'class' },
    { label: '도예토·특색교육', id: 'clay' },
    { label: '통학버스 권역', id: 'bus' },
    { label: '입학 서류·상담 신청', id: 'docs-consult' }
  ];

  var INTRO =
    '안녕하세요! 동대문구 예일유치원 AI 입학상담 도우미입니다 🌸\n' +
    '2027학년도 입학과 교육과정에 대해 홈페이지에 안내된 내용을 바탕으로 답해 드립니다. 아래 질문을 골라 주시거나 직접 입력해 주세요.\n' +
    '입학 상담 신청서는 원장님 카카오톡으로 전달됩니다.';

  /* ── 입학 학년도 · 출생연도 기준 ──────────────────────────────
     연령은 입학 학년도 기준으로 계산합니다.
       2027학년도 — 2023년생 만 3세(5세반), 2022년생 만 4세(6세반), 2021년생 만 5세(7세반)
       2026학년도 — 2022년생 만 3세, 2021년생 만 4세, 2020년생 만 5세
     확정 자료가 바뀌면 이 표만 고치면 됩니다. */
  var DEFAULT_YEAR = 2027;
  var AGE_TABLE = {
    2027: {
      2023: { age: '만 3세', band: '5세반' },
      2022: { age: '만 4세', band: '6세반' },
      2021: { age: '만 5세', band: '7세반' }
    },
    2026: {
      2022: { age: '만 3세', band: '' },
      2021: { age: '만 4세', band: '' },
      2020: { age: '만 5세', band: '' }
    }
  };
  var APPLY_ACTIONS = [
    { t: '입학 상담 신청서 (원장님 카카오톡 전달)', hash: FORM_HASH },
    { t: '전화 상담 02-2215-0084', href: PHONE_TEL }
  ];

  function parseQuestion(question) {
    var t = String(question || '');
    var sy = 0, by = 0, i;
    var msy = t.match(/(20\d{2})\s*학년도/);
    if (msy) sy = Number(msy[1]);
    var mby = t.match(/(20\d{2})\s*(?:년)?\s*생/);
    if (mby) by = Number(mby[1]);
    var years = (t.match(/20\d{2}/g) || []).map(Number);
    if (!sy) { for (i = 0; i < years.length; i++) { if (years[i] >= 2026) { sy = years[i]; break; } } }
    if (!by) { for (i = 0; i < years.length; i++) { if (years[i] !== sy && years[i] >= 2010 && years[i] <= 2025) { by = years[i]; break; } } }
    return { text: t, year: sy, birth: by };
  }

  function ageInfo(year, birth) {
    if (!year || !birth || !AGE_TABLE[year]) return null;
    return AGE_TABLE[year][birth] || null;
  }

  /* 자리·결원 문의: 연령 안내 → 확인 필요 → 상담 신청 안내 순서로만 짧게 답합니다.
     (반 이름·프로그램 소개는 붙이지 않습니다.) */
  function availabilityAnswer(ctx) {
    var year = ctx.year || DEFAULT_YEAR;
    var info = ageInfo(year, ctx.birth);
    var lines = [];
    if (ctx.birth && info) {
      lines.push(year + '학년도 입학을 문의하신다면, ' + ctx.birth + '년생은 ' + info.age + '반 대상입니다.');
    } else if (ctx.birth) {
      lines.push(year + '학년도 입학을 문의하신다면, ' + ctx.birth + '년생의 연령은 자료만으로 확인이 어렵습니다.');
    } else {
      lines.push(year + '학년도 입학을 문의하셨습니다.');
    }
    lines.push('현재 입학 가능한 자리는 확인이 필요합니다.');
    if (ctx.birth) {
      lines.push('희망 입학 시기와 연락처를 입학상담 신청서에 남겨주시면 확인 후 안내드리겠습니다.');
    } else {
      lines.push('아이의 출생 연도와 희망 입학 시기, 연락처를 입학상담 신청서에 남겨주시면 확인 후 안내드리겠습니다.');
    }
    return { answer: lines.join('\n'), actions: APPLY_ACTIONS };
  }

  function ageAnswer(ctx) {
    var year = ctx.year || DEFAULT_YEAR;
    var info = ageInfo(year, ctx.birth);
    var lines = [];
    if (ctx.birth && info) {
      lines.push(ctx.birth + '년생은 ' + year + '학년도 기준 ' + info.age + (info.band ? '(' + info.band + ')' : '') + '입니다.');
    } else if (ctx.birth) {
      lines.push(ctx.birth + '년생의 연령은 자료만으로 확인이 어렵습니다. 학년도를 함께 알려 주시면 다시 안내드리겠습니다.');
    }
    lines.push('연령은 입학 학년도를 기준으로 계산합니다.');
    lines.push('· 2027학년도 — 2023년생 만 3세(5세반) · 2022년생 만 4세(6세반) · 2021년생 만 5세(7세반)');
    lines.push('· 2026학년도 — 2022년생 만 3세 · 2021년생 만 4세 · 2020년생 만 5세');
    if (!ctx.year) lines.push('다른 학년도를 문의하시면 학년도를 함께 알려 주세요.');
    lines.push('반 배정과 입학 가능 여부는 확인이 필요합니다. 아이 생년월일과 희망 입학 시기를 입학상담 신청서에 남겨주시면 확인 후 안내드리겠습니다.');
    return { answer: lines.join('\n'), actions: APPLY_ACTIONS };
  }

  /* ── 질문 의도 판별 (우선순위 순서대로 확인) ─────────────────── */
  var INTENTS = [
    ['availability', function (q, t) {
      return /자리|빈자리|결원|대기|티오|정원|여석/.test(q) || /입학.{0,6}가능/.test(q) || /\bto\b/.test(t);
    }],
    ['tuition', function (q) {
      return /교육비|원비|학비|비용|얼마|가격|부담금|특성화비|차량비|월비|돈|인상/.test(q);
    }],
    ['hours', function (q, t) {
      return /아침돌봄|07:?30|7시\s?30|칠시\s?삼십|몇시|몇\s?시|등원시간|하원시간|일찍|늦게|늦은|운영시간|하루일과|일과|돌봄|종일반|몇시까지|등원|하원/.test(q) || /07:30/.test(t);
    }],
    ['bus', function (q) {
      return /통학|셔틀|버스|차량|정류장|노선|권역|픽업|데리러|태워|아파트/.test(q) || /[가-힣]{1,3}동(?!\s*[가-힣])/.test(q);
    }],
    ['class', function (q) {
      return /반이름|반\s?이름|무슨반|어떤반|반편성|반\s?구성|몇반|반은|반이|나리반|누리반|다솜반|다온반|새빛반|새별반/.test(q);
    }],
    ['age', function (q) {
      return /몇살|나이|출생|년생|생년|만\s?[3-7]세|[3-7]세|20[12]\d년|태어/.test(q);
    }],
    ['docs', function (q) {
      return /서류|원서|등본|동의서|준비물|제출/.test(q);
    }],
    ['admission', function (q) {
      return /모집|접수|전형|추첨|발표|등록|우선모집|일반모집|마감|입학일정|원서접수/.test(q);
    }],
    ['meal', function (q) {
      return /급식|식단|알레르기|영양사|점심|간식/.test(q);
    }],
    ['facility', function (q) {
      return /시설|강당|키즈카페|놀이터|교실|공간/.test(q);
    }],
    ['location', function (q) {
      return /위치|주소|오시는길|지하철|몇번출구|찾아가는|어디/.test(q);
    }],
    ['staff', function (q) {
      return /교직원|선생님|담임|원장|교사|성함/.test(q);
    }],
    ['clay', function (q) {
      return /도예토|흙놀이|특색교육|찰흙|도자기|숲활동|숲유치원|숲교육|숲체험|숲|논문/.test(q);
    }],
    ['events', function (q) {
      return /행사|축제|예술제|입학식|졸업식|수료식|소풍|캠프|생일파티|현장학습|연간/.test(q);
    }],
    ['programs', function (q) {
      return /방과후|특성화|영어|파닉스|뮤지컬|음악|체육|미술|과학|한글|수학|코딩|레고|발표|과목|프로그램/.test(q);
    }],
    ['consult', function (q) {
      return /상담|문의|전화|연락|견학|설명회|체험|방문|카카오|카톡/.test(q);
    }],
    ['greet', function (q) {
      return /안녕|반가|고마|감사|수고/.test(q);
    }]
  ];

  /* ── 질문 → 답 찾기 (한국어 키워드 매칭) ─────────────────── */
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\s.,!?~·'"“”‘’()\[\]{}<>:/\\|+\-_=*^%$#@&]+/g, '');
  }

  function findAnswer(question) {
    var q = norm(question);
    if (!q) return FALLBACK;

    var byId = {};
    KB.forEach(function (item) { byId[item.id] = item; });

    // 빠른 질문 칩의 문구를 그대로 눌렀을 때
    for (var i = 0; i < QUICK.length; i++) {
      if (norm(QUICK[i].label) === q) return byId[QUICK[i].id];
    }

    var ctx = parseQuestion(question);
    var raw = String(question || '').toLowerCase();

    // 질문의 핵심 의도를 먼저 판단합니다(연령·출생연도가 섞여 있어도 의도대로 답합니다).
    for (var k = 0; k < INTENTS.length; k++) {
      var id = INTENTS[k][0];
      if (!INTENTS[k][1](q, raw)) continue;
      if (id === 'availability') return availabilityAnswer(ctx);
      if (id === 'age') return ageAnswer(ctx);
      if (byId[id]) return byId[id];
    }

    // 의도가 분명하지 않으면 기존 약한 키워드 점수로 한 번 더 찾습니다.
    var best = null, bestScore = 0;
    KB.forEach(function (item) {
      var score = 0;
      (item.strong || []).forEach(function (kk) {
        var nk = norm(kk);
        if (nk && q.indexOf(nk) > -1) score += 3;
      });
      (item.weak || []).forEach(function (kk) {
        var nk = norm(kk);
        if (nk && q.indexOf(nk) > -1) score += 1;
      });
      if (score > bestScore) { bestScore = score; best = item; }
    });
    return bestScore >= 2 ? best : FALLBACK;
  }

  /* ── 화면 만들기 ─────────────────────────────────────────── */
  var root, launcher, panel, body, chipsWrap, form, input, sendBtn, backdrop;

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  function buildActions(actions) {
    if (!actions || !actions.length) return null;
    var row = make('div', 'aiw-actions');
    actions.forEach(function (a) {
      if (a.href) {
        var link = make('a', '', a.t);
        link.href = a.href;
        row.appendChild(link);
      } else if (a.hash) {
        var a2 = make('a', '', a.t);
        a2.href = a.hash;
        a2.addEventListener('click', function () {
          closePanel();
          window.location.hash = a.hash;
        });
        row.appendChild(a2);
      }
    });
    return row.childNodes.length ? row : null;
  }

  function addMessage(who, text, actions) {
    var row = make('div', 'aiw-row ' + (who === 'me' ? 'me' : 'bot'));
    var bubble = make('div', 'aiw-bubble', text);
    var act = buildActions(actions);
    if (act) bubble.appendChild(act);
    row.appendChild(bubble);
    body.appendChild(row);
    scrollToNewest(row);
    return row;
  }

  // 짧은 답변은 아래쪽에 붙이고, 창보다 긴 답변은 첫 줄부터 읽히게 올립니다.
  function scrollToNewest(row) {
    var rowH = row.offsetHeight;
    var viewH = body.clientHeight;
    if (rowH > viewH - 30) {
      var delta = row.getBoundingClientRect().top - body.getBoundingClientRect().top - 10;
      body.scrollTop = body.scrollTop + delta;
    } else {
      body.scrollTop = body.scrollHeight;
    }
  }

  function addTyping() {
    var row = make('div', 'aiw-row bot');
    var bubble = make('div', 'aiw-bubble');
    bubble.setAttribute('aria-label', '답변을 준비하고 있습니다');
    var dots = make('span', 'aiw-typing');
    dots.appendChild(make('i'));
    dots.appendChild(make('i'));
    dots.appendChild(make('i'));
    bubble.appendChild(dots);
    row.appendChild(bubble);
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
    return row;
  }

  var busy = false;

  function ask(question) {
    var text = String(question || '').trim();
    if (!text || busy) return;
    busy = true;
    if (sendBtn) sendBtn.disabled = true;
    addMessage('me', text);
    var typing = addTyping();
    window.setTimeout(function () {
      if (typing.parentNode) typing.parentNode.removeChild(typing);
      var hit = findAnswer(text);
      addMessage('bot', hit.answer, hit.actions);
      busy = false;
      if (sendBtn) sendBtn.disabled = false;
      input.focus({ preventScroll: true });
    }, 290);
  }

  function buildChips() {
    QUICK.forEach(function (q) {
      var b = make('button', 'aiw-chip', q.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        var item = KB.filter(function (x) { return x.id === q.id; })[0];
        if (!item) return;
        if (busy) return;
        busy = true;
        addMessage('me', q.label);
        var typing = addTyping();
        window.setTimeout(function () {
          if (typing.parentNode) typing.parentNode.removeChild(typing);
          addMessage('bot', item.answer, item.actions);
          busy = false;
        }, 220);
      });
      chipsWrap.appendChild(b);
    });
  }

  function openPanel() {
    panel.hidden = false;
    root.classList.add('aiw-is-open');
    launcher.setAttribute('aria-expanded', 'true');
    document.body.classList.add('aiw-open');
    if (!body.childNodes.length) {
      addMessage('bot', INTRO, [
        { t: '입학 상담 신청서', hash: FORM_HASH },
        { t: '전화 02-2215-0084', href: PHONE_TEL }
      ]);
    }
    body.scrollTop = body.scrollHeight;
    window.setTimeout(function () {
      var first = chipsWrap.querySelector('.aiw-chip');
      if (first && window.matchMedia('(min-width: 521px)').matches) first.focus({ preventScroll: true });
      else input.focus({ preventScroll: true });
    }, 30);
  }

  function closePanel() {
    panel.hidden = true;
    root.classList.remove('aiw-is-open');
    launcher.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('aiw-open');
    launcher.focus({ preventScroll: true });
  }

  function build() {
    root = make('div', 'aiw');
    root.id = 'yeilAiWidget';

    launcher = make('button', 'aiw-launcher');
    launcher.type = 'button';
    launcher.id = 'aiwLauncher';
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-controls', 'aiwPanel');
    launcher.appendChild(make('span', 'aiw-emoji', '🌸'));
    launcher.appendChild(make('span', 'aiw-label-long', '예일 AI 입학상담'));
    launcher.appendChild(make('span', 'aiw-label-short', 'AI 상담'));
    launcher.addEventListener('click', function () {
      if (panel.hidden) openPanel(); else closePanel();
    });

    panel = make('section', 'aiw-panel');
    panel.id = 'aiwPanel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'aiwTitle');

    var head = make('div', 'aiw-head');
    var titleWrap = make('div', 'aiw-head-title');
    titleWrap.appendChild(make('span', 'aiw-avatar', '🌸'));
    var txt = make('div');
    var strong = make('strong', '', '예일 AI 입학상담');
    strong.id = 'aiwTitle';
    txt.appendChild(strong);
    txt.appendChild(make('small', '', '무료 · 24시간 · 02-2215-0084'));
    titleWrap.appendChild(txt);
    var closeBtn = make('button', 'aiw-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '상담 창 닫기');
    closeBtn.addEventListener('click', closePanel);
    head.appendChild(titleWrap);
    head.appendChild(closeBtn);

    body = make('div', 'aiw-body');
    body.id = 'aiwBody';
    body.setAttribute('role', 'log');
    body.setAttribute('aria-live', 'polite');

    chipsWrap = make('div', 'aiw-chips');
    chipsWrap.setAttribute('aria-label', '빠른 질문');

    form = make('form', 'aiw-form');
    input = make('input');
    input.type = 'text';
    input.id = 'aiwInput';
    input.maxLength = 200;
    input.autocomplete = 'off';
    input.placeholder = '궁금한 것을 물어보세요 (예: 통학버스)';
    input.setAttribute('aria-label', '입학 상담 질문 입력');
    sendBtn = make('button', 'aiw-send', '↑');
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', '질문 보내기');
    form.appendChild(input);
    form.appendChild(sendBtn);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value;
      input.value = '';
      ask(v);
    });

    panel.appendChild(head);
    panel.appendChild(body);
    panel.appendChild(chipsWrap);
    panel.appendChild(form);
    panel.appendChild(make('p', 'aiw-note', 'AI 답변은 홈페이지에 안내된 내용만 사용합니다. 확정되지 않은 사항은 02-2215-0084로 확인해 주세요. 입학상담 신청서는 원장님 카카오톡으로 전달됩니다.'));

    backdrop = make('button', 'aiw-backdrop');
    backdrop.type = 'button';
    backdrop.setAttribute('aria-label', '상담 창 닫기');
    backdrop.addEventListener('click', closePanel);

    root.appendChild(backdrop);
    root.appendChild(panel);
    root.appendChild(launcher);
    document.body.appendChild(root);

    buildChips();
    setupAvoid();

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (panel && !panel.hidden) closePanel();
    });
  }

  /* 우측 하단 버튼이 상담 버튼·링크·토글·푸터 글자 위에 겹치면 잠시 비켜 줍니다. */
  function setupAvoid() {
    var SEL = '[data-ai-avoid], .admissioncta, footer .wrap, #phone, .sectionhead a, .tabs a, .morebox summary, .morecontent, .photonote-line, .consultation a, .consultation button, .consultation input, .consultation textarea, .detail-back, .hero-cta a';
    var ticking = false;
    function check() {
      ticking = false;
      if (!panel || !panel.hidden) { root.classList.remove('aiw-avoid'); return; }
      if (!launcher) return;
      var lr = launcher.getBoundingClientRect();
      var pad = 6;
      var rx1 = lr.left - pad, ry1 = lr.top - pad, rx2 = lr.right + pad, ry2 = lr.bottom + pad;
      var els = document.querySelectorAll(SEL);
      var hit = false;
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (root.contains(e)) continue;
        var r = e.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (r.bottom <= 0 || r.top >= window.innerHeight || r.right <= 0 || r.left >= window.innerWidth) continue;
        if (!(r.right <= rx1 || r.left >= rx2 || r.bottom <= ry1 || r.top >= ry2)) { hit = true; break; }
      }
      root.classList.toggle('aiw-avoid', hit);
    }
    function schedule() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { check(); });
    }
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', function () { setTimeout(schedule, 80); setTimeout(schedule, 420); });
    if (window.MutationObserver) {
      try { new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true }); } catch (err) {}
    }
    check();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
