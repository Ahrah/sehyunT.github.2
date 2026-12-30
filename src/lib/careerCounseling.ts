import { SITE } from '../config/site';
import { CAREER_COUNSELING_SLUG } from './careerCounselingPath';

export { CAREER_COUNSELING_SLUG, isCareerCounselingPath } from './careerCounselingPath';
export const CAREER_COUNSELING_PATH = `/${CAREER_COUNSELING_SLUG}/`;
export const CAREER_COUNSELING_COLLECTION = 'careerCounselingApplications';

export const CAREER_COUNSELING_PRODUCT = '진로 컨설팅';
/** Stored on the signed-in application record (owner/admin only). Not shown as a raw number on public pages. */
export const CAREER_COUNSELING_PRICE = 100000;
export const COST_GUIDE = '비용은 1회 1시간에 10만 원입니다.';
export const RESOURCES_HREF = '/#resources';

/** 입금 기한이 상담 이틀 전이라, 신청일(한국 시간) 기준 3일 뒤부터 고를 수 있어요. */
export const CONSULT_LEAD_DAYS = 3;
export const CONSULT_DATE_MAX = '2027-02-28';
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** Calendar date in Asia/Seoul. Does not use the visitor's or the server's local timezone. */
export function kstDateString(nowMs: number = Date.now()): string {
  return new Date(nowMs + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Wall clock in Asia/Seoul. Independent of the browser or server timezone. */
export function formatKstDateTime(value: Date, withSeconds = false): string {
  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  };
  if (withSeconds) options.second = '2-digit';
  const parts = new Intl.DateTimeFormat('en-US', options).formatToParts(value);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';
  const hour = get('hour') === '24' ? '00' : get('hour');
  const clock = withSeconds ? `${hour}:${get('minute')}:${get('second')}` : `${hour}:${get('minute')}`;
  return `${get('year')}-${get('month')}-${get('day')} ${clock} KST`;
}

export function formatPreferredSlots(
  slots: readonly { date?: string; time?: string }[] | null | undefined,
): string {
  if (!slots?.length) return '없음';
  return slots
    .map((slot, index) => `${index + 1}. ${slot?.date || '날짜 없음'} ${slot?.time || '시간 없음'}`)
    .join('\n');
}

export const CAREER_COUNSELING_STATUS_NEW = 'submitted';
export const CAREER_COUNSELING_STATUS_CONTACTED = 'contacted';

export function careerCounselingStatusLabel(status: string | null | undefined): string {
  return status === CAREER_COUNSELING_STATUS_CONTACTED ? '연락함' : '신규';
}

export function nextCareerCounselingStatus(status: string | null | undefined): 'submitted' | 'contacted' {
  return status === CAREER_COUNSELING_STATUS_CONTACTED
    ? CAREER_COUNSELING_STATUS_NEW
    : CAREER_COUNSELING_STATUS_CONTACTED;
}

export function addCalendarDays(isoDate: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return '';
  const next = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days));
  return next.toISOString().slice(0, 10);
}

export function consultDateMin(nowMs: number = Date.now()): string {
  return addCalendarDays(kstDateString(nowMs), CONSULT_LEAD_DAYS);
}

export function msUntilNextKstMidnight(nowMs: number = Date.now()): number {
  const kst = new Date(nowMs + KST_OFFSET_MS);
  const nextMidnight = Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate() + 1) - KST_OFFSET_MS;
  return Math.max(nextMidnight - nowMs, 0);
}

/**
 * 진로 컨설팅 신청 접수 스위치.
 * false면 홈의 '진로 컨설팅 신청'은 안내 팝업만 띄우고, /jinro-counseling/에서도 Tally 신청 링크를 열지 않아요.
 * 다시 열려면 true로 바꾸세요. 신청은 SITE.consultUrl(Tally)로 연결됩니다.
 */
export const CAREER_COUNSELING_APPLICATIONS_OPEN = false;

/** 신청 중단 안내. 홈 팝업·신청 페이지에 글자 그대로 씁니다. */
export const CAREER_COUNSELING_CLOSED_MESSAGE =
  "현재 문의가 많아 잠시 닫아두었습니다. 우측 상단의 '상담 신청'으로 신청부탁드립니다.";

/** 신청 버튼이 여는 주소. 홈 우측 상단 '상담 신청'과 같습니다. */
export const CAREER_COUNSELING_APPLY_URL = SITE.consultUrl;

export function isCareerCounselingOpen(_nowMs: number = Date.now()): boolean {
  return CAREER_COUNSELING_APPLICATIONS_OPEN;
}

export const CONSULT_TIMES = [
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
] as const;

export const GRADES = ['중1', '중2', '중3', '고1'] as const;

export const SCHOOL_REGIONS = [
  '서울특별시',
  '부산광역시',
  '대구광역시',
  '인천광역시',
  '광주광역시',
  '대전광역시',
  '울산광역시',
  '세종특별자치시',
  '경기도',
  '강원특별자치도',
  '충청북도',
  '충청남도',
  '전북특별자치도',
  '전라남도',
  '경상북도',
  '경상남도',
  '제주특별자치도',
] as const;

