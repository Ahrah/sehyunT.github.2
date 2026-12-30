import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  applyCareerCounselingSpaShell,
  assertNoSensitiveCopy,
  buildCareerCounselingPrerenderHtml,
  CAREER_COUNSELING_CANONICAL,
  CAREER_COUNSELING_TITLE,
  careerCounselingPrerenderHtml,
} from './career-counseling-prerender';
import {
  COST_GUIDE_PLAIN,
  JASOSEO_COST_PLAIN,
  KEYWORD_PAGES,
  keywordPageHtml,
  resourcePageHtml,
} from './seo-pages';
import {
  CONSULT_DATE_MAX,
  CONSULT_TIMES,
  COST_GUIDE,
  GRADES,
  SCHOOL_REGIONS,
  careerCounselingStatusLabel,
  consultDateMin,
  consultSlotHint,
  formatKstDateTime,
  isCareerCounselingPath,
  isConsultDate,
  isKnownSchoolRegion,
  isValidMobile,
  nextCareerCounselingStatus,
  validateCareerCounselingForm,
  type CareerCounselingApplicationInput,
} from '../src/lib/careerCounseling';
import {
  buildCareerCounselingNotifyPayload,
  careerCounselingNotifyUrl,
  FORMSUBMIT_ALIAS,
  isFormSubmitAliasReady,
  notifyCareerCounselingApplication,
} from '../src/lib/careerCounselingNotify';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rules = fs.readFileSync(path.join(__dirname, '../firestore.rules'), 'utf-8');

const PUBLIC_PRICE_RE = /만원|60,?000\s*원|"price"\s*:/;

assertNoSensitiveCopy(careerCounselingPrerenderHtml);
assert.equal(careerCounselingPrerenderHtml.includes('경기도 성남시 수정구 창업로 43, 81호'), true);
assert.equal(careerCounselingPrerenderHtml.includes(COST_GUIDE), false);
assert.equal(careerCounselingPrerenderHtml.includes('11월 10일부터 신청 가능합니다.'), false);
assert.equal(careerCounselingPrerenderHtml.includes('class="apply"'), false);
assert.equal(careerCounselingPrerenderHtml.includes('class="apply-cta"'), false);
assert.equal(careerCounselingPrerenderHtml.includes('현재 문의가 많아 잠시 닫아두었습니다.'), true);
assert.equal(careerCounselingPrerenderHtml.includes('&#39;상담 신청&#39;으로 신청부탁드립니다.'), true);
assert.equal(careerCounselingPrerenderHtml.includes('40분'), false);
assert.equal(careerCounselingPrerenderHtml.includes('비수도권'), false);
assert.equal(careerCounselingPrerenderHtml.includes('59.5'), false);
assert.equal(careerCounselingPrerenderHtml.includes('23:00'), false);
assert.equal(careerCounselingPrerenderHtml.includes('진로 컨설팅'), true);
assert.equal(careerCounselingPrerenderHtml.includes('관심 분야와 진로를 함께 살펴봅니다'), true);
assert.equal(careerCounselingPrerenderHtml.includes('1시간 상담 내용'), true);
assert.equal(careerCounselingPrerenderHtml.includes('문자로 일정 정하기'), true);
assert.equal(careerCounselingPrerenderHtml.includes('좋아하는 분야를 오래 탐구할 질문으로'), false);
assert.equal(careerCounselingPrerenderHtml.includes('>WHY<'), false);
assert.equal(careerCounselingPrerenderHtml.includes('>PROGRAM<'), false);
assert.equal(careerCounselingPrerenderHtml.includes('>SCHEDULE<'), false);
assert.equal(careerCounselingPrerenderHtml.includes('>FAQ<'), false);
assert.equal(PUBLIC_PRICE_RE.test(careerCounselingPrerenderHtml), false);
assert.equal(/농협|국민은행|우리은행|신한은행|\d{2,3}-\d{2}-\d{6}/.test(careerCounselingPrerenderHtml), false);

const shell = `<!doctype html><html><head>
<title>old</title>
<meta name="description" content="old" />
<link rel="canonical" href="https://sehyunt.re.kr/" />
<script type="application/ld+json">{"@type":"WebSite"}</script>
<script type="module" src="/assets/index.js"></script>
</head><body>
<div id="root"><div>home</div></div>
</body></html>`;

const applied = applyCareerCounselingSpaShell(shell);
assert.equal(applied.includes(CAREER_COUNSELING_TITLE), true);
assert.equal(applied.includes(CAREER_COUNSELING_CANONICAL), true);
assert.equal(applied.includes('진로 컨설팅'), true);
assert.equal(applied.includes('온라인 진로·선택과목 상담'), false);
assert.equal(applied.includes('<div>home</div>'), false);
assert.equal(PUBLIC_PRICE_RE.test(applied), false);
assert.equal(applied.includes('top-auth'), false);
assert.equal(applied.includes('로그인하고 신청하기'), false);
assert.equal(applied.includes('중1~고1 학생과 관심 분야를 살펴보고'), true);

