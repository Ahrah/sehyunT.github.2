import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

type Fit = 'cover' | 'contain';

type GallerySlide = {
  id: string;
  alt: string;
  fit: Fit;
  webp?: string;
  webpSrcSet?: string;
  jpg: string;
  jpgSrcSet?: string;
  sizes?: string;
  width: number;
  height: number;
  eager?: boolean;
  objectPosition?: string;
  showFounder?: boolean;
  lightbox?: boolean;
  /** 촬영 연도 표기. 예: '2024년'. 없으면 배지 미표시 */
  year?: string;
};

const SLIDES: GallerySlide[] = [
  {
    id: 'profile',
    alt: '입시 컨설턴트 조세연',
    fit: 'cover',
    webp: '/IMG_1441-800.webp',
    webpSrcSet: '/IMG_1441-800.webp 800w, /IMG_1441.webp 1536w',
    jpg: '/IMG_1441-800.jpg',
    jpgSrcSet: '/IMG_1441-800.jpg 800w, /IMG_1441.jpg 1536w',
    sizes: '(max-width: 1024px) 81vw, 27vw',
    width: 800,
    height: 1200,
    eager: true,
    objectPosition: 'center 23%',
    showFounder: true,
  },
  {
    id: '01-class-whiteboard',
    alt: '세연쌤 수업 장면',
    fit: 'cover',
    webp: '/hero-gallery/01-class-whiteboard.webp',
    jpg: '/hero-gallery/01-class-whiteboard.jpg',
    width: 787,
    height: 1400,
    objectPosition: 'center 30%',
  },
  {
    id: '02-class-smile',
    alt: '세연쌤 수업 장면',
    fit: 'cover',
    webp: '/hero-gallery/02-class-smile.webp',
    jpg: '/hero-gallery/02-class-smile.jpg',
    width: 800,
    height: 450,
    objectPosition: 'center 35%',
    year: '2024년',
  },
  {
    id: '03-interview',
    alt: '세연쌤 수업 장면',
    fit: 'cover',
    webp: '/hero-gallery/03-interview.webp',
    jpg: '/hero-gallery/03-interview.jpg',
    width: 800,
    height: 534,
    objectPosition: 'center 40%',
    year: '2026년',
  },
  {
    id: '04-filming',
    alt: '세연쌤 수업 장면',
    fit: 'cover',
    webp: '/hero-gallery/04-filming.webp',
    jpg: '/hero-gallery/04-filming.jpg',
    width: 800,
    height: 1066,
    objectPosition: 'center 35%',
    year: '2023년',
  },
  {
    id: '05-review-ewha',
    alt: '합격 후기 카톡',
    fit: 'contain',
    webp: '/hero-gallery/05-review-ewha.webp',
    jpg: '/hero-gallery/05-review-ewha.jpg',
    width: 760,
    height: 992,
    lightbox: true,
  },
  {
    id: '06-review-hanyoung',
    alt: '합격 후기 카톡',
    fit: 'contain',
    webp: '/hero-gallery/06-review-hanyoung.webp',
    jpg: '/hero-gallery/06-review-hanyoung.jpg',
    width: 760,
    height: 842,
    lightbox: true,
  },
  {
    id: '07-review-dongtan',
    alt: '합격 후기 카톡',
    fit: 'contain',
    webp: '/hero-gallery/07-review-dongtan.webp',
    jpg: '/hero-gallery/07-review-dongtan.jpg',
    width: 760,
    height: 870,
    lightbox: true,
  },
];