export const BIZ_INFO = {
  name: SITE.name,
  ceo: SITE.founder,
  address: SITE.address,
  phone: SITE.phone,
  phoneHref: SITE.phoneHref,
  email: SITE.email,
  instagram: SITE.instagramHandle,
} as const;

export const PAGE_META = {
  title: '진로 컨설팅 (중1~고1 온라인) | 입시는세연쌤',
  description:
    '중1~고1 학생과 관심 분야를 살펴보고 학교, 과목, 탐구 주제를 함께 정합니다. 온라인으로 1시간 상담하며 전국 어디서든 신청하실 수 있습니다.',
  canonical: `${SITE.domain}${CAREER_COUNSELING_PATH}`,
};

export const ELIGIBILITY_NOTE = {
  label: '대상',
  text: '중1~고1 학생은 사는 지역과 상관없이 신청할 수 있습니다.',
} as const;

export const HERO_COPY = {
  tag: '중1~고1 · 전국 온라인',
  titleBefore: '관심 분야와 진로를 함께 살펴봅니다',
  titleEm: '진로 컨설팅',
  lead: '중1~고1 학생은 사는 곳과 상관없이 신청할 수 있습니다. 온라인으로 1시간 상담하며, 비용은 10만 원입니다.',
  chips: ['온라인 1회 1시간', '10만 원', '상담 2일 전까지 입금'],
} as const;

export const WHY_COPY = {
  title: '관심 분야와 진로를 함께 살펴봅니다',
  paragraphs: [
    '적성검사 결과만 보고 진로를 정하지는 않습니다. 학생이 계속 궁금해하는 질문, 읽고 싶어 하는 글, 자료를 다루는 방법과 공부하는 태도를 함께 살펴봅니다. 이를 토대로 관심 분야를 좁히고 학교, 과목, 탐구 주제를 함께 정합니다.',
    '좋아하는 분야는 있지만 무엇부터 해야 할지 모르는 학생, 희망 진로가 자주 바뀌는 학생과 상담합니다.',
  ],
} as const;

export const PROGRAM_INTRO = {
  title: '1시간 상담 내용',
  text: '학생의 관심 분야와 공부 방법을 먼저 물어봅니다. 그다음 탐구할 질문을 제안하고, 읽을 책과 조사할 자료를 정하면서 탐구 계획을 함께 세웁니다. 고등학교를 고를 때 살펴볼 기준도 정리합니다.',
} as const;

export const SCHEDULE_TITLE = '신청부터 상담까지';

export const APPLY_INTRO = '신청서를 작성해 주시면 제가 문자로 연락드려 상담 일정을 정하겠습니다.';

export const APPLY_SUCCESS_BODY =
  '제가 문자로 연락드려 상담 일정을 정하고 입금 계좌를 알려 드리겠습니다. 상담 2일 전까지 학생 이름으로 입금해 주시면 예약이 확정됩니다.';

export const SUBMIT_LABEL = '진로 컨설팅 신청하기';

export const SCHOOL_PLACEHOLDER = '예: ○○중학교, ○○고등학교';
export const QUESTION_PLACEHOLDER = '진로나 공부에 관해 상담하고 싶은 내용을 적어 주세요.';
export function consultSlotHint(nowMs: number = Date.now()): string {
  const min = consultDateMin(nowMs);
  return `${min}부터 ${CONSULT_DATE_MAX}까지 상담 날짜를 고르실 수 있습니다. 상담 이틀 전까지 입금하셔야 하므로 신청일(한국 시간)로부터 3일 뒤의 날짜부터 선택할 수 있습니다. 시작 시간은 오후 3시부터 밤 10시까지입니다. 문자로 일정을 정한 뒤, 상담 2일 전까지 학생 이름으로 입금해 주시면 예약이 확정됩니다.`;
}

export const PROGRAM_STEPS = [
  {
    n: 'STEP 1',
    title: '신청서',
    items: [
      '신청서에서 관심 분야를 진로 설계로 고르고, 학생 이름·연락처·학년/학교를 적어 주세요.',
      '희망 진로는 추가 문의 칸에 적습니다. 일정은 문자로 정합니다.',
    ],
    main: false,
  },
  {
    n: 'STEP 2',
    title: '일정 확정과 입금',
    items: [
      '문자로 일정을 정한 다음 입금 안내를 보내 드립니다.',
      '상담 2일 전까지 학생 이름으로 입금해 주시면 예약이 확정됩니다.',
      '입금 계좌는 문자로 따로 알려 드립니다.',
    ],
    main: true,
  },
  {
    n: 'STEP 3',
    title: '온라인 1시간',
    items: ['정한 시간에 온라인으로 상담합니다.'],
    main: false,
  },
] as const;