const withHeroPreload = applyCareerCounselingSpaShell(shell.replace(
  '</head>',
  '<link rel="preload" as="image" type="image/webp" href="/IMG_1441-800.webp" fetchpriority="high" />\n</head>',
));
assert.equal(withHeroPreload.includes('IMG_1441'), false);
assert.equal(withHeroPreload.includes('pretendard-dynamic-subset.min.css'), true);

const withFbPreload = applyCareerCounselingSpaShell(shell.replace(
  '</head>',
  [
    '<link rel="modulepreload" crossorigin href="/assets/site-test.js">',
    '<link rel="modulepreload" crossorigin href="/assets/fb-app-test.js">',
    '<link rel="modulepreload" crossorigin href="/assets/fb-firestore-test.js">',
    '</head>',
  ].join('\n'),
));
assert.equal(withFbPreload.includes('fb-app-test.js'), false);
assert.equal(withFbPreload.includes('fb-firestore-test.js'), false);
assert.equal(withFbPreload.includes('/assets/site-test.js'), true);

for (const page of KEYWORD_PAGES) {
  const html = keywordPageHtml(page);
  assert.equal(html.includes('>진로 컨설팅<'), true, `${page.slug} top nav missing renamed label`);
  assert.equal(html.includes('>비수도권 진로 상담<'), false, `${page.slug} still uses the old nav label`);
  assert.equal(html.includes('>협업 문의<'), true, `${page.slug} top nav missing collab inquiry`);
  assert.equal(html.includes('href="https://booking.kakao.com/short/s-yFjEtAaK"'), true);
  assert.equal(html.includes('class="quiet" href="https://booking.kakao.com/short/s-yFjEtAaK" target="_blank" rel="noopener"'), true);
  assert.equal(PUBLIC_PRICE_RE.test(html), false, `${page.slug} still has a public price`);
  if (page.slug === 'jasoseo-consulting') {
    assert.equal(html.includes(COST_GUIDE_PLAIN), false, 'jasoseo page still points parents to the members archive for the price');
    assert.equal(html.includes(JASOSEO_COST_PLAIN), true);
    assert.equal(html.includes('진로 상담'), false);
    assert.equal(html.includes('진로 컨설팅부터'), true);
    assert.equal(html.includes('진로 컨설팅에서는 무엇을 하나요?'), true);
    assert.equal(html.includes('진학 상담부터 합니다.'), true);
  } else {
    assert.equal(html.includes(COST_GUIDE_PLAIN), true, `${page.slug} is missing the cost guide`);
  }
  assert.equal(html.includes('자료실'), true);
  assert.equal(html.includes('sehyun@sehyunt.re.kr'), true, `${page.slug} is missing the public contact email`);
  assert.equal(html.includes('consultantsyssam@gmail.com'), false, `${page.slug} still has the old contact email`);
}

const saenggibuHtml = keywordPageHtml(KEYWORD_PAGES.find((page) => page.slug === 'saenggibu-consulting')!);
const howIdx = saenggibuHtml.indexOf('생기부 컨설팅은 어떻게 진행되나요?');
const gradeIdx = saenggibuHtml.indexOf('학년별로 무엇을 관리하나요?');
const clubIdx = saenggibuHtml.indexOf('자율탐구보고서·동아리 활동도 학종 기준으로 봅니다');
assert.equal(howIdx !== -1, true);
assert.equal(gradeIdx !== -1, true);
assert.equal(clubIdx !== -1, true);
assert.equal(howIdx < gradeIdx && gradeIdx < clubIdx, true, '학년별 섹션은 진행 방식 다음이어야 합니다');
assert.equal(saenggibuHtml.includes('<h3>고1 — 계열을 정하고 기록의 방향을 잡습니다</h3>'), true);
assert.equal(saenggibuHtml.includes('<h3>고2 — 분야를 좁히고 탐구를 깊게 만듭니다</h3>'), true);
assert.equal(saenggibuHtml.includes('<h3>고3 1학기 — 남은 기록을 채웁니다</h3>'), true);
assert.equal(saenggibuHtml.includes('세특에 학생 자신의 탐구 과정이 드러나도록 수행평가를 준비합니다.'), true);
assert.equal(saenggibuHtml.includes('모든 학년에서 생기부는 매 학기 확인합니다.'), true);
assert.equal(saenggibuHtml.includes('무엇이 남았고 무엇이 비었는지'), false);
assert.equal(saenggibuHtml.includes('세연쌤과 학생의 1:1 개인톡 또는 학부모님을 포함한 단톡방'), true);
assert.equal(saenggibuHtml.includes('학부모님을 포함한 단톡방에서 함께 소통합니다.'), true);
assert.equal(saenggibuHtml.includes('한 학기 200만원 이내'), false);

