export type ProgramGuideItem = {
  label: string;
  text: string;
};

export type ProgramDetail = {
  id?: string;
  title: string;
  summary: string;
  content: string;
  features: string[];
  target: string[];
  guideItems?: ProgramGuideItem[];
  landing?: { href: string; label: string };
};

export type ProgramCard = {
  id: string;
  name: string;
  period: string;
  blurb: string;
  details: ProgramDetail[];
};

export type ProgramGroup = {
  id: string;
  number: string;
  eyebrow: string;
  cards: ProgramCard[];
};

export type RoadmapItem = {
  id: string;
  period: string;
  title: string;
  steps?: string[];
  targetId: string;
};

export const programRoadmap: RoadmapItem[] = [
  { id: 'rm-study', period: '중1~중2', title: '자기주도학습/진로 컨설팅', targetId: 'program-self-study' },
  { id: 'rm-essay', period: '중3 여름방학', title: '자기소개서 집중 컨설팅', targetId: 'program-essay' },
  {
    id: 'rm-interview',
    period: '중3 2학기 원서접수 후~면접 전 (11~12월)',
    title: '특목·자사고 면접 대비',
    steps: ['특목·자사고 공통문항 특강', '3:1 모의면접'],
    targetId: 'program-interview',
  },
  { id: 'rm-prehs', period: '중3 겨울', title: '고등학교 입학 전 컨설팅', targetId: 'program-pre-hs' },
  { id: 'rm-subject', period: '고1~고2', title: '진로선택과목 상담', targetId: 'program-subject' },
  {
    id: 'rm-record',
    period: '고1 1학기~고3 1학기',
    title: '학기별 생기부 통합 컨설팅 또는 수행평가·생기부 상시 컨설팅',
    targetId: 'program-record',
  },
  { id: 'rm-susi', period: '고3 1학기', title: '대학 수시 지원 전략', targetId: 'program-susi' },
  { id: 'rm-mock', period: '고3 2학기', title: '3:1 모의면접', targetId: 'program-mock' },
];