export const SCHEDULE_CARDS = [
  { h: '대상', big: '중1~고1', p: '전국 어디서나', red: false },
  { h: '진행', big: '온라인 1시간', p: '문자로 일정 정하기', red: false },
  { h: '비용', big: '10만 원', p: '상담 2일 전까지 입금', red: true },
  { h: '입금자명', big: '학생 이름', p: '입금 계좌는 문자로 따로 알려 드립니다', red: false },
] as const;

export const REFUND_ITEMS = [
  '상담 2일 전까지 취소하시면 전액 환불해 드립니다.',
  '상담 전날과 당일에 취소하시면 환불해 드리지 않습니다.',
] as const;

export const PAY_GUIDE =
  '신청서를 보내 주시면 문자로 상담 일정을 정하겠습니다. 입금 계좌도 문자로 따로 알려 드립니다. 상담 2일 전까지 학생 이름으로 입금해 주시면 예약이 확정됩니다.';

export const FAQS: { q: string; a: string }[] = [
  {
    q: '결제는 언제 하나요?',
    a: '일정이 정해지면 문자로 입금 계좌를 알려 드립니다. 상담 2일 전까지 입금해 주시면 예약이 확정됩니다.',
  },
  {
    q: '환불은 어떻게 되나요?',
    a: '상담 2일 전까지 취소하시면 전액 환불해 드립니다. 상담 전날과 당일에 취소하시면 환불해 드리지 않습니다.',
  },
  {
    q: '서울·경기에 살아도 신청할 수 있나요?',
    a: '네, 신청하실 수 있습니다. 온라인으로 상담하므로 지역에 따른 제한이 없습니다.',
  },
  {
    q: '희망 진로가 아직 없어요.',
    a: '신청서의 추가 문의 칸에 지금 고민 중인 진로를 적어 주세요. 상담할 때 학생이 어떤 분야를 궁금해하는지부터 함께 살펴보겠습니다.',
  },
];

export type PreferredSlot = { date: string; time: string };

export type CareerCounselingApplicationInput = {
  userId: string;
  email: string;
  childName: string;
  schoolName: string;
  schoolRegion: string;
  grade: (typeof GRADES)[number];
  careerGoal: string;
  preferredSlots: [PreferredSlot, PreferredSlot, PreferredSlot];
  phone: string;
  question: string;
  privacyAgreed: boolean;
};

export function normalizePhone(value: string): string {
  return value.replace(/[^\d]/g, '');
}

export function formatPhone(value: string): string {
  const digits = normalizePhone(value).slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export function isValidMobile(value: string): boolean {
  return /^01[016789]\d{7,8}$/.test(normalizePhone(value));
}

export function isKnownSchoolRegion(region: string): boolean {
  return (SCHOOL_REGIONS as readonly string[]).includes(region);
}

export function isConsultDate(date: string, nowMs: number = Date.now()): boolean {
  return !!date && date >= consultDateMin(nowMs) && date <= CONSULT_DATE_MAX;
}

export function isConsultTime(time: string): boolean {
  return (CONSULT_TIMES as readonly string[]).includes(time);
}

export function validateCareerCounselingForm(
  input: CareerCounselingApplicationInput,
  nowMs: number = Date.now(),
): string | null {
  if (!input.schoolName.trim()) return '재학 학교명을 적어 주세요.';
  if (!isKnownSchoolRegion(input.schoolRegion)) return '학교 소재 시·도를 선택해 주세요.';
  if (!(GRADES as readonly string[]).includes(input.grade)) return '학년을 선택해 주세요.';
  if (!input.careerGoal.trim()) return '희망 진로를 적어 주세요.';
  if (!isValidMobile(input.phone)) return '문자 수신 가능한 휴대폰 번호를 확인해 주세요.';
  if (!input.privacyAgreed) return '개인정보 수집·이용에 동의해 주세요.';

  const min = consultDateMin(nowMs);
  for (let i = 0; i < input.preferredSlots.length; i += 1) {
    const slot = input.preferredSlots[i];
    if (!isConsultDate(slot.date, nowMs) || !isConsultTime(slot.time)) {
      return `희망 일정 ${i + 1}의 날짜와 시작 시간을 상담 기간(${min} ~ ${CONSULT_DATE_MAX}, 15:00~22:00) 안에서 선택해 주세요.`;
    }
  }

  return null;
}

export function toCareerCounselingRecord(input: CareerCounselingApplicationInput) {
  const error = validateCareerCounselingForm(input);
  if (error) throw new Error(error);

  return {
    userId: input.userId,
    email: input.email,
    childName: input.childName,
    schoolName: input.schoolName.trim(),
    schoolRegion: input.schoolRegion,
    grade: input.grade,
    careerGoal: input.careerGoal.trim(),
    preferredSlots: input.preferredSlots,
    phone: formatPhone(input.phone),
    question: input.question.trim() || null,
    privacyAgreed: true,
    productName: CAREER_COUNSELING_PRODUCT,
    price: CAREER_COUNSELING_PRICE,
    status: 'submitted' as const,
  };
}