const membersOnlyHtml = resourcePageHtml({
  id: 'secret-price-faq',
  title: '회원 전용 비용 FAQ',
  description: '한 학기 200만원 이내. 자소서 약 100만원.',
  fileType: 'article',
  content: '[H]비용[/H]\n한 학기 200만원 이내입니다. 자기소개서 완성까지 약 100만원.',
  membersOnly: true,
  category: '대입',
});
assert.equal(membersOnlyHtml.includes('200만원'), false);
assert.equal(membersOnlyHtml.includes('100만원'), false);
assert.equal(membersOnlyHtml.includes('회원 전용'), true);
assert.equal(membersOnlyHtml.includes('한 학기 200만원 이내. 자소서 약 100만원.'), false);

assert.equal(isCareerCounselingPath('/jinro-counseling/'), true);
assert.equal(isCareerCounselingPath('/jinro-counseling'), true);
assert.equal(isCareerCounselingPath('/'), false);
assert.equal(SCHOOL_REGIONS.length, 17);
assert.equal(isKnownSchoolRegion('부산광역시'), true);
assert.equal(isKnownSchoolRegion('서울특별시'), true);
assert.equal(isKnownSchoolRegion('경기도'), true);
assert.equal(isKnownSchoolRegion('인천광역시'), true);
assert.equal(isKnownSchoolRegion('제주특별자치도'), true);
assert.equal(isKnownSchoolRegion('해외'), false);
assert.deepEqual([...GRADES], ['중1', '중2', '중3', '고1']);
assert.equal((GRADES as readonly string[]).includes('고2'), false);
assert.equal(CONSULT_TIMES.at(-1), '22:00');
assert.equal((CONSULT_TIMES as readonly string[]).includes('23:00'), false);
assert.equal(isValidMobile('010-5308-6879'), true);
assert.equal(isValidMobile('02-123-4567'), false);

const appliedAt = Date.parse('2026-10-29T03:00:00.000Z');
assert.equal(consultDateMin(appliedAt), '2026-11-01');
assert.equal(consultSlotHint(appliedAt).includes('2026-11-01부터 2027-02-28까지'), true);
assert.equal(consultSlotHint(appliedAt).includes('2026-11-25'), false);
assert.equal(isConsultDate('2026-11-01', appliedAt), true);
assert.equal(isConsultDate('2026-10-31', appliedAt), false);
assert.equal(isConsultDate('2027-02-28', appliedAt), true);
assert.equal(isConsultDate('2027-03-01', appliedAt), false);
assert.equal(CONSULT_DATE_MAX, '2027-02-28');

const slots = [
  { date: '2026-11-25', time: '15:00' },
  { date: '2026-12-01', time: '19:00' },
  { date: '2026-12-25', time: '22:00' },
] as CareerCounselingApplicationInput['preferredSlots'];

const sample = (overrides: Partial<CareerCounselingApplicationInput> = {}): CareerCounselingApplicationInput => ({
  userId: 'u1',
  email: 'a@b.c',
  childName: '학생',
  schoolName: '서울중학교',
  schoolRegion: '서울특별시',
  grade: '중3',
  careerGoal: '컴퓨터공학',
  preferredSlots: slots,
  phone: '01012345678',
  question: '',
  privacyAgreed: true,
  ...overrides,
});

assert.equal(validateCareerCounselingForm(sample(), appliedAt), null);
assert.equal(validateCareerCounselingForm(sample({ grade: '중1' }), appliedAt), null);
assert.equal(validateCareerCounselingForm(sample({ grade: '중2' }), appliedAt), null);
assert.equal(validateCareerCounselingForm(sample({ schoolRegion: '부산광역시', grade: '고1' }), appliedAt), null);
assert.equal(typeof validateCareerCounselingForm(sample({ schoolRegion: '해외' }), appliedAt), 'string');
assert.equal(typeof validateCareerCounselingForm(sample({ grade: '고2' as CareerCounselingApplicationInput['grade'] }), appliedAt), 'string');
assert.equal(typeof validateCareerCounselingForm(sample({
  preferredSlots: [
    { date: '2026-11-25', time: '15:00' },
    { date: '2026-12-01', time: '19:00' },
    { date: '2026-12-25', time: '23:00' },
  ],
}), appliedAt), 'string');
assert.equal(typeof validateCareerCounselingForm(sample({
  preferredSlots: [
    { date: '2026-10-31', time: '15:00' },
    { date: '2026-12-01', time: '19:00' },
    { date: '2026-12-25', time: '22:00' },
  ],
}), appliedAt), 'string');
assert.equal(validateCareerCounselingForm(sample({
  preferredSlots: [
    { date: '2026-11-01', time: '15:00' },
    { date: '2027-01-15', time: '18:00' },
    { date: '2027-02-28', time: '22:00' },
  ],
}), appliedAt), null);

