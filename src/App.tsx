/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Instagram,
  Youtube,
  LogOut,
  Mail,
  Menu,
  ShoppingBag,
  ShieldAlert,
  User as UserIcon,
  X,
} from 'lucide-react';
import { SITE, NOTO_SERIF_KR_HREF, ensureStylesheet } from './config/site';
import { CareerCounselingClosedModal } from './components/CareerCounselingClosedModal';
import { HomeFocusSection } from './components/HomeFocusSection';
import { HeroPortraitGallery } from './components/HeroPortraitGallery';
import { ProgramsSection } from './components/ProgramsSection';
import { CAREER_COUNSELING_PATH, isCareerCounselingOpen } from './lib/careerCounseling';
import { CART_EVENT, PREVIEW_CART_UID, readCart, safeNext, syncCartOnLogin } from './lib/cart';
import { isTestMode } from './lib/ebooksApi';
import { readPreviewMember } from './lib/memberPrefill';

type AuthUser = { email: string | null; displayName: string | null };

const AuthModal = lazy(() => import('./components/AuthModal').then((m) => ({ default: m.AuthModal })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const MyPage = lazy(() => import('./components/MyPage').then((m) => ({ default: m.MyPage })));
const ResourcesSection = lazy(() => import('./components/ResourcesSection').then((m) => ({ default: m.ResourcesSection })));
const LegalModal = lazy(() => import('./components/LegalModals').then((m) => ({ default: m.LegalModal })));

const ADMIN_EMAIL = SITE.adminEmail;

const strategySteps = [
  { number: '01', title: '관심사를 살핍니다', label: 'Discover', text: '다양한 진로 분야를 제시하고, 학생의 관심을 바탕으로 진로 방향을 정합니다.' },
  { number: '02', title: '질문을 좁힙니다', label: 'Define', text: '진로에 맞는 목표 학교와 전형을 정하고, 탐구 주제를 선정합니다.' },
  { number: '03', title: '탐구를 깊게 만듭니다', label: 'Design', text: '각 학년에 맞는 깊이의 탐구를 만들어갑니다.' },
  { number: '04', title: '기록하고 말하는 힘', label: 'Do&Refine', text: '학기 단위로 생기부를 관리하고 면접까지 함께 준비합니다.' },
];


const Button = ({ children, className = '', variant = 'dark' }: { children: ReactNode; className?: string; variant?: 'dark' | 'light' | 'line' }) => {
  const variants = {
    dark: 'bg-brand-ink text-white hover:bg-brand-accent',
    light: 'bg-white text-brand-ink hover:bg-brand-mist',
    line: 'border border-brand-ink/20 text-brand-ink hover:border-brand-ink',
  };
  return <span className={`inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-7 text-sm font-bold transition-colors ${variants[variant]} ${className}`}>{children}</span>;
};

const BOOKS_LABEL = '입시는세연쌤 books';
const NAV_PILL_CLASS = 'whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-medium text-white hover:opacity-90';
const BOOKS_PILL_CLASS = `${NAV_PILL_CLASS} bg-brand-accent`;
const CONSULT_PILL_CLASS = `${NAV_PILL_CLASS} bg-black ring-1 ring-inset ring-white/25`;

const Navbar = ({
  user,
  previewMember,
  cartCount,
  onOpenAuth,
  onOpenAdmin,
  onOpenMyPage,
  onCareerCounselingClosed,
}: {
  user: AuthUser | null;
  previewMember: boolean;
  cartCount: number;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenMyPage: () => void;
  onCareerCounselingClosed: () => void;
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isAdmin = user?.email === ADMIN_EMAIL;
  const careerApplyClosed = !isCareerCounselingOpen();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const logout = async () => {
    try {
      const [{ auth }, { signOut }] = await Promise.all([import('./lib/firebase'), import('firebase/auth')]);
      await signOut(auth);
    } catch (error) { console.error('Logout failed', error); }
  };

  const closeAnd = (action?: () => void) => {
    setIsMenuOpen(false);
    action?.();
  };

  const links = [
    ['프로그램', '#programs'],
    ['진로 컨설팅 신청', '/jinro-counseling/'],
    ['모의면접 신청', '/mock-interview/'],
    ['자료실', '#resources'],
  ];

  return (
    <nav className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-brand-ink/10 bg-brand-paper/95 py-3 backdrop-blur-xl' : 'bg-transparent py-5'}`}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12 max-[359px]:px-3">
        <a href="#top" className="flex shrink-0 items-center gap-3 max-[359px]:gap-2">
          <img src="/logo-mark.svg" alt="" className="h-10 w-10 object-contain max-[359px]:h-8 max-[359px]:w-8" width={40} height={40} />
          <div className="leading-none">
            <strong className="block whitespace-nowrap text-lg tracking-[-0.04em] max-[359px]:text-base">입시는세연쌤</strong>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.24em] text-brand-accent max-[359px]:tracking-[0.1em]">Sehyun T Admissions</span>
          </div>
        </a>

        <div className="hidden items-center gap-6 xl:gap-8 lg:flex lg:max-[1279px]:gap-4">
          {links.map(([label, href]) => {
            if (careerApplyClosed && href === CAREER_COUNSELING_PATH && label === '진로 컨설팅 신청') {
              return (
                <button
                  key={href}
                  type="button"
                  onClick={onCareerCounselingClosed}
                  className="whitespace-nowrap text-sm font-semibold text-black hover:text-black/70"
                >
                  {label}
                </button>
              );
            }
            return <a key={href} href={href} className="whitespace-nowrap text-sm font-semibold text-black hover:text-black/70">{label}</a>;
          })}
          <div className="flex shrink-0 items-center gap-2">
            <a href="/ebooks/" className={BOOKS_PILL_CLASS}>{BOOKS_LABEL}</a>
            <a href={SITE.consultUrl} target="_blank" rel="noopener noreferrer" className={CONSULT_PILL_CLASS}>상담 신청</a>
          </div>
          <a href={SITE.collabInquiryUrl} target="_blank" rel="noopener" className="whitespace-nowrap text-xs font-medium text-brand-ink/45 hover:text-brand-ink/70">협업 문의</a>
          {(user || previewMember) && (
            <button onClick={onOpenMyPage} aria-label={`장바구니 ${cartCount}권`} className="relative text-brand-ink/70 hover:text-brand-accent">
              <ShoppingBag size={19} />
              {cartCount > 0 && <span className="absolute -right-2 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-accent px-1 text-[10px] font-black text-white">{cartCount}</span>}
            </button>
          )}
          {!user && previewMember && <button onClick={onOpenMyPage} className="text-sm font-bold">미리보기 회원님</button>}
          {user ? (
            <div className="flex items-center gap-4 border-l border-brand-ink/10 pl-6">
              <button onClick={onOpenMyPage} className="flex items-center gap-2 text-sm font-bold hover:text-brand-accent">
                {isAdmin ? <ShieldAlert size={16} /> : <UserIcon size={16} />} {user.displayName || user.email?.split('@')[0]}님
              </button>
              {isAdmin && <button onClick={onOpenAdmin} className="text-xs font-black text-brand-accent">관리자</button>}
              <button onClick={logout} aria-label="로그아웃" className="text-brand-ink/50 hover:text-brand-accent"><LogOut size={17} /></button>
            </div>
          ) : !previewMember && <button onClick={onOpenAuth} className="whitespace-nowrap text-sm font-bold text-brand-ink/65 hover:text-brand-ink">로그인</button>}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 lg:hidden max-[359px]:gap-1.5">
          {(user || previewMember) && (
            <button onClick={onOpenMyPage} aria-label={`장바구니 ${cartCount}권`} className="relative grid h-11 w-11 place-items-center rounded-full border border-brand-ink/15">
              <ShoppingBag size={19} />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand-accent px-1 text-[10px] font-black text-white">{cartCount}</span>}
            </button>
          )}
          <button onClick={() => setIsMenuOpen(true)} aria-label="메뉴 열기" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-brand-ink/15 max-[359px]:h-10 max-[359px]:w-10"><Menu size={21} /></button>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] bg-brand-ink px-6 py-7 text-white lg:hidden">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white/60">입시는세연쌤</span>
              <button onClick={() => setIsMenuOpen(false)} aria-label="메뉴 닫기" className="grid h-12 w-12 place-items-center rounded-full border border-white/20"><X /></button>
            </div>
            <div className="flex min-h-[80vh] flex-col justify-center gap-7">
              {links.map(([label, href], index) => {
                if (careerApplyClosed && href === CAREER_COUNSELING_PATH && label === '진로 컨설팅 신청') {
                  return (
                    <button
                      key={href}
                      type="button"
                      onClick={() => closeAnd(onCareerCounselingClosed)}
                      className="flex items-center gap-4 text-left text-4xl font-black tracking-[-0.05em]"
                    >
                      <span className="text-xs text-brand-coral">0{index + 1}</span>{label}
                    </button>
                  );
                }
                return <a key={href} href={href} onClick={() => closeAnd()} className="flex items-center gap-4 text-4xl font-black tracking-[-0.05em]"><span className="text-xs text-brand-coral">0{index + 1}</span>{label}</a>;
              })}
              <div className="flex flex-wrap items-center gap-2">
                <a href="/ebooks/" onClick={() => closeAnd()} className={BOOKS_PILL_CLASS}>{BOOKS_LABEL}</a>
                <a href={SITE.consultUrl} target="_blank" rel="noopener noreferrer" onClick={() => closeAnd()} className={CONSULT_PILL_CLASS}>상담 신청</a>
              </div>
              <a href={SITE.collabInquiryUrl} target="_blank" rel="noopener" onClick={() => closeAnd()} className="text-sm font-medium text-white/45">협업 문의</a>
              <div className="mt-5 border-t border-white/15 pt-7">
                {user || previewMember ? <button onClick={() => closeAnd(onOpenMyPage)} className="mr-6 text-base font-bold">마이페이지 · 장바구니{cartCount > 0 ? ` ${cartCount}` : ''}</button> : <button onClick={() => closeAnd(onOpenAuth)} className="mr-6 text-base font-bold">로그인</button>}
                {isAdmin && <button onClick={() => closeAnd(onOpenAdmin)} className="text-base font-bold text-brand-coral">관리자</button>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const StrategyMap = () => {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveStep(Number((visible.target as HTMLElement).dataset.step));
    }, { rootMargin: '-30% 0px -45% 0px', threshold: [0.1, 0.35, 0.7] });
    stepRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="strategy" className="bg-brand-ink py-28 text-white sm:py-36 lg:py-44">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-24 lg:px-12">
        <motion.div {...(reduceMotion ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.65 } })} className="h-fit lg:sticky lg:top-32">
          <p className="section-label text-brand-coral">How We Work</p>
          <h2 className="mt-7 break-keep text-[clamp(1.6rem,7.6vw,2.1rem)] font-black leading-[1.1] tracking-[-0.06em] lg:text-[2.15rem]">합격에 더해 목표를 이루기 위한 성장의 설계</h2>
          <p className="home-body-copy mt-8 max-w-md text-base leading-7 text-white/72">질문을 만들고, 범위를 좁히고, 자료를 비교하고, 직접 설명할 수 있을 때까지 탐구의 깊이를 만듭니다.</p>
          <div className="mt-12 hidden lg:block">
            <div className="relative h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div className="absolute inset-y-0 left-0 w-full origin-left bg-brand-coral" animate={{ scaleX: (activeStep + 1) / strategySteps.length }} style={{ transformOrigin: 'left center' }} transition={reduceMotion ? { duration: 0 } : { duration: 0.45 }} />
            </div>
            <div className="mt-4 flex justify-between text-[10px] font-bold tracking-[0.2em] text-white/60"><span>START</span><span>GROWTH</span></div>
          </div>
        </motion.div>

        <div>
          {strategySteps.map((step, index) => (
            <div key={step.number} ref={(node) => { stepRefs.current[index] = node; }} data-step={index} className="flex min-h-[42vh] border-t border-white/15 py-12 first:border-t-0 lg:min-h-[58vh] lg:py-20">
              <motion.div animate={{ opacity: activeStep === index ? 1 : 0.72, x: activeStep === index || reduceMotion ? 0 : 14 }} transition={{ duration: reduceMotion ? 0 : 0.4 }} className="grid w-full grid-cols-[auto_1fr] gap-6 sm:gap-10">
                <span className="pt-2 font-mono text-sm font-bold text-brand-coral">{step.number}</span>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.28em] text-white/70">{step.label}</p>
                  <h3 className="mt-5 text-3xl font-black tracking-[-0.04em] sm:text-5xl">{step.title}</h3>
                  <p className="home-body-copy mt-7 max-w-xl text-base leading-8 text-white/78 sm:text-lg">{step.text}</p>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      </div>

      {/* What Matters (11/3 세연님: 별도 섹션을 지우고 How We Work 안으로 옮김). 예전 #about 주소도 여기로 옵니다. */}
      <div id="about" className="mx-auto mt-24 max-w-7xl scroll-mt-24 border-t border-white/15 px-6 pt-20 sm:px-8 lg:mt-32 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
          <div className="[container-type:inline-size]"><p className="section-label text-brand-coral">What Matters</p><h3 className="mt-7 break-keep text-4xl font-black leading-[1.05] tracking-[-0.06em] sm:text-6xl lg:whitespace-nowrap lg:text-[clamp(1.6rem,8.25cqw,3.5rem)]">좋은 전략은 학생을 닮는다</h3></div>
          <div className="lg:pt-10">
            <p className="belief-quote text-[22px] text-white sm:text-[17pt]">
              <span>"학생에게 필요한 것은 자신의 질문을 만들고 여러 관점에서 자료를 읽으며 끝까지 생각해보는 경험입니다. 그럴듯한 활동의 개수보다 이 경험이 더 중요합니다.</span>{' '}
              <span>그 과정이 쌓이면 기록에서는 탐구의 깊이가 보이고, 면접에서는 짧은 시간 안에도 자신의 생각을 설명할 수 있습니다."</span>
            </p>
            <div className="mt-12 grid gap-8 border-t border-white/15 pt-10 sm:grid-cols-2">
              <div><h4 className="text-xl font-black">깊어지는 탐구</h4><p className="mt-3 text-sm leading-7 text-white/70">넓은 관심사에서 출발해 질문을 좁히고, 자료를 비교하며 한 단계 더 깊은 후속 탐구로 나아갑니다.</p></div>
              <div><h4 className="text-xl font-black">스스로 설명하는 힘</h4><p className="mt-3 text-sm leading-7 text-white/70">학생이 근거를 찾고 판단하고, 자신의 생각을 기록과 말로 설명할 수 있게 훈련합니다.</p></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function afterIdle(fn: () => void, timeout: number) {
  if (typeof requestIdleCallback === 'function') {
    const id = requestIdleCallback(fn, { timeout });
    return () => cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 1);
  return () => window.clearTimeout(id);
}

function LazyVisible({
  id,
  fallback,
  children,
  rootMargin = '480px',
}: {
  id?: string;
  fallback: ReactNode;
  children: ReactNode;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (show) return;
    if (id && window.location.hash === `#${id}`) {
      setShow(true);
      return;
    }
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShow(true);
        io.disconnect();
      }
    }, { rootMargin });
    io.observe(node);
    const onHash = () => {
      if (id && window.location.hash === `#${id}`) setShow(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => {
      io.disconnect();
      window.removeEventListener('hashchange', onHash);
    };
  }, [id, rootMargin, show]);

  return <div ref={ref}>{show ? children : fallback}</div>;
}

export default function App() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [isMyPageOpen, setIsMyPageOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [legalModalType, setLegalModalType] = useState<'privacy' | 'terms' | null>(null);
  const [careerClosedOpen, setCareerClosedOpen] = useState(false);
  // 미리보기(테스트 모드)에서만 쓰는 가짜 회원. 실제 사이트에서는 늘 false 입니다.
  const [previewMember] = useState(() => isTestMode() && readPreviewMember() != null);
  const cartUid = user?.uid ?? (previewMember ? PREVIEW_CART_UID : null);
  const [cartCount, setCartCount] = useState(0);
  const [pendingNext, setPendingNext] = useState<string | null>(null);
  const [wantCart, setWantCart] = useState(false);

  useEffect(() => {
    const sync = () => setCartCount(readCart(cartUid).length);
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(CART_EVENT, sync); window.removeEventListener('storage', sync); };
  }, [cartUid]);

  // /?mypage=cart → 마이페이지 장바구니, /?login=1&next=/ebooks/... → 로그인 창, 로그인하면 돌아갑니다.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('mypage') === 'cart') setWantCart(true);
    if (q.get('login') === '1') { setPendingNext(safeNext(q.get('next'))); setIsAuthModalOpen(true); }
    if (q.has('mypage') || q.has('login')) window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, []);
  useEffect(() => {
    if (wantCart && cartUid) { setIsMyPageOpen(true); setWantCart(false); }
  }, [wantCart, cartUid]);
  useEffect(() => {
    if (user && pendingNext) void syncCartOnLogin(user.uid).finally(() => { window.location.href = pendingNext; });
  }, [user, pendingNext]);
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let unsub = () => {};
    const start = () => {
      void Promise.all([import('./lib/firebase'), import('firebase/auth')]).then(([{ auth }, { onAuthStateChanged }]) => {
        if (cancelled) return;
        unsub = onAuthStateChanged(auth, (currentUser) => {
          setUser(currentUser);
          if (currentUser) void syncCartOnLogin(currentUser.uid);
          if (!currentUser) setWantCart((w) => { if (w) setIsAuthModalOpen(true); return false; });
          setIsAdminOpen(currentUser?.email === ADMIN_EMAIL);
        });
      });
    };
    const cancelIdle = afterIdle(start, 2500);
    return () => {
      cancelled = true;
      unsub();
      cancelIdle();
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const card = portraitRef.current;
    if (!hero || !card) return;
    const onMove = (event: PointerEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 900) return;
      const rect = hero.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translate3d(${nx * 12}px, ${ny * 10}px, 0) rotateX(${ny * -1.6}deg) rotateY(${nx * 1.8}deg)`;
    };
    const onLeave = () => { card.style.transform = ''; };
    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const start = () => ensureStylesheet('sehyun-serif-font', NOTO_SERIF_KR_HREF, 'https://fonts.gstatic.com');
    return afterIdle(start, 4000);
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [isAdminOpen]);

  useEffect(() => {
    const locked = isAuthModalOpen || isMyPageOpen || (isAdminOpen && user?.email === ADMIN_EMAIL) || legalModalType || careerClosedOpen;
    document.body.style.overflow = locked ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isAuthModalOpen, isMyPageOpen, isAdminOpen, user, legalModalType, careerClosedOpen]);

  const reveal = reduceMotion ? {} : { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.65 } };

  return (
    <div id="top" className="min-h-screen bg-brand-paper text-brand-ink selection:bg-brand-coral/35">
      <Suspense fallback={null}>
        <AnimatePresence>{isAuthModalOpen && <AuthModal initialMode={authInitialMode} onClose={() => { setIsAuthModalOpen(false); setAuthInitialMode('login'); }} />}</AnimatePresence>
        <AnimatePresence>{isMyPageOpen && <MyPage cartUid={cartUid} onClose={() => setIsMyPageOpen(false)} />}</AnimatePresence>
        <AnimatePresence>{isAdminOpen && user?.email === ADMIN_EMAIL && <AdminDashboard onBack={() => setIsAdminOpen(false)} />}</AnimatePresence>
        {legalModalType && <LegalModal isOpen type={legalModalType} onClose={() => setLegalModalType(null)} />}
      </Suspense>
      <CareerCounselingClosedModal isOpen={careerClosedOpen} onClose={() => setCareerClosedOpen(false)} />

      <Navbar user={user} previewMember={previewMember} cartCount={cartCount} onOpenAuth={() => setIsAuthModalOpen(true)} onOpenAdmin={() => setIsAdminOpen(true)} onOpenMyPage={() => setIsMyPageOpen(true)} onCareerCounselingClosed={() => setCareerClosedOpen(true)} />

      <main className="home-width-scope">
        <section ref={heroRef} className="hero-stage relative overflow-hidden px-6 pb-24 pt-32 sm:px-8 sm:pb-32 sm:pt-40 lg:min-h-[92vh] lg:px-12 lg:pb-20">
          <div className="hero-grid" />
          <div className="relative mx-auto grid max-w-[1440px] items-center gap-6 [letter-spacing:-0.035em] [word-spacing:0.035em] lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
            <div className="[container-type:inline-size]">
              <p className="mt-4 text-[clamp(0.8rem,6.55cqw,3.28rem)] font-black leading-[1.08] text-black [letter-spacing:-0.075em] [word-spacing:0.075em]">중3부터 고3까지</p>
              <h1 className="mt-3 text-[clamp(1rem,8.5cqw,4.25rem)] font-black leading-[1.08] [letter-spacing:-0.07em] [word-spacing:0.07em]">
                <span className="hero-emphasis hero-step-line">입시 전략과 실행을 함께</span>
              </h1>
              <p className="home-body-copy mt-9 max-w-2xl text-lg font-medium leading-[1.9] text-brand-ink/68 sm:text-xl">학생이 스스로 답을 찾을 수 있도록, 무엇을 더 알아보고 어떻게 준비할지 함께 고민합니다. 그 고민의 과정이 자소서와 학생부, 면접에서 드러나도록 합니다.</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <a href={SITE.consultUrl} target="_blank" rel="noopener noreferrer"><Button className="w-full sm:w-auto">상담 신청하기 <ArrowRight size={17} /></Button></a>
                <a href="#programs"><Button variant="line" className="w-full bg-white/35 sm:w-auto">프로그램 살펴보기 <ChevronDown size={17} /></Button></a>
              </div>
            </div>

            <div ref={portraitRef} className="relative mx-auto w-[92%] max-w-[20rem] lg:mr-0 lg:w-full lg:max-w-[min(31.25rem,26.9vw)]" style={{ willChange: 'transform' }}>
              <HeroPortraitGallery />
            </div>
          </div>
        </section>

        <div className="home-section-gap" aria-hidden="true" />
        <HomeFocusSection />

        <div className="home-section-gap" aria-hidden="true" />
        <ProgramsSection />

        <div className="home-section-gap" aria-hidden="true" />
        <StrategyMap />

        <div className="home-section-gap" aria-hidden="true" />
        <LazyVisible
          id="resources"
          fallback={<section id="resources" className="scroll-mt-20 bg-brand-secondary py-40" />}
        >
          <Suspense fallback={<section id="resources" className="scroll-mt-20 bg-brand-secondary py-40" />}>
            <ResourcesSection isAdmin={user?.email === ADMIN_EMAIL} onOpenSignUp={() => { setAuthInitialMode('signup'); setIsAuthModalOpen(true); }} />
          </Suspense>
        </LazyVisible>

        <div className="home-section-gap" aria-hidden="true" />
        <section id="contact" className="relative overflow-hidden bg-brand-coral px-6 py-28 sm:px-8 sm:py-36 lg:px-12 lg:py-44">
          <div className="contact-ring" />
          <motion.div {...reveal} className="relative mx-auto max-w-5xl text-center">
            <p className="section-label">Start Here</p>
            <h2 className="mt-7 text-5xl font-black leading-[1.02] tracking-[-0.065em] sm:text-7xl lg:text-8xl">1:1 상담 신청하기</h2>
            <p className="home-body-copy mx-auto mt-7 max-w-2xl text-lg font-medium leading-8 text-brand-ink/65">학생이 지금 어떤 부분에서 어려움을 겪고 있는지 알려주시면, 무엇부터 확인하고 어떤 방식으로 준비하면 좋을지 안내드립니다.</p>
            <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={SITE.consultUrl} target="_blank" rel="noopener noreferrer"><Button className="w-full sm:w-auto">상담 신청하기 <ArrowUpRight size={18} /></Button></a>
              <a href={SITE.naverBlogUrl} target="_blank" rel="noopener noreferrer"><Button variant="light" className="w-full sm:w-auto">블로그에서 더 알아보기</Button></a>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="home-width-scope bg-brand-ink px-6 py-16 text-white sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 border-b border-white/12 pb-12 lg:grid-cols-[1.3fr_0.7fr_0.7fr]">
            <div><div className="flex items-center gap-3"><img src="/logo-mark-white.svg" alt="" className="h-11 w-11 object-contain" width={44} height={44} loading="lazy" /><strong className="text-2xl tracking-[-0.04em]">{SITE.name}</strong></div><p className="mt-5 max-w-md text-sm leading-7 text-white/52">특목고 입시와 학생부종합전형, 1:1 전략 컨설팅 입시는세연쌤</p><a href={SITE.kakaoOpenChatUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-7 text-sm font-bold text-brand-ink hover:bg-brand-mist transition-colors">학종 질문·정보방 들어가기</a></div>
            <div><h3 className="text-xs font-black uppercase tracking-[0.2em] text-brand-coral">Consulting</h3><nav className="mt-5 flex flex-col gap-3 text-sm text-white/60"><a href="/jinro-counseling/">진로 컨설팅</a><a href="/saenggibu-consulting/">생기부 컨설팅</a><a href="/jasoseo-consulting/">자소서 컨설팅</a><a href="/interview-consulting/">면접 컨설팅</a></nav></div>
            <div><h3 className="text-xs font-black uppercase tracking-[0.2em] text-brand-coral">Channels</h3><nav className="mt-5 flex flex-col gap-3 text-sm text-white/60">{SITE.blogs.map((blog) => <a key={blog.name} href={blog.url} target="_blank" rel="noopener noreferrer">{blog.name}</a>)}</nav></div>
          </div>
          <div className="grid gap-7 pt-9 text-xs leading-6 text-white/45 lg:grid-cols-[1fr_auto] lg:items-end">
            <div><p>상호명 {SITE.name} · 대표 {SITE.founder} · 사업자등록번호 {SITE.businessNumber}</p><a href={`mailto:${SITE.email}`} className="mt-1 inline-flex items-center gap-2 hover:text-white"><Mail size={13} /> {SITE.email}</a><a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="ml-5 inline-flex items-center gap-2 hover:text-white"><Instagram size={13} /> {SITE.instagramHandle}</a><a href={SITE.youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="YouTube 입시는세연쌤" className="ml-5 inline-flex items-center gap-2 hover:text-white"><Youtube size={13} /> 유튜브</a></div>
            <div className="flex flex-wrap gap-5"><button onClick={() => setLegalModalType('terms')} className="hover:text-white">이용약관</button><button onClick={() => setLegalModalType('privacy')} className="hover:text-white">개인정보처리방침</button><span>© {new Date().getFullYear()} SEHYUN T</span></div>
          </div>
        </div>
      </footer>

    </div>
  );
}