const STACK_DEPTH = 3;
const SWIPE_THRESHOLD = 42;

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function SlideMedia({ slide, priority }: { slide: GallerySlide; priority: boolean }) {
  const fitClass = slide.fit === 'contain' ? 'object-contain bg-brand-mist' : 'object-cover';
  return (
    <picture className="absolute inset-0 block h-full w-full">
      {slide.webp && (
        <source
          type="image/webp"
          srcSet={slide.webpSrcSet || slide.webp}
          sizes={slide.sizes}
        />
      )}
      <img
        src={slide.jpg}
        srcSet={slide.jpgSrcSet}
        sizes={slide.sizes}
        alt={slide.alt}
        className={`h-full w-full ${fitClass}`}
        style={slide.objectPosition ? { objectPosition: slide.objectPosition, aspectRatio: '4 / 5' } : { aspectRatio: '4 / 5' }}
        width={slide.width}
        height={slide.height}
        loading={priority || slide.eager ? 'eager' : 'lazy'}
        fetchPriority={priority && slide.eager ? 'high' : undefined}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
}

function YearBadge({ year, className = '' }: { year: string; className?: string }) {
  // 시각 배지. 연도 안내는 슬라이드/라이트박스 aria-label·img alt로 전달.
  return (
    <span className={`hero-portrait-year ${className}`.trim()} aria-hidden="true">
      {year}
    </span>
  );
}

export function HeroPortraitGallery() {
  const labelId = useId();
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const pointerStart = useRef<{ x: number; y: number; id: number } | null>(null);
  const swiped = useRef(false);

  const count = SLIDES.length;
  const active = SLIDES[index];
  const go = useCallback((delta: number) => {
    setIndex((current) => wrapIndex(current + delta, count));
    setLightboxOpen(false);
  }, [count]);

  const goTo = useCallback((next: number) => {
    setIndex(wrapIndex(next, count));
    setLightboxOpen(false);
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen) return;
    restoreFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : regionRef.current;
    closeButtonRef.current?.focus();
    document.documentElement.classList.add('hero-lightbox-open');
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setLightboxOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const root = lightboxRef.current;
      if (!root) return;
      const focusable = [...root.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.hasAttribute('disabled') && el.tabIndex !== -1);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || !root.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || !root.contains(current))) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.classList.remove('hero-lightbox-open');
      window.removeEventListener('keydown', onKey);
      restoreFocusRef.current?.focus();
      restoreFocusRef.current = null;
    };
  }, [lightboxOpen]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(1);
    } else if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) {
      if (active.lightbox) {
        event.preventDefault();
        setLightboxOpen(true);
      }
    }
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStart.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    swiped.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.15) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
      return;
    }
  };

  const onFrontActivate = () => {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (active.lightbox) {
      setLightboxOpen(true);
      return;
    }
    // Desktop click advances; touch without swipe also advances.
    go(1);
  };

  const stackIndexes = Array.from({ length: Math.min(STACK_DEPTH, count) }, (_, depth) =>
    wrapIndex(index + depth, count),
  );

  return (
    <>
      <div
        ref={regionRef}
        className="hero-portrait-gallery relative"
        role="region"
        aria-roledescription="carousel"
        aria-labelledby={labelId}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <p id={labelId} className="sr-only">
          세연쌤 사진 갤러리. 좌우 화살표 키로 사진을 넘길 수 있습니다.
        </p>

        <div className="relative">
          <div className="hero-portrait-stack relative mx-auto aspect-[4/5] w-full" style={{ aspectRatio: '4 / 5' }}>
            {stackIndexes.map((slideIndex, depth) => {
              const slide = SLIDES[slideIndex];
              const isFront = depth === 0;
              const layerClass =
                depth === 0
                  ? 'hero-portrait-card is-front'
                  : depth === 1
                    ? 'hero-portrait-card is-back-1'
                    : 'hero-portrait-card is-back-2';

              return (
                <div
                  key={slide.id}
                  className={layerClass}
                  style={{ zIndex: STACK_DEPTH - depth }}
                  aria-hidden={!isFront}
                >
                  <div
                    className={`relative h-full w-full overflow-hidden rounded-[2.2rem] bg-brand-sand ${
                      isFront ? 'shadow-[0_35px_90px_rgba(28,34,40,0.17)]' : 'shadow-[0_18px_40px_rgba(28,34,40,0.12)]'
                    }`}
                  >
                    <SlideMedia slide={slide} priority={isFront && slide.eager === true} />
                    {slide.showFounder && isFront && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-ink/85 via-brand-ink/20 to-transparent px-7 pb-7 pt-32 text-white sm:px-9 sm:pb-9">
                        <p className="text-xs font-black uppercase tracking-[0.22em] text-brand-coral">Founder · Admissions Consultant</p>
                        <p className="mt-2 text-2xl font-black">조세연</p>
                      </div>
                    )}
                    {isFront && slide.year && <YearBadge year={slide.year} />}
                  </div>
                </div>
              );
            })}

            <div
              className="absolute inset-0 z-20 touch-pan-y"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => { pointerStart.current = null; }}
              onClick={onFrontActivate}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${count}. ${active.alt}${active.year ? `. ${active.year}` : ''}${active.lightbox ? '. 클릭하면 확대 보기' : ''}`}
            />
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-30 flex items-center justify-between px-1 sm:px-0">
            <button
              type="button"
              className="hero-portrait-nav pointer-events-auto hidden sm:grid"
              aria-label="이전 사진"
              onClick={(event) => { event.stopPropagation(); go(-1); }}
            >
              <ChevronLeft size={18} strokeWidth={2.4} aria-hidden />
            </button>
            <button
              type="button"
              className="hero-portrait-nav pointer-events-auto hidden sm:grid"
              aria-label="다음 사진"
              onClick={(event) => { event.stopPropagation(); go(1); }}
            >
              <ChevronRight size={18} strokeWidth={2.4} aria-hidden />
            </button>
          </div>

          <div className="absolute -bottom-5 left-1/2 z-40 w-max -translate-x-1/2 rounded-2xl bg-white px-4 py-2 shadow-xl sm:-left-10 sm:translate-x-0 sm:px-6 sm:py-2.5">
            <p className="whitespace-nowrap text-[clamp(0.6875rem,3.4vw,0.875rem)] font-semibold leading-5 [letter-spacing:-0.05em] [word-spacing:0.05em]">특목자사고/최상위권 학생부종합전형 전문</p>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2" role="tablist" aria-label="갤러리 위치">
          {SLIDES.map((slide, dotIndex) => {
            const selected = dotIndex === index;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`${dotIndex + 1}번째 사진${selected ? ', 현재' : ''}`}
                className={`h-2 rounded-full transition-[width,background-color] ${selected ? 'w-5 bg-brand-accent' : 'w-2 bg-brand-ink/20 hover:bg-brand-ink/35'}`}
                onClick={() => goTo(dotIndex)}
              />
            );
          })}
        </div>
      </div>

      {lightboxOpen && active.lightbox && createPortal(
        <div
          ref={lightboxRef}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-brand-ink/75 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.alt} 확대 보기${active.year ? `. ${active.year}` : ''}`}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            ref={closeButtonRef}
            type="button"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-brand-ink shadow-lg sm:right-6 sm:top-6"
            aria-label="확대 보기 닫기"
            onClick={() => setLightboxOpen(false)}
          >
            <X size={20} aria-hidden />
          </button>
          <div
            className="relative max-h-[min(92vh,920px)] max-w-[min(100%,720px)]"
            onClick={(event) => event.stopPropagation()}
          >
            {active.year && <YearBadge year={active.year} className="hero-portrait-year--lightbox" />}
            <picture>
              {active.webp && <source type="image/webp" srcSet={active.webp} />}
              <img
                src={active.jpg}
                alt={`${active.alt}${active.year ? `, ${active.year}` : ''}`}
                className="max-h-[min(92vh,920px)] w-auto max-w-full rounded-lg bg-white object-contain shadow-2xl"
                width={active.width}
                height={active.height}
              />
            </picture>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