assert.equal(rules.includes('match /careerCounselingApplications/{applicationId}'), true);
assert.equal(rules.includes('ahrah0365@gmail.com'), true);
assert.equal(/match \/resourceBodies\/\{itemId\}[\s\S]*?allow read: if isSignedIn\(\);/.test(rules), true);
const counselingRules = rules.slice(rules.indexOf('match /careerCounselingApplications/{applicationId}'));
assert.equal(counselingRules.includes('allow read:'), false);
assert.equal(counselingRules.includes('allow list: if isAdmin();'), true);
assert.equal(counselingRules.includes("request.resource.data.status == 'submitted'"), true);
assert.equal(counselingRules.includes("hasOnly(['status', 'updatedAt'])"), true);
assert.equal(counselingRules.includes("request.resource.data.status in ['submitted', 'contacted']"), true);
assert.equal(counselingRules.includes("!('notifyFailed' in request.resource.data)"), true);
assert.equal(counselingRules.includes("hasOnly(['notifyFailed'])"), true);
assert.equal(counselingRules.includes('request.resource.data.notifyFailed == true'), true);
assert.equal(counselingRules.includes("!('notifyFailed' in resource.data)"), true);

const root = path.join(__dirname, '..');
const indexCss = fs.readFileSync(path.join(root, 'src/index.css'), 'utf-8');
assert.equal(indexCss.includes('fonts.googleapis.com'), false);
assert.equal(indexCss.includes('Inter'), false);
assert.equal(indexCss.includes('--color-brand-gray: #555555'), true);

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
assert.equal(indexHtml.includes('rel="preconnect"'), true);
assert.equal(indexHtml.includes('family=Noto+Sans+KR'), true);
assert.equal(indexHtml.includes('display=swap'), true);

const appSrc = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf-8');
const heroStart = appSrc.indexOf('relative overflow-hidden px-6 pb-24');
const heroEnd = appSrc.indexOf('<ProgramsSection');
const heroSrc = appSrc.slice(heroStart, heroEnd === -1 ? appSrc.indexOf('<StrategyMap />') : heroEnd);
assert.equal(heroSrc.includes('whileInView'), false);
assert.equal(heroSrc.includes('opacity: 0'), false);
assert.equal(heroSrc.includes('<HeroPortraitGallery'), true);
const heroGallerySrc = fs.readFileSync(path.join(root, 'src/components/HeroPortraitGallery.tsx'), 'utf-8');
assert.equal(heroGallerySrc.includes('<picture'), true);
assert.equal(heroGallerySrc.includes('IMG_1441-800'), true);

const programsPublic = [
  fs.readFileSync(path.join(root, 'src/data/programs.ts'), 'utf-8'),
  fs.readFileSync(path.join(root, 'src/data/admissionDates.ts'), 'utf-8'),
  fs.readFileSync(path.join(root, 'src/components/ProgramsSection.tsx'), 'utf-8'),
  fs.readFileSync(path.join(root, 'src/components/ProgramRoadmap.tsx'), 'utf-8'),
].join('\n');
assert.equal(programsPublic.includes('학년별 프로그램 로드맵'), true);
assert.equal(programsPublic.includes('PROGRAM ROADMAP'), true);
assert.equal(programsPublic.includes('중1부터 고3까지, 시기별로 맡는 프로그램'), false);
assert.equal(programsPublic.includes('경기도교육청 기준'), true);
assert.equal(programsPublic.includes('학교별 면접일은 요강에서 확인해 주세요'), true);
assert.equal(PUBLIC_PRICE_RE.test(programsPublic), false, 'programs section added a public price');
assert.equal(programsPublic.includes('김포외고'), true);
assert.equal(programsPublic.includes('미확정(학교 요강 확인 전)'), false);
assert.equal(programsPublic.includes('12.4~12.10 17:00(인터넷)'), true);
assert.equal(programsPublic.includes('3:1 모의면접'), true);
assert.equal(programsPublic.includes('program-career'), false);
assert.equal(programsPublic.includes('중1~고1'), false);
assert.equal(programsPublic.includes('중1~고3 로드맵'), true);
assert.equal(programsPublic.includes('학년별로 이어지는 프로그램'), false);
assert.match(programsPublic, /name: '자기주도학습\/진로 컨설팅',\s*period: '중1~중2'/);

const roadmapCss = fs.readFileSync(path.join(root, 'src/index.css'), 'utf-8');
assert.match(roadmapCss, /\.program-map-cell--subject \{\s*grid-column: b3;\s*grid-row: r6 \/ r8;\s*\}/);
assert.equal(roadmapCss.includes('.program-map-cell--career'), false);

