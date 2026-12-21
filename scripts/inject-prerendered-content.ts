/**
 * Prerender Home Page Content
 * 
 * Generates static HTML for the home page content to improve SEO.
 * This runs after the main Vite build and injects real content into index.html.
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import { SITE } from '../src/config/site';
import { ADMISSION_CYCLE, ADMISSION_SOURCE_NOTE, officeWindows, schoolGroups } from '../src/data/admissionDates';
import { daeipArchive } from '../src/data/daeipArchive';
import { programGroups, programRoadmap } from '../src/data/programs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const htmlText = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);

const DIST_DIR = path.join(__dirname, '../dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

// Extract the static content from the home page
const homePageContent = `
<div class="min-h-screen bg-brand-bg text-brand-text font-sans antialiased">
  <main class="home-width-scope">
    <!-- Hero Section -->
    <section class="relative overflow-hidden pt-48 pb-32 px-6 lg:px-8">
      <div class="mx-auto max-w-7xl">
        <div class="mb-10 inline-flex items-center gap-2 rounded-sm border-l-2 border-brand-accent bg-brand-secondary px-4 py-2 text-xs font-bold uppercase tracking-widest text-brand-text">
          학생마다 다른 길을 설계합니다
        </div>
        <div class="[container-type:inline-size]">
          <p class="mb-3 text-[clamp(0.8rem,6.55cqw,3.28rem)] font-black leading-[1.08] text-black [letter-spacing:-0.075em] [word-spacing:0.075em]">중3부터 고3까지</p>
          <h1 class="mb-8 text-[clamp(1rem,8.5cqw,4.25rem)] font-black leading-[1.08] [letter-spacing:-0.07em] [word-spacing:0.07em]">
            <span class="text-brand-accent whitespace-nowrap">입시 전략과 실행을 함께</span>
          </h1>
        </div>
        <p class="home-body-copy text-lg md:text-xl text-brand-gray leading-relaxed max-w-xl mb-12 font-normal">
          학생이 스스로 답을 찾을 수 있도록, 무엇을 더 알아보고 어떻게 준비할지 함께 고민합니다. 그 고민의 과정이 자소서와 학생부, 면접에서 드러나도록 합니다.
        </p>
        <nav aria-label="컨설팅 바로가기" class="flex flex-wrap gap-3">
          <a href="/jinro-counseling/">진로 컨설팅</a>
          <a href="/saenggibu-consulting/">생기부 컨설팅</a>
          <a href="/jasoseo-consulting/">자소서 컨설팅</a>
          <a href="/interview-consulting/">면접 컨설팅</a>
        </nav>
        
        <div class="mt-20 grid grid-cols-2 gap-12 border-t border-brand-light-gray pt-12 max-w-lg">
          <div>
            <div class="text-3xl font-black tracking-tighter text-brand-text">8+</div>
            <div class="text-[14px] text-[#71717A] uppercase tracking-[0.2em] mt-2 font-bold">Years Exp</div>
          </div>
          <div>
            <div class="text-3xl font-black tracking-tighter text-brand-text">1:1</div>
            <div class="text-[14px] text-[#71717A] uppercase tracking-[0.2em] mt-2 font-bold">맞춤 컨설팅</div>
          </div>
        </div>
      </div>
    </section>

    <div class="home-section-gap" aria-hidden="true"></div>
    <!-- Programs Section -->
    <section id="programs" aria-label="프로그램" class="py-48 px-6 lg:px-12 max-w-7xl mx-auto">
      <div class="mb-16">
        <p class="home-body-copy text-brand-gray max-w-xl font-normal text-base md:text-lg leading-[1.6] mt-8">
          중1~고3 로드맵
        </p>
      </div>
      <h3>학년별 프로그램 로드맵</h3>
      <p>PROGRAM ROADMAP</p>
      <h4>01 · 학습·진로</h4>
      <p>기초 다지기 · 중1~중3</p>
      <ul>
        ${programRoadmap.filter((item) => item.targetId === 'program-self-study' || item.targetId === 'program-pre-hs').map((item) => `<li>${item.period} — ${item.title}${item.steps ? ` → ${item.steps.join(' → ')}` : ''}</li>`).join('\n        ')}
      </ul>
      <h4>고입·생기부·대입</h4>
      <ol>
        ${programRoadmap.filter((item) => item.targetId !== 'program-self-study' && item.targetId !== 'program-pre-hs').map((item) => `<li>${item.period} — ${item.title}${item.steps ? ` → ${item.steps.join(' → ')}` : ''}</li>`).join('\n        ')}
      </ol>
      <p>중3 12월 고입 일정 · 경기도교육청 기준 · 원서 12.4~12.10 · 자소서 12.15~12.16 · 면접 12.17~12.24</p>
      <p>고입 일정은 2027학년도 경기도교육청 기준이며, 학교별 면접일은 요강에서 확인해 주세요.</p>
      <h3>${ADMISSION_CYCLE} 특목·자사고 원서접수 기간</h3>
      <ul>
        ${officeWindows.map((office) => `<li>${office.region}: ${office.apply}${office.note ? ` (${office.note})` : ''}${office.extras ? ` · ${office.extras.map((extra) => `${extra.label} ${extra.value}`).join(', ')}` : ''}</li>`).join('\n        ')}
      </ul>
      ${schoolGroups.map((group) => `
      <h4>${group.label}</h4>
      <ul>
        ${group.schools.map((school) => `<li>${school.name}${school.officePlan ? ' (교육청 기준)' : ''}: 원서 ${school.apply} · 자소서 ${school.essay} · 면접 ${school.interview} · 최종발표 ${school.result}</li>`).join('\n        ')}
      </ul>`).join('\n      ')}
      <p>${ADMISSION_SOURCE_NOTE}</p>
      <section id="daeip-dates" class="mt-8 scroll-mt-28 rounded-[2rem] border border-brand-ink/10 bg-brand-paper p-6 sm:p-10">
        <p>2027학년도 대입</p>
        <h3>수시 원서접수·면접 일정</h3>
        <p>수시 원서접수와 면접은 끝났습니다. 대학별 학생부교과·학생부종합 면접일과 수능최저학력기준은 아래에서 펼쳐 볼 수 있습니다.</p>
        <ul>${daeipArchive.overview.map((item) => `<li>${htmlText(item.label)}: ${htmlText(item.date)} · ${htmlText(item.note)} (<a href="${htmlText(item.href)}">${htmlText(item.sourceLabel)}</a>)</li>`).join('')}</ul>
        <details id="daeip-universities"><summary>대학별 일정 보기</summary>
        <p>${htmlText(daeipArchive.note)}</p>
        ${daeipArchive.schools.map((school) => `<details><summary>${htmlText(school.name)} · 원서 ${htmlText(school.apply)}</summary><ul>${school.tracks.map((track) => `<li>${htmlText(track.name)} · 면접 ${htmlText(track.interview)} · 수능최저 ${htmlText(track.minimum)}</li>`).join('')}</ul><p>${school.sources.map((source) => `<a href="${htmlText(source.href)}">${htmlText(source.label)}</a>`).join(' · ')}</p></details>`).join('')}
        </details>
      </section>
      ${programGroups.map((group) => `
      <div>
        <h3>${group.number} · ${group.eyebrow}</h3>
        ${group.cards.map((card) => `<h4>${card.name}</h4><p>${card.period} · ${card.blurb}</p>${card.details.map((detail) => {
          const guideHtml = detail.guideItems?.length
            ? `<h5>${detail.title}</h5><dl>${detail.guideItems.map((item) => `<dt>${item.label}</dt><dd>${item.text}</dd>`).join('')}</dl>`
            : `<h5>${detail.title}</h5><p>${detail.content}</p>`;
          return guideHtml;
        }).join('')}`).join('\n        ')}
      </div>`).join('\n      ')}
    </section>

    <div class="home-section-gap" aria-hidden="true"></div>
    <!-- Strategy Map Section -->
    <section class="bg-brand-text py-40 px-6 lg:px-8 text-brand-bg">
      <div class="max-w-7xl mx-auto">
        <p class="text-xs uppercase tracking-[0.5em] text-brand-accent font-black mb-8">How We Work</p>
        <h2 class="text-5xl md:text-7xl font-black tracking-tighter mb-12">합격에 더해 목표를 이루기 위한 성장의 설계</h2>
        <p class="home-body-copy mb-12">질문을 만들고, 범위를 좁히고, 자료를 비교하고, 직접 설명할 수 있을 때까지 탐구의 깊이를 만듭니다.</p>
        <ol class="space-y-8">
          <li><strong>01 관심사를 살핍니다</strong> — 다양한 진로 분야를 제시하고, 학생의 관심을 바탕으로 진로 방향을 정합니다.</li>
          <li><strong>02 질문을 좁힙니다</strong> — 진로에 맞는 목표 학교와 전형을 정하고, 탐구 주제를 선정합니다.</li>
          <li><strong>03 탐구를 깊게 만듭니다</strong> — 각 학년에 맞는 깊이의 탐구를 만들어갑니다.</li>
          <li><strong>04 기록하고 말하는 힘</strong> <span>Do&amp;Refine</span> — 학기 단위로 생기부를 관리하고 면접까지 함께 준비합니다.</li>
        </ol>
      </div>
    </section>

    <!-- What Matters Section -->
    <section class="py-40 px-6 lg:px-8 bg-brand-secondary">
      <div class="max-w-7xl mx-auto">
        <p class="text-xs uppercase tracking-[0.5em] text-brand-accent font-black mb-8">What Matters</p>
        <h2 class="text-5xl md:text-7xl font-black leading-[1.1] tracking-tighter text-brand-text mb-12">
          좋은 전략은 학생을 닮는다
        </h2>
        <div class="space-y-12">
          <div>
            <h3 class="text-2xl font-black mb-6 uppercase tracking-tight">깊어지는 탐구</h3>
            <p class="text-xl text-brand-gray leading-relaxed font-normal max-w-2xl">
              넓은 관심사에서 출발해 질문을 좁히고, 자료를 비교하며 한 단계 더 깊은 후속 탐구로 나아갑니다.
            </p>
          </div>
          <div>
            <h3 class="text-2xl font-black mb-6 uppercase tracking-tight">스스로 설명하는 힘</h3>
            <p class="text-xl text-brand-gray leading-relaxed font-normal max-w-2xl">
              학생이 근거를 찾고 판단하고, 자신의 생각을 기록과 말로 설명할 수 있게 훈련합니다.
            </p>
          </div>
        </div>
      </div>
    </section>

    <div class="home-section-gap" aria-hidden="true"></div>
    <!-- Contact Section -->
    <section class="bg-brand-text py-48 px-6 lg:px-8 text-center text-brand-bg">
      <div class="max-w-5xl mx-auto">
        <p class="text-xs uppercase tracking-[0.5em] text-brand-accent font-black mb-16 md:mb-12">Contact Us</p>
        <h2 class="text-6xl md:text-9xl font-black leading-[0.9] tracking-tighter mb-20 uppercase italic">
          1:1 상담 신청하기
        </h2>
        <div class="flex flex-col sm:flex-row justify-center gap-8 mb-32">
          <a href="${SITE.consultUrl}" target="_blank" rel="noopener noreferrer" class="flex-1 max-w-xs">
            <button class="w-full py-10 text-xl font-black uppercase rounded-none bg-white text-black hover:bg-brand-accent hover:text-white transition-all duration-700 border border-white">
              상담 신청
            </button>
          </a>
          <a href="${SITE.naverBlogUrl}" target="_blank" rel="noopener noreferrer" class="flex-1 max-w-xs">
            <button class="w-full py-10 text-xl font-black uppercase rounded-none bg-transparent text-white border-2 border-white hover:bg-white hover:text-brand-text transition-all duration-700">
              Official Blog
            </button>
          </a>
        </div>
        <div class="flex flex-wrap justify-center gap-8 md:gap-16 text-brand-bg/70 text-[11px] md:text-[14px] font-black uppercase tracking-[0.15em] md:tracking-[0.3em]">
          <div class="flex items-center gap-2 md:gap-4">이메일: ${SITE.email}</div>
          <div class="flex items-center gap-2 md:gap-4">인스타그램: ${SITE.instagramHandle}</div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="home-width-scope py-24 sm:py-32 px-6 lg:px-8 border-t border-brand-light-gray bg-brand-bg">
    <div class="max-w-7xl mx-auto">
      <div class="mb-8">
        <div class="text-3xl sm:text-4xl font-black tracking-tighter">SEHYUN T</div>
        <p class="text-brand-gray max-w-sm leading-relaxed font-normal text-sm sm:text-base mt-4">
          Premium Admissions Strategy & Self-Directed Learning Lab. 
          특목고 입시와 학생부종합전형, 1:1 전략 컨설팅 입시는세연쌤
        </p>
        <a href="${SITE.kakaoOpenChatUrl}" target="_blank" rel="noopener noreferrer" class="mt-6 inline-flex h-12 items-center justify-center bg-brand-text px-6 text-sm font-bold text-brand-bg hover:bg-brand-accent transition-colors">학종 질문·정보방 들어가기</a>
      </div>
      <nav aria-label="컨설팅 안내" class="mt-16 flex flex-wrap gap-x-6 gap-y-3 text-sm font-black">
        <a href="/jinro-counseling/">진로 컨설팅</a>
        <a href="/saenggibu-consulting/">생기부 컨설팅</a>
        <a href="/jasoseo-consulting/">자소서 컨설팅</a>
        <a href="/interview-consulting/">면접 컨설팅</a>
      </nav>
      <div class="mt-16 sm:mt-24 pt-8 border-t border-brand-light-gray/70 text-[14px] sm:text-[15px] text-[#71717A] space-y-2">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span><strong class="font-bold text-brand-text">상호명:</strong> ${SITE.name}</span>
          <span><strong class="font-bold text-brand-text">사업자등록번호:</strong> ${SITE.businessNumber}</span>
          <span><strong class="font-bold text-brand-text">대표:</strong> ${SITE.founder}</span>
          <span><strong class="font-bold text-brand-text">이메일:</strong> ${SITE.email}</span>
        </div>
        <p class="text-[14px] sm:text-[14px] text-[#71717A] font-normal">
          입시 전략 컨설팅 · 고입/대입 학종 로드맵 · 1:1 자기주도학습 코칭
        </p>
      </div>
      <div class="mt-8 pt-8 border-t border-brand-light-gray">
        <p class="text-[#71717A] text-[13px] sm:text-[13px] tracking-[0.3em] font-black uppercase text-center">
          © 2026 SEHYUN T. ALL RIGHTS RESERVED.
        </p>
      </div>
    </div>
  </footer>
</div>
`;

function injectPrerenderedContent() {
  console.log('📄 Injecting prerendered content into index.html...');

  if (!fs.existsSync(INDEX_HTML_PATH)) {
    console.error('❌ index.html not found at:', INDEX_HTML_PATH);
    process.exit(1);
  }

  let html = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');

  // Find the root div and inject content before the script tag
  // The pattern: <div id="root"></div> or <div id="root">...</div>
  const rootDivPattern = /(<div id="root">)([\s\S]*?)(<\/div>)/;
  
  if (rootDivPattern.test(html)) {
    // Inject the prerendered content into the root div
    html = html.replace(
      rootDivPattern,
      `$1${homePageContent}$3`
    );

    fs.writeFileSync(INDEX_HTML_PATH, html);
    console.log('✅ Successfully injected prerendered content into index.html');
  } else {
    console.error('❌ Could not find root div in index.html');
    process.exit(1);
  }
}

injectPrerenderedContent();