export const programGroups: ProgramGroup[] = [
  {
    id: 'middle',
    number: '01',
    eyebrow: '중학생',
    cards: [
      {
        id: 'program-self-study',
        name: '자기주도학습/진로 컨설팅',
        period: '중1~중2',
        blurb: '학생에게 맞는 공부 방식을 찾고 관심 분야를 함께 살핍니다.',
        details: [
          {
            title: '자기주도학습 기본 과정 (3개월)',
            summary: '',
            content:
              '목표: 3개월 동안 공부에 자신감을 키웁니다. 6개월 이상 진행했을 때 스스로 공부하는 아이가 되도록 돕습니다. 수업: 오프라인 1회 1시간 30분 내외, 10만 원입니다. 초기에는 주1회로 진행하며, 수업 사이에는 카톡으로 꾸준히 연락하며 관리하고, 이 관리 비용도 수업료에 들어 있습니다. 일정: 아이 상황에 맞춰 정합니다. 처음에는 자주 만나고 갈수록 간격을 넓힙니다. 6개월이 지나면 보통 한 달에 한 번 오프라인으로 만나고 나머지는 카톡으로 관리합니다. 추가 온라인 관리: 아이에게 필요하다고 판단되면 학부모님 동의를 받아 온라인으로 클리닉이 있을 수 있습니다. 정해진 횟수가 있는 서비스는 아닙니다.',
            guideItems: [
              {
                label: '목표',
                text: '3개월 동안 공부에 자신감을 키웁니다. 6개월 이상 진행했을 때 스스로 공부하는 아이가 되도록 돕습니다.',
              },
              {
                label: '수업',
                text: '오프라인 1회 1시간 30분 내외, 10만 원입니다. 초기에는 주1회로 진행하며, 수업 사이에는 카톡으로 꾸준히 연락하며 관리하고, 이 관리 비용도 수업료에 들어 있습니다.',
              },
              {
                label: '일정',
                text: '아이 상황에 맞춰 정합니다. 처음에는 자주 만나고 갈수록 간격을 넓힙니다. 6개월이 지나면 보통 한 달에 한 번 오프라인으로 만나고 나머지는 카톡으로 관리합니다.',
              },
              {
                label: '추가 온라인 관리',
                text: '아이에게 필요하다고 판단되면 학부모님 동의를 받아 온라인으로 클리닉이 있을 수 있습니다. 정해진 횟수가 있는 서비스는 아닙니다.',
              },
            ],
            features: [],
            target: [],
          },
          {
            title: '자기주도학습 그룹 프로그램',
            summary: '읽고, 질문하고, 말하면서 생각을 더 깊게 만듭니다.',
            content:
              '비문학 글과 원서를 읽고 핵심 내용을 정리합니다. 친구들과 해석이 갈리는 부분을 비교하고, 근거를 들어 자신의 생각을 말해 봅니다. 수업 시간 대부분은 근거를 찾아 설명하는 연습에 씁니다.',
            features: [
              '같이 세우고 점검하는 학습 루틴',
              '비문학·원서 독해',
              '토론으로 하는 말하기 연습',
              '면접에 쓸 생각 정리 연습',
            ],
            target: [
              '혼자서는 공부 계획을 이어 가기 힘든 학생',
              '독해력과 사고력을 기르고 싶은 학생',
              '자신의 생각을 말로 잘 전하고 싶은 학생',
            ],
          },
        ],
      },
      {
        id: 'program-pre-hs',
        name: '고등학교 입학 전 컨설팅',
        period: '중3 겨울',
        blurb: '입학 전에 먼저 챙길 과목과 공부 습관을 정합니다.',
        details: [
          {
            title: '고등학교 입학 전 컨설팅',
            summary: '중3 겨울에 고등학교 3년의 첫 계획을 세웁니다.',
            content:
              '진학할 학교의 교육과정과 활동 환경을 먼저 확인합니다. 입학하고 나서 활동을 무리하게 늘리지 않도록, 어떤 과목에서 질문을 키울지와 어떤 공부 습관을 먼저 들일지 순서를 정합니다.',
            features: [
              '진학할 고등학교에 맞춘 생활 계획',
              '학생부와 세특이 쓰이는 방식 이해',
              '진로에 맞춘 활동 순서 짜기',
              '과목 선택과 공부 방향 조언',
            ],
            target: [
              '상위권 고등학교에 진학할 학생',
              '입학 전에 학생부 계획을 세우고 싶은 학생',
              '고등학교 첫 시험이 벌써 걱정되는 학생',
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'admission',
    number: '02',
    eyebrow: '고입 준비',
    cards: [
      {
        id: 'program-essay',
        name: '자기소개서 집중 컨설팅',
        period: '중3 여름방학',
        blurb: '활동을 한 이유와 그때의 생각을 학생이 자신의 말투로 작성합니다.',
        details: [
          {
            title: '자기소개서 집중 컨설팅',
            summary: '학생이 왜 그 활동을 했고 무엇을 생각했는지 문장에 담습니다.',
            content:
              '문장을 예쁘게 고치는 데서 시작하지 않습니다. 학생이 실제로 한 활동을 다시 살펴 질문의 출발점, 선택의 이유, 탐구 과정과 생각의 변화를 찾아냅니다. 그다음 문항에 필요한 내용만 남겨 학생의 말투로 정리합니다.',
            features: [
              '자기소개서 전체 흐름 잡기',
              '경험 고르기와 연결하기',
              '학교별로 강조할 내용 확인',
              '면접에서 나올 질문 미리 뽑기',
            ],
            target: [
              '특목·자사고에 지원할 학생',
              '활동은 많은데 무엇을 써야 할지 막막한 학생',
              '자신만의 이야기를 쓰고 싶은 학생',
            ],
            landing: { href: '/jasoseo-consulting/', label: '자소서 컨설팅' },
          },
        ],
      },
      {
        id: 'program-interview',
        name: '특목·자사고 면접 대비',
        period: '중3 원서접수 후~면접 전 (11~12월)',
        blurb: '학교별 질문에 맞춰 생각을 짧게 말하는 연습을 합니다.',
        details: [
          {
            title: '특목·자사고 면접 대비',
            summary: '짧은 시간 안에 생각을 정리해 말하는 힘을 기릅니다.',
            content:
              '학교마다 질문하는 방식과 평가 기준을 먼저 살핍니다. 예상하지 못한 질문을 받아도 핵심을 잡고 근거를 붙여 답하도록 연습합니다. 학생부와 자소서에 쓴 내용은 학생이 자신의 말로 짧고 정확하게 설명하게 합니다.',
            features: ['3:1 실전 모의면접'],
            target: [
              '실전 면접 경험이 부족한 학생',
              '논리적인 말하기가 어려운 학생',
              '자신의 경험을 설득력 있게 전하고 싶은 학생',
            ],
            landing: { href: '/interview-consulting/', label: '면접 컨설팅' },
          },
          {
            title: '특목·자사고 공통문항 특강',
            summary: '처음 보는 질문을 받아도 생각의 순서를 지키도록 연습합니다.',
            content:
              '자주 나오는 공통문항을 유형별로 나누고, 그 의도를 이해한 뒤 그 의도에 맞게 말하는 연습을 합니다. 연습은 매번 새로운 질문으로 합니다.',
            features: ['공통문항 기출 살펴보기', '유형별 답변 순서 잡기', '즉석 답변 연습', '발표와 전달력 연습'],
            target: [
              '공통문항 답변이 어려운 학생',
              '처음 보는 질문 앞에서 머릿속이 하얘지는 학생',
              '처음 보는 질문에 대응하는 힘을 기르고 싶은 학생',
            ],
          },
        ],
      },
      {
        id: 'program-mock',
        name: '3:1 모의면접',
        period: '중3 11~12월 · 고3 2학기',
        blurb: '면접관 3명 앞에서 학생 1명이 실제 면접처럼 답합니다.',
        details: [
          {
            title: '3:1 모의면접',
            summary: '면접 직후 피드백을 드리고, 그날 저녁에 피드백지를 보내 드립니다.',
            content:
              '면접관 3명과 학생 1명이 마주 앉아 실제 면접과 같은 형식으로 진행합니다. 면접이 끝나면 그 자리에서 피드백을 드립니다. 피드백지는 그날 저녁에 보내 드립니다. 특목·자사고 면접을 앞둔 중3과 대입 면접을 앞둔 고3 2학기 학생이 신청할 수 있습니다.',
            features: [
              '면접관 3명, 학생 1명 실전 형식',
              '면접 직후 피드백',
              '그날 저녁 피드백지 전달',
              '특목·자사고 면접과 대입 면접 모두 진행',
            ],
            target: ['특목·자사고 면접을 앞둔 중3', '대입 면접을 앞두고 실전 연습이 한 번도 없는 고3 2학기 학생'],
            landing: { href: '/mock-interview/', label: '12월 모의면접 신청' },
          },
        ],
      },
    ],
  },
  {
    id: 'high',
    number: '03',
    eyebrow: '고등학생',
    cards: [
      {
        id: 'program-subject',
        name: '진로선택과목 상담',
        period: '고1~고2',
        blurb: '희망 전공에 맞춰 들을 과목 순서를 정합니다.',
        details: [
          {
            title: '진로선택과목 상담',
            summary: '희망 전공을 기준으로 2·3학년에 들을 과목을 정합니다.',
            content:
              '상담 전에 생기부와 희망 진로를 받아 미리 읽습니다. 상담에서는 학생의 희망 전공을 듣고 2·3학년에 들을 과목의 이수 경로를 짭니다. 끝나면 1장짜리 과목 이수 로드맵을 정리해 드립니다.',
            features: [
              '희망 전공에 맞춘 과목 이수 경로',
              '공동교육과정·온라인학교로 들을 수 있는 대안 찾기',
              '세특·탐구와 과목 연결',
            ],
            target: [
              '희망 전공에 맞춰 과목을 고르고 싶은 고1·고2',
              '듣고 싶은 과목이 우리 학교에 없어 고민인 학생',
            ],
          },
        ],
      },
      {
        id: 'program-record',
        name: '생기부·수시 전략',
        period: '고1 1학기~고3 1학기',
        blurb: '',
        details: [
          {
            title: '학기별 생기부 통합 컨설팅',
            summary: '학생부에 탐구의 깊이와 생각의 변화를 담습니다.',
            content:
              '수업에서 생긴 질문을 출발점으로 삼아 독서와 보고서를 설계합니다. 한 학기 동안 학생이 어떤 관점으로 문제를 보았고 질문을 어떻게 키웠는지 활동마다 기록에 남도록 돕습니다.',
            features: [
              '학기별 학생부 흐름 잡기',
              '세특과 탐구활동 주제 정하기',
              '교과와 진로를 잇는 활동 계획',
              '발표와 보고서 방향 잡기',
            ],
            target: [
              '학생부종합전형을 준비하는 학생',
              '활동은 많은데 서로 따로 노는 학생',
              '세특을 깊이 있게 채우고 싶은 학생',
            ],
            landing: { href: '/saenggibu-consulting/', label: '생기부 컨설팅' },
          },
          {
            title: '수행평가·생기부 상시 컨설팅',
            summary: '학생이 제출물에 자신의 생각 과정을 담도록 돕습니다.',
            content:
              '수행평가 주제를 정할 때부터 질문이 너무 넓거나 얕지 않은지 점검합니다. 자료마다 관점을 비교하고 다음 질문을 세우는 과정은 학생이 직접 해 봅니다. 보고서와 발표의 논리는 같이 다듬습니다.',
            features: ['수행평가 주제 좁히기', '탐구 내용 정리', '보고서 초안 피드백', '생기부에 남길 활동 요약'],
            target: [
              '수행평가 주제를 정하지 못해 마감 직전까지 고민하는 학생',
              '탐구 과정을 정리하고 싶은 학생',
              '생기부 기록을 더 탄탄하게 만들고 싶은 학생',
            ],
            landing: { href: '/saenggibu-consulting/', label: '생기부 컨설팅' },
          },
          {
            id: 'program-susi',
            title: '대학 수시 지원 전략',
            summary: '성적과 기록을 함께 읽고 학생의 강점이 살아나는 지원 조합을 찾습니다.',
            content:
              '내신과 학생부의 탐구 깊이를 나란히 놓고 봅니다. 전형마다 학생의 강점과 위험 요소를 나누어 정리하고, 지원할 대학과 학과의 우선순위를 정합니다. 원서마다 맡은 역할이 있어야 합니다.',
            features: ['학생부 내용 평가', '전형별로 맞는 정도 점검', '지원 학과와 대학 조합 비교', '합격 가능성과 위험 요소 점검'],
            target: ['수시 지원을 앞둔 고3', '내신은 정해졌는데 어디까지 써야 할지 모르는 학생', '지원 대학 조합을 짜고 싶은 학생'],
          },
        ],
      },
    ],
  },
];