const roadmapSrc = fs.readFileSync(path.join(root, 'src/components/ProgramRoadmap.tsx'), 'utf-8');
const stackSrc = roadmapSrc.slice(roadmapSrc.indexOf('className="program-map-stack"'));
const foundation = roadmapSrc.match(/<table className="program-map-foundation">([\s\S]*?)<\/table>/)?.[1] ?? '';
assert.ok(foundation.includes('기초 다지기 · 중1~중3'));
assert.match(foundation, /중1~중2<\/th>\s*<td><Block[^>]*targetId="program-self-study"/);
assert.match(foundation, /중3 겨울<\/th>\s*<td><Block[^>]*targetId="program-pre-hs"/);
assert.doesNotMatch(stackSrc, /targetId="program-(self-study|pre-hs)"/);
assert.doesNotMatch(roadmapCss, /\.program-map-cell--(?:study|prehs)\b/);
assert.match(stackSrc, /고1 · 고2<\/p>\s*<LaneTag>생기부·대입<\/LaneTag>\s*<Block[^>]*targetId="program-subject"/);
assert.equal(programsPublic.includes('40분'), false);
assert.equal(programsPublic.includes('비수도권'), false);

const resourcesSrc = fs.readFileSync(path.join(root, 'src/components/ResourcesSection.tsx'), 'utf-8');
assert.equal(resourcesSrc.includes('hover:bg-blue'), false);
assert.equal(resourcesSrc.includes('SITE.kakaoChannelUrl'), true);
assert.equal(resourcesSrc.includes('SITE.kakaoOpenChatUrl'), true);
assert.equal(resourcesSrc.includes('학종 질문·정보방 들어가기'), true);
const resourcesHeading = resourcesSrc.slice(
  resourcesSrc.indexOf('id="resources"'),
  resourcesSrc.indexOf('Category Tabs'),
);
assert.equal(resourcesHeading.includes('학종 질문·정보방 들어가기'), true);
assert.equal(resourcesHeading.includes('target="_blank"'), true);
assert.equal(resourcesHeading.includes('rel="noopener noreferrer"'), true);

const siteSrc = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf-8');
assert.equal(siteSrc.includes('pf.kakao.com/_xbijSX'), true);
assert.equal(siteSrc.includes("kakaoOpenChatUrl: 'https://open.kakao.com/o/gOsL2GUi'"), true);
assert.equal(siteSrc.includes('sehyun@sehyunt.re.kr'), true);
const footerSrc = appSrc.slice(appSrc.lastIndexOf('<footer'));
assert.equal(footerSrc.includes('학종 질문·정보방 들어가기'), true);
assert.equal(footerSrc.includes('SITE.kakaoOpenChatUrl'), true);
assert.equal(footerSrc.includes('target="_blank"'), true);
assert.equal(footerSrc.includes('rel="noopener noreferrer"'), true);
const prerenderHomeSrc = fs.readFileSync(path.join(root, 'scripts/inject-prerendered-content.ts'), 'utf-8');
const prerenderFooter = prerenderHomeSrc.slice(prerenderHomeSrc.lastIndexOf('<footer'));
assert.equal(prerenderFooter.includes('학종 질문·정보방 들어가기'), true);
assert.equal(prerenderFooter.includes('SITE.kakaoOpenChatUrl'), true);
assert.equal(prerenderFooter.includes('target="_blank" rel="noopener noreferrer"'), true);
assert.equal(siteSrc.includes("adminEmail: 'ahrah0365@gmail.com'"), true);
assert.equal(indexHtml.includes('sehyun@sehyunt.re.kr'), true);
assert.equal(careerCounselingPrerenderHtml.includes('sehyun@sehyunt.re.kr'), true);
assert.equal(careerCounselingPrerenderHtml.includes('consultantsyssam@gmail.com'), false);
assert.equal(indexHtml.includes('consultantsyssam@gmail.com'), false);
assert.equal(siteSrc.includes('consultantsyssam@gmail.com'), false);

const ccCss = fs.readFileSync(path.join(root, 'src/pages/career-counseling.css'), 'utf-8');
assert.equal(ccCss.includes('@import'), false);
assert.equal(ccCss.includes('contain: paint'), true);

const counselingHtmlSrc = fs.readFileSync(path.join(root, 'jinro-counseling/index.html'), 'utf-8');
assert.equal(counselingHtmlSrc.includes('IMG_1441'), false);
assert.equal(counselingHtmlSrc.includes('Noto+Sans+KR'), false);
assert.equal(counselingHtmlSrc.includes('counseling-main.tsx'), true);
assert.equal(counselingHtmlSrc.includes('pretendard-dynamic-subset.min.css'), true);
assert.equal(counselingHtmlSrc.includes('진로 컨설팅 (중1~고1 온라인) | 입시는세연쌤'), true);
assert.equal(counselingHtmlSrc.includes('중3~고1'), false);
assert.equal(counselingHtmlSrc.includes('중1~고1 학생과 관심 분야를 살펴보고'), true);
assert.equal(counselingHtmlSrc.includes('중1~고1 진로 컨설팅.'), false);
assert.equal(counselingHtmlSrc.includes('"name":"진로 컨설팅"'), true);
assert.equal(counselingHtmlSrc.includes('온라인 진로·선택과목 상담'), false);
assert.equal(counselingHtmlSrc.includes('40분'), false);
assert.equal(counselingHtmlSrc.includes('비수도권'), false);

const counselingMain = fs.readFileSync(path.join(root, 'src/counseling-main.tsx'), 'utf-8');
assert.equal(counselingMain.includes('CareerCounselingPage'), true);
assert.equal(counselingMain.includes('./App'), false);
assert.equal(counselingMain.includes('hydrateRoot'), false);
assert.equal(counselingMain.includes('createRoot'), true);

const authGateSrc = fs.readFileSync(path.join(root, 'src/pages/CareerCounselingAuthGate.tsx'), 'utf-8');
assert.equal(authGateSrc.includes("from '../components/AuthModal'"), true);
assert.equal(authGateSrc.includes("import '../index.css'"), true);
assert.equal(fs.existsSync(path.join(root, 'src/components/AuthModal.tsx')), true);
assert.equal(fs.existsSync(path.join(root, 'src/components/AdminDashboard.tsx')), true);
assert.equal(fs.existsSync(path.join(root, 'src/lib/careerCounselingSession.ts')), true);

const mainSrc = fs.readFileSync(path.join(root, 'src/main.tsx'), 'utf-8');
assert.equal(mainSrc.includes('CareerCounselingPage'), false);
assert.equal(mainSrc.includes("import App from './App.tsx'"), true);

const sessionSrc = fs.readFileSync(path.join(root, 'src/lib/careerCounselingSession.ts'), 'utf-8');
assert.equal(sessionSrc.includes("import('firebase/firestore')"), false);
assert.equal(sessionSrc.includes("import('./firestoreApi')"), true);
const addDocAt = sessionSrc.indexOf('await addDoc');
const tryAt = sessionSrc.indexOf('try {', addDocAt);
const notifyAt = sessionSrc.indexOf('await notifyCareerCounselingApplication');
assert.equal(addDocAt !== -1 && tryAt > addDocAt && notifyAt > tryAt, true);
assert.equal(sessionSrc.slice(addDocAt, tryAt).includes('catch'), false);
assert.equal(sessionSrc.slice(notifyAt).includes('catch (err)'), true);
assert.equal(sessionSrc.slice(notifyAt).includes('notifyFailed: true'), true);
assert.equal(sessionSrc.slice(notifyAt).includes('throw'), false);
assert.equal(sessionSrc.includes('notifyCareerCounselingApplication(created.id)'), true);
assert.equal(sessionSrc.includes('notifyCareerCounselingApplication(record'), false);

const notifySrc = fs.readFileSync(path.join(root, 'src/lib/careerCounselingNotify.ts'), 'utf-8');
assert.equal(notifySrc.includes('FORMSUBMIT_ALIAS'), true);
assert.equal(notifySrc.includes('https://formsubmit.co/ajax/${alias.trim()}'), true);
assert.equal(notifySrc.includes('CAREER_COUNSELING_NOTIFY_EMAIL'), false);
assert.equal(notifySrc.includes('consultantsyssam@gmail.com'), false);
assert.equal(notifySrc.includes('_replyto'), false);
assert.equal(notifySrc.includes('_honey'), true);
assert.equal(sessionSrc.includes('consultantsyssam@gmail.com'), false);
assert.equal(fs.readFileSync(path.join(root, 'src/lib/careerCounseling.ts'), 'utf-8').includes('consultantsyssam@gmail.com'), false);
assert.equal(fs.readFileSync(path.join(root, 'scripts/career-counseling-prerender.ts'), 'utf-8').includes('careerCounselingNotify'), false);

assert.equal(FORMSUBMIT_ALIAS, '98ced276c2a162b675682e1867a91498');
assert.equal(isFormSubmitAliasReady(), true);
assert.equal(isFormSubmitAliasReady('PENDING_FORMSUBMIT_ALIAS'), false);
assert.equal(isFormSubmitAliasReady(''), false);
assert.equal(isFormSubmitAliasReady('consultantsyssam@gmail.com'), false);
assert.equal(isFormSubmitAliasReady('c277d8d5f1ett209149848e390b9b5cc'), true);
assert.equal(careerCounselingNotifyUrl(), 'https://formsubmit.co/ajax/98ced276c2a162b675682e1867a91498');
assert.equal(careerCounselingNotifyUrl('consultantsyssam@gmail.com'), null);
assert.equal(
  careerCounselingNotifyUrl('c277d8d5f1ett209149848e390b9b5cc'),
  'https://formsubmit.co/ajax/c277d8d5f1ett209149848e390b9b5cc',
);
assert.equal((careerCounselingNotifyUrl('c277d8d5f1ett209149848e390b9b5cc') || '').includes('consultantsyssam@gmail.com'), false);
assert.equal((careerCounselingNotifyUrl() || '').includes('@'), false);

const notifyPayload = buildCareerCounselingNotifyPayload('app-1');
assert.deepEqual(notifyPayload, {
  _subject: '새 진로 컨설팅 신청 1건',
  _template: 'table',
  _captcha: 'false',
  _honey: '',
  신청_ID: 'app-1',
  안내: '관리자 화면에서 확인해 주세요',
});
assert.equal('_replyto' in notifyPayload, false);
assert.equal(notifyPayload._honey, '');
const personalKeys = [
  'name', '학생_이름', '계정_이메일', 'email', '_replyto', '휴대폰', 'phone',
  '학년', 'grade', '재학_학교', 'schoolName', '학교_소재', 'schoolRegion',
  '희망_진로', 'careerGoal', '질문', 'question', '희망_일정', 'preferredSlots',
  '회원_ID', 'userId', '상품', 'productName', '금액', 'price', '상태', 'status',
  '개인정보_동의', 'privacyAgreed', '신청_시각_KST',
];
for (const key of personalKeys) {
  assert.equal(key in notifyPayload, false, `payload still has personal field ${key}`);
}
const payloadText = JSON.stringify(notifyPayload);
assert.equal(payloadText.includes('parent@example.com'), false);
assert.equal(payloadText.includes('김세연'), false);
assert.equal(payloadText.includes('010-5308-6879'), false);
assert.equal(payloadText.includes('○○고등학교'), false);
assert.equal(payloadText.includes('생명과학'), false);
assert.equal(payloadText.includes('consultantsyssam@gmail.com'), false);

function assertNoRawNotifyEmail(dir: string) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) {
      assertNoRawNotifyEmail(full);
      continue;
    }
    if (!/\.(ts|tsx|js|css|html)$/.test(name)) continue;
    const text = fs.readFileSync(full, 'utf-8');
    assert.equal(text.includes('consultantsyssam@gmail.com'), false, `${full} still has the raw notify email`);
  }
}
assertNoRawNotifyEmail(path.join(root, 'src'));

const originalFetch = globalThis.fetch;
const fetchCalls: { url: string; init?: RequestInit }[] = [];
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  fetchCalls.push({ url: String(input), init });
  return new Response(JSON.stringify({ success: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}) as typeof fetch;
try {
  await notifyCareerCounselingApplication('app-1', 'PENDING_FORMSUBMIT_ALIAS');
  assert.equal(fetchCalls.length, 0, 'placeholder alias must skip the network call');
  await notifyCareerCounselingApplication('app-1', 'consultantsyssam@gmail.com');
  assert.equal(fetchCalls.length, 0, 'raw email must not be used as the endpoint');
  await notifyCareerCounselingApplication('app-1', 'c277d8d5f1ett209149848e390b9b5cc');
  assert.equal(fetchCalls.length, 1);
  assert.equal(fetchCalls[0].url, 'https://formsubmit.co/ajax/c277d8d5f1ett209149848e390b9b5cc');
  assert.equal(fetchCalls[0].url.includes('@'), false);
  assert.equal(fetchCalls[0].url.includes('consultantsyssam@gmail.com'), false);
  const sent = JSON.parse(String(fetchCalls[0].init?.body));
  assert.equal('_replyto' in sent, false);
  assert.equal(sent._honey, '');
  assert.equal(sent._subject, '새 진로 컨설팅 신청 1건');
  assert.equal(sent.신청_ID, 'app-1');
  assert.equal(sent.안내, '관리자 화면에서 확인해 주세요');
  for (const key of personalKeys) {
    assert.equal(key in sent, false, `posted payload still has personal field ${key}`);
  }
} finally {
  globalThis.fetch = originalFetch;
}
assert.equal(careerCounselingStatusLabel('contacted'), '연락함');
assert.equal(nextCareerCounselingStatus('submitted'), 'contacted');
assert.equal(nextCareerCounselingStatus('contacted'), 'submitted');
assert.equal(formatKstDateTime(new Date('2026-10-29T15:00:00.000Z')), '2026-10-30 00:00 KST');

const firestoreApiSrc = fs.readFileSync(path.join(root, 'src/lib/firestoreApi.ts'), 'utf-8');
assert.equal(firestoreApiSrc.includes("from 'firebase/firestore'"), true);
for (const name of ['doc', 'getDoc', 'addDoc', 'collection', 'serverTimestamp', 'updateDoc']) {
  assert.equal(firestoreApiSrc.includes(name), true, `firestoreApi missing ${name}`);
}

assert.match(appSrc, /\['진로 컨설팅 신청', '\/jinro-counseling\/'\],\s*\['모의면접 신청', '\/mock-interview\/'\]/);
assert.equal(appSrc.includes('협업 문의'), true);
assert.equal(appSrc.includes('SITE.collabInquiryUrl'), true);
assert.equal(appSrc.includes('rel="noopener"'), true);
const siteSrcForCollab = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf-8');
assert.equal(siteSrcForCollab.includes("collabInquiryUrl: 'https://booking.kakao.com/short/s-yFjEtAaK'"), true);
const adminSrc = fs.readFileSync(path.join(root, 'src/components/AdminDashboard.tsx'), 'utf-8');
assert.equal(adminSrc.includes('메일 실패'), true);
assert.equal(adminSrc.includes('notifyFailed'), true);
const careerCopy = fs.readFileSync(path.join(root, 'src/lib/careerCounseling.ts'), 'utf-8');
assert.equal(careerCopy.includes('중3~고1'), false);
assert.equal(careerCopy.includes('중1~고1'), true);
assert.equal(careerCopy.includes('10만 원'), true);
assert.equal(careerCopy.includes('비용은 1회 1시간에 10만 원입니다.'), true);
assert.equal(careerCopy.includes('CAREER_COUNSELING_APPLICATIONS_OPEN = false'), true);
assert.equal(careerCopy.includes('CAREER_COUNSELING_APPLY_URL = SITE.consultUrl'), true);
assert.equal(
  careerCopy.includes("현재 문의가 많아 잠시 닫아두었습니다. 우측 상단의 '상담 신청'으로 신청부탁드립니다."),
  true,
);
assert.equal(careerCopy.includes('관심 분야를 진로 설계로 고르고'), true);
assert.equal(careerCopy.includes('희망 진로는 추가 문의 칸에 적습니다'), true);
assert.equal(careerCopy.includes('로그인한 뒤'), false);
assert.equal(appSrc.includes('CareerCounselingClosedModal'), true);
assert.equal(appSrc.includes('onCareerCounselingClosed'), true);
assert.equal(appSrc.includes("['비수도권 진로 상담', '/jinro-counseling/']"), false);
assert.equal(appSrc.includes("['진로 상담', '/jinro-counseling/']"), false);
assert.equal(heroGallerySrc.includes("aspectRatio: '4 / 5'"), true);
assert.equal(heroGallerySrc.includes('aspect-[4/5]'), true);

const siteConsult = fs.readFileSync(path.join(root, 'src/config/site.ts'), 'utf-8');
assert.equal(siteConsult.includes("consultUrl: 'https://tally.so/r/KYrWDz'"), true);

const ccPageSrc = fs.readFileSync(path.join(root, 'src/pages/CareerCounselingPage.tsx'), 'utf-8');
assert.equal(ccPageSrc.includes("from 'motion/react'"), false);
assert.equal(ccPageSrc.includes("from '../components/AuthModal'"), false);
assert.equal(ccPageSrc.includes("from '../lib/firebase'"), false);
assert.equal(ccPageSrc.includes('CareerCounselingAuthGate'), false);
assert.equal(ccPageSrc.includes('CAREER_COUNSELING_CLOSED_MESSAGE'), true);
assert.equal(ccPageSrc.includes('CAREER_COUNSELING_APPLY_URL'), true);
assert.equal(ccPageSrc.includes('isCareerCounselingOpen'), true);
assert.equal(ccPageSrc.includes('<form'), false);
assert.equal(ccPageSrc.includes('로그인하고 신청하기'), false);
assert.equal(ccPageSrc.includes('eligibilityConfirmed'), false);
assert.equal(ccPageSrc.includes('59.5'), false);
assert.equal(ccPageSrc.includes('40분'), false);
assert.equal(ccPageSrc.includes('eyebrow'), false);

const openPrerender = buildCareerCounselingPrerenderHtml(0, true);
assert.equal(openPrerender.includes('class="apply-cta"'), true);
assert.equal(openPrerender.includes('https://tally.so/r/KYrWDz'), true);
assert.equal(openPrerender.includes(COST_GUIDE), true);
assert.equal(openPrerender.includes('<form'), false);
assert.equal(openPrerender.includes('로그인하고 신청하기'), false);
assert.equal(openPrerender.includes('현재 문의가 많아 잠시 닫아두었습니다.'), false);

const deployYml = fs.readFileSync(path.join(root, '.github/workflows/deploy.yml'), 'utf-8');
assert.equal(deployYml.includes("cron: '17 18 * * *'"), true);
assert.equal(deployYml.includes('5 15 9 11'), false);
assert.equal(deployYml.includes('CAREER_COUNSELING_OPEN_AT'), false);

console.log('✅ career counseling checks passed');
