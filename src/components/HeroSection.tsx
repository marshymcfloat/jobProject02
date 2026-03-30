import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { featuredCars, type Car } from '@/data/cars';
import { scrollToTarget } from '@/hooks/use-lock-scroll';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_CARS = featuredCars.length;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Main Component
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const imgContainerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeCarRef = useRef(-1); // -1 = title card active
  const [activeCar, setActiveCar] = useState(-1);

  const galleryRef = useRef<number[]>(featuredCars.map(() => 0));
  const [galleryIndices, setGalleryIndices] = useState<number[]>(
    featuredCars.map(() => 0)
  );

  const touchX = useRef(0);

  /* ── Gallery navigation ── */

  const goToImage = useCallback((carIdx: number, imgIdx: number) => {
    if (carIdx !== activeCarRef.current) return;
    const container = imgContainerRefs.current[carIdx];
    if (!container) return;
    const fromIdx = galleryRef.current[carIdx];
    if (imgIdx === fromIdx) return;

    const fromEl = container.children[fromIdx] as HTMLElement;
    const toEl = container.children[imgIdx] as HTMLElement;

    gsap
      .timeline()
      .to(fromEl, { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 0)
      .fromTo(toEl, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.inOut' }, 0.1);

    galleryRef.current[carIdx] = imgIdx;
    setGalleryIndices([...galleryRef.current]);
  }, []);

  const goNext = useCallback(
    (carIdx: number, total: number) =>
      goToImage(carIdx, (galleryRef.current[carIdx] + 1) % total),
    [goToImage]
  );

  const goPrev = useCallback(
    (carIdx: number, total: number) =>
      goToImage(carIdx, (galleryRef.current[carIdx] - 1 + total) % total),
    [goToImage]
  );

  /* ── Keyboard ── */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = activeCarRef.current;
      if (idx < 0) return;
      const car = featuredCars[idx];
      if (!car) return;
      if (e.key === 'ArrowRight') goNext(idx, car.images.length);
      if (e.key === 'ArrowLeft') goPrev(idx, car.images.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev]);

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * GSAP Scroll-driven Sequence (5 phases)
   *
   * Phase 1  (0    → 0.15) : Logo overlay dissolve + iris reveal + title card appears
   * Phase 2  (0.15 → 0.30) : Title card holds → exits, Car 1 enters
   * Phase 3  (0.30 → 0.52) : Car 1 holds → exits, Car 2 enters
   * Phase 4  (0.52 → 0.74) : Car 2 holds → exits, Car 3 enters
   * Phase 5  (0.74 → 1.00) : Car 3 holds, section unpins
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    /* ── DOM query helpers ── */
    const q = (carIdx: number, anim: string) =>
      section.querySelector(`[data-car="${carIdx}"][data-anim="${anim}"]`) as HTMLElement | null;

    /* Title card elements */
    const titleLine1 = section.querySelector('[data-title-line1]') as HTMLElement | null;
    const titleLine2 = section.querySelector('[data-title-line2]') as HTMLElement | null;
    const titleAccent = section.querySelector('[data-title-accent]') as HTMLElement | null;
    const titleSub = section.querySelector('[data-title-sub]') as HTMLElement | null;
    const titlePanel = section.querySelector('[data-title-panel]') as HTMLElement | null;

    /* Overlay elements (from LogoIntro) */
    const overlay = document.querySelector('[data-logo-overlay]') as HTMLElement | null;
    const overlayBg = document.querySelector('[data-logo-overlay-bg]') as HTMLElement | null;
    const overlayLogo = document.querySelector('[data-logo-overlay-logo]') as HTMLElement | null;
    const overlayHint = document.querySelector('[data-logo-overlay-hint]') as HTMLElement | null;
    const overlayHeadline = document.querySelector('[data-logo-overlay-headline]') as HTMLElement | null;
    const overlaySubtitle = document.querySelector('[data-logo-overlay-subtitle]') as HTMLElement | null;
    const overlayAccent = document.querySelector('[data-logo-overlay-accent]') as HTMLElement | null;

    /* Iris wrapper */
    const iris = section.querySelector('[data-hero-iris]') as HTMLElement | null;

    /* ── Reduced-motion bailout ── */
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (overlay) gsap.set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
      if (iris) gsap.set(iris, { clipPath: 'none' });
      if (titlePanel) gsap.set(titlePanel, { opacity: 0, visibility: 'hidden' });
      const b0 = q(0, 'brand');
      if (b0) gsap.set(b0, { opacity: 0.20 });
      const g0 = q(0, 'glow');
      if (g0) gsap.set(g0, { opacity: 0.3 });
      return;
    }

    /* ─────────────────────────────
     * Initial states
     * ───────────────────────────── */

    // Iris closed
    if (iris) gsap.set(iris, { clipPath: 'circle(0% at 50% 50%)' });

    // Title card: hidden, will be revealed by the timeline
    if (titleLine1) gsap.set(titleLine1, { yPercent: 120 });
    if (titleLine2) gsap.set(titleLine2, { yPercent: 120 });
    if (titleAccent) gsap.set(titleAccent, { scaleX: 0 });
    if (titleSub) gsap.set(titleSub, { opacity: 0, y: 10 });

    // ALL cars: fully hidden initially (title card shows first)
    for (let i = 0; i < TOTAL_CARS; i++) {
      const img = q(i, 'image');
      if (img) gsap.set(img, { opacity: 0, scale: 1.12, filter: 'blur(10px)', rotationY: 0 });

      const brand = q(i, 'brand');
      if (brand) gsap.set(brand, { opacity: 0, scale: 1.5, filter: 'blur(10px)', x: 80 });

      const infoTop = q(i, 'info-top');
      if (infoTop) {
        gsap.set(infoTop, { opacity: 1 });
        gsap.set(Array.from(infoTop.children), { opacity: 0, x: 50 });
      }

      const infoBottom = q(i, 'info-bottom');
      if (infoBottom) {
        gsap.set(infoBottom, { opacity: 1 });
        gsap.set(Array.from(infoBottom.children), { opacity: 0, y: 30 });
      }

      const glow = q(i, 'glow');
      if (glow) gsap.set(glow, { opacity: 0 });

      const dots = q(i, 'dots');
      if (dots) gsap.set(dots, { scale: 0, autoAlpha: 0 });
    }

    /* ─────────────────────────────
     * Build scroll timeline
     * ───────────────────────────── */

    const mm = gsap.matchMedia();

    mm.add(
      { isDesktop: '(min-width: 1024px)', isMobile: '(max-width: 1023px)' },
      (context) => {
        const { isDesktop } = context.conditions!;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: isDesktop ? '+=500%' : '+=400%',
            pin: true,
            scrub: 1,
            onUpdate: (self) => {
              const p = self.progress;

              // Trigger overlay dissolve on first scroll
              if (p > 0.001) dissolveOverlay();

              let car = -1;
              if (p > 0.60) car = 2;
              else if (p > 0.38) car = 1;
              else if (p > 0.22) car = 0;
              if (car !== activeCarRef.current) {
                activeCarRef.current = car;
                setActiveCar(car);
              }
              if (overlay)
                overlay.style.pointerEvents = p > 0.14 ? 'none' : 'auto';
            },
            onLeave: () => {
              if (overlay) gsap.set(overlay, { visibility: 'hidden', pointerEvents: 'none' });
            },
          },
        });

        /* ═══════════════════════════════════════════════
         * PHASE 1 — Logo dissolve + Iris + Title card
         * (0 → 0.15)
         *
         * Overlay elements are animated via a SEPARATE
         * non-scrub timeline triggered by onUpdate, so they
         * don't conflict with LogoIntro's entrance animation.
         * ═══════════════════════════════════════════════ */

        // Overlay dissolve — triggered once when user first scrolls
        let overlayDissolved = false;
        const dissolveOverlay = () => {
          if (overlayDissolved) return;
          overlayDissolved = true;

          const dissolveTl = gsap.timeline();

          if (overlayHint)
            dissolveTl.to(overlayHint, { opacity: 0, duration: 0.3, ease: 'none' }, 0);
          if (overlaySubtitle)
            dissolveTl.to(overlaySubtitle, { opacity: 0, duration: 0.3, ease: 'none' }, 0);
          if (overlayAccent)
            dissolveTl.to(overlayAccent, { scaleX: 0, opacity: 0, duration: 0.3, ease: 'none' }, 0);
          if (overlayHeadline)
            dissolveTl.to(overlayHeadline, { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0);
          if (overlayBg)
            dissolveTl.to(overlayBg, { opacity: 0, duration: 0.8, ease: 'none' }, 0.1);
          if (overlayLogo) {
            dissolveTl.to(overlayLogo, {
              scale: isDesktop ? 0.25 : 0.3,
              x: -(window.innerWidth / 2 - (isDesktop ? 80 : 48)),
              y: -(window.innerHeight / 2 - (isDesktop ? 58 : 38)),
              duration: 0.8, ease: 'power2.inOut',
            }, 0);
            dissolveTl.to(overlayLogo, { opacity: 0, duration: 0.3, ease: 'none' }, 0.6);
          }
          if (overlay)
            dissolveTl.set(overlay, { visibility: 'hidden', pointerEvents: 'none' }, 0.9);
        };

        // Iris expands (this CAN be in the scrub timeline — it's inside the hero section, not the overlay)
        if (iris)
          tl.to(iris, { clipPath: 'circle(150% at 50% 50%)', duration: 0.14, ease: 'power2.out' }, 0.02);

        // Title card reveals (masked slide-up, matching LogoIntro style)
        if (titleAccent)
          tl.to(titleAccent, { scaleX: 1, duration: 0.06, ease: 'power3.out' }, 0.06);
        if (titleLine1)
          tl.to(titleLine1, { yPercent: 0, duration: 0.06, ease: 'power3.out' }, 0.07);
        if (titleLine2)
          tl.to(titleLine2, { yPercent: 0, duration: 0.06, ease: 'power3.out' }, 0.09);
        if (titleSub)
          tl.to(titleSub, { opacity: 0.6, y: 0, duration: 0.05, ease: 'power2.out' }, 0.11);

        /* ═══════════════════════════════════════════════
         * PHASE 2 — Title card exits → Car 1 enters
         * (0.15 → 0.30)
         * ═══════════════════════════════════════════════ */

        // Title card exit (slides up + fades — parallax tear)
        if (titleLine1)
          tl.to(titleLine1, { yPercent: -120, duration: 0.06, ease: 'power2.in' }, 0.20);
        if (titleLine2)
          tl.to(titleLine2, { yPercent: -120, duration: 0.06, ease: 'power2.in' }, 0.21);
        if (titleAccent)
          tl.to(titleAccent, { scaleX: 0, opacity: 0, duration: 0.04, ease: 'power2.in' }, 0.20);
        if (titleSub)
          tl.to(titleSub, { opacity: 0, y: -15, duration: 0.04, ease: 'power2.in' }, 0.20);
        if (titlePanel)
          tl.set(titlePanel, { visibility: 'hidden' }, 0.28);

        // Car 1 enters (same pattern as buildCarTransition's enter)
        buildCarEnter(tl, q, 0, 0.24, isDesktop);

        /* ═══════════════════════════════════════════════
         * PHASE 3 — Car 1 → Car 2   (0.30 → 0.52)
         * ═══════════════════════════════════════════════ */
        buildCarTransition(tl, q, 0, 1, 0.36, isDesktop);

        /* ═══════════════════════════════════════════════
         * PHASE 4 — Car 2 → Car 3   (0.52 → 0.74)
         * ═══════════════════════════════════════════════ */
        buildCarTransition(tl, q, 1, 2, 0.58, isDesktop);

        /* Phase 5 (0.74 → 1.0) — Car 3 holds, then unpins */

        return () => {};
      }
    );

    return () => mm.revert();
  }, []);

  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * Render
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

  return (
    <div id="hero">
      <section
        ref={sectionRef}
        className="h-svh relative overflow-hidden bg-background"
      >
        <div className="absolute inset-0 industrial-texture" />

        {/* ★ Iris wrapper */}
        <div
          data-hero-iris
          className="absolute inset-0"
          style={{ clipPath: 'circle(0% at 50% 50%)' }}
        >
          {/* ── Title card (chapter intro) ── */}
          <div
            data-title-panel
            className="absolute inset-0 z-20 flex items-center justify-center"
          >
            <div className="text-center px-4">
              {/* Accent line */}
              <div
                data-title-accent
                className="w-12 lg:w-16 h-px bg-accent mx-auto mb-6 lg:mb-8 origin-center"
              />
              {/* Line 1 */}
              <div className="overflow-hidden">
                <span
                  data-title-line1
                  className="block font-display font-extrabold uppercase text-foreground leading-[0.92]"
                  style={{
                    fontSize: 'clamp(2.4rem, 7vw, 6.5rem)',
                    letterSpacing: '0.04em',
                  }}
                >
                  Explore Our
                </span>
              </div>
              {/* Line 2 */}
              <div className="overflow-hidden">
                <span
                  data-title-line2
                  className="block font-display font-extrabold uppercase text-accent leading-[0.92]"
                  style={{
                    fontSize: 'clamp(2.4rem, 7vw, 6.5rem)',
                    letterSpacing: '0.04em',
                  }}
                >
                  Fleet
                </span>
              </div>
              {/* Subtitle */}
              <p
                data-title-sub
                className="font-body text-sm md:text-base lg:text-lg text-secondary-foreground tracking-[0.2em] uppercase mt-5 lg:mt-6"
                style={{ opacity: 0 }}
              >
                Handpicked vehicles, ready when you are
              </p>
            </div>
          </div>

          {/* ── Car panels ── */}
          {featuredCars.map((car, carIdx) => (
            <CarPanel
              key={car.id}
              car={car}
              carIdx={carIdx}
              isActive={activeCar === carIdx}
              galleryIndex={galleryIndices[carIdx]}
              imgContainerRef={(el) => { imgContainerRefs.current[carIdx] = el; }}
              onGoToImage={goToImage}
              onGoNext={goNext}
              onGoPrev={goPrev}
              touchXRef={touchX}
            />
          ))}

          {/* Car progress indicator */}
          <div className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-3">
            {featuredCars.map((car, i) => (
              <div key={car.id} className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-0.5 transition-all duration-500 ${
                    i === activeCar ? 'h-8 bg-primary' : 'h-4 bg-muted-foreground/30'
                  }`}
                />
                <span
                  className={`font-display text-[9px] uppercase tracking-widest transition-colors duration-300 ${
                    i === activeCar ? 'text-primary' : 'text-muted-foreground/40'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HeroSection;

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * buildCarEnter — first car's entrance (no preceding car to exit)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function buildCarEnter(
  tl: gsap.core.Timeline,
  q: (carIdx: number, anim: string) => HTMLElement | null,
  carIdx: number,
  enterAt: number,
  isDesktop: boolean,
) {
  const tGlow = q(carIdx, 'glow');
  if (tGlow)
    tl.to(tGlow, { opacity: 0.3, duration: 0.10, ease: 'none' }, enterAt);

  const tBrand = q(carIdx, 'brand');
  if (tBrand) {
    tl.to(tBrand, {
      scale: 1, filter: 'blur(0px)', opacity: 0.22, x: 0,
      duration: 0.12, ease: 'power3.out',
    }, enterAt + 0.01);
    tl.to(tBrand, { opacity: 0.13, duration: 0.05, ease: 'none' }, enterAt + 0.14);
  }

  const tImg = q(carIdx, 'image');
  if (tImg) {
    tl.to(tImg, {
      scale: 1, filter: 'blur(0px)', opacity: 1, rotationY: 0,
      duration: 0.12, ease: 'power2.out',
    }, enterAt + 0.02);
  }

  const tInfoTop = q(carIdx, 'info-top');
  if (tInfoTop) {
    const children = Array.from(tInfoTop.children) as HTMLElement[];
    tl.to(children, {
      x: 0, opacity: 1,
      duration: 0.08, stagger: 0.016, ease: 'power3.out',
    }, enterAt + 0.05);
  }

  const tInfoBottom = q(carIdx, 'info-bottom');
  if (tInfoBottom) {
    const children = Array.from(tInfoBottom.children) as HTMLElement[];
    tl.to(children, {
      y: 0, opacity: 1,
      duration: 0.07, stagger: 0.020, ease: 'power3.out',
    }, enterAt + 0.08);
  }

  const tDots = q(carIdx, 'dots');
  if (tDots) {
    tl.to(tDots, {
      autoAlpha: 1, scale: 1,
      duration: 0.04, ease: 'back.out(2.5)',
    }, enterAt + 0.06);
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * buildCarTransition — exit current + enter next
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

function buildCarTransition(
  tl: gsap.core.Timeline,
  q: (carIdx: number, anim: string) => HTMLElement | null,
  fromIdx: number,
  toIdx: number,
  start: number,
  isDesktop: boolean,
) {
  const exitAt = start;
  const enterAt = start + 0.08;

  /* ────── EXIT current car ────── */

  const fBrand = q(fromIdx, 'brand');
  if (fBrand) {
    tl.to(fBrand, {
      scale: 1.4, filter: 'blur(8px)',
      x: () => -(isDesktop ? window.innerWidth * 0.15 : window.innerWidth * 0.1),
      opacity: 0, duration: 0.09, ease: 'power2.in',
    }, exitAt);
  }

  const fImg = q(fromIdx, 'image');
  if (fImg) {
    tl.to(fImg, {
      rotationY: isDesktop ? 3 : 0, scale: 0.94,
      filter: 'blur(6px)', opacity: 0,
      duration: 0.10, ease: 'power2.in',
    }, exitAt + 0.005);
  }

  const fInfoTop = q(fromIdx, 'info-top');
  if (fInfoTop) {
    tl.to(fInfoTop, {
      y: -60, opacity: 0, duration: 0.08, ease: 'power2.in',
    }, exitAt + 0.01);
  }

  const fInfoBottom = q(fromIdx, 'info-bottom');
  if (fInfoBottom) {
    const children = Array.from(fInfoBottom.children) as HTMLElement[];
    tl.to(children, {
      y: 50, opacity: 0, duration: 0.07, stagger: 0.008, ease: 'power2.in',
    }, exitAt + 0.015);
  }

  const fGlow = q(fromIdx, 'glow');
  if (fGlow)
    tl.to(fGlow, { opacity: 0, duration: 0.08, ease: 'none' }, exitAt + 0.01);

  const fDots = q(fromIdx, 'dots');
  if (fDots)
    tl.to(fDots, { autoAlpha: 0, scale: 0, duration: 0.01 }, exitAt);

  /* ────── ENTER next car ────── */

  const tGlow = q(toIdx, 'glow');
  if (tGlow)
    tl.to(tGlow, { opacity: 0.3, duration: 0.12, ease: 'none' }, enterAt);

  const tBrand = q(toIdx, 'brand');
  if (tBrand) {
    tl.to(tBrand, {
      scale: 1, filter: 'blur(0px)', opacity: 0.22, x: 0,
      duration: 0.15, ease: 'power3.out',
    }, enterAt + 0.01);
    tl.to(tBrand, { opacity: 0.13, duration: 0.06, ease: 'none' }, enterAt + 0.17);
  }

  const tImg = q(toIdx, 'image');
  if (tImg) {
    tl.to(tImg, {
      scale: 1, filter: 'blur(0px)', opacity: 1, rotationY: 0,
      duration: 0.14, ease: 'power2.out',
    }, enterAt + 0.03);
  }

  const tInfoTop = q(toIdx, 'info-top');
  if (tInfoTop) {
    const children = Array.from(tInfoTop.children) as HTMLElement[];
    tl.to(children, {
      x: 0, opacity: 1,
      duration: 0.09, stagger: 0.018, ease: 'power3.out',
    }, enterAt + 0.06);
  }

  const tInfoBottom = q(toIdx, 'info-bottom');
  if (tInfoBottom) {
    const children = Array.from(tInfoBottom.children) as HTMLElement[];
    tl.to(children, {
      y: 0, opacity: 1,
      duration: 0.08, stagger: 0.022, ease: 'power3.out',
    }, enterAt + 0.10);
  }

  const tDots = q(toIdx, 'dots');
  if (tDots) {
    tl.to(tDots, {
      autoAlpha: 1, scale: 1,
      duration: 0.04, ease: 'back.out(2.5)',
    }, enterAt + 0.08);
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * CarPanel
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

interface CarPanelProps {
  car: Car;
  carIdx: number;
  isActive: boolean;
  galleryIndex: number;
  imgContainerRef: (el: HTMLDivElement | null) => void;
  onGoToImage: (carIdx: number, imgIdx: number) => void;
  onGoNext: (carIdx: number, total: number) => void;
  onGoPrev: (carIdx: number, total: number) => void;
  touchXRef: React.MutableRefObject<number>;
}

function CarPanel({
  car,
  carIdx,
  isActive,
  galleryIndex,
  imgContainerRef,
  onGoToImage,
  onGoNext,
  onGoPrev,
  touchXRef,
}: CarPanelProps) {
  const images = car.images;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchXRef.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0
        ? onGoNext(carIdx, images.length)
        : onGoPrev(carIdx, images.length);
    }
  };

  return (
    <>
      {/* ── Brand logo watermark ── */}
      {car.logo && (
        <div
          data-car={carIdx}
          data-anim="brand"
          className="absolute pointer-events-none select-none z-0 flex items-center justify-center"
          style={{
            opacity: 0,
            mixBlendMode: 'screen',
            left: 'clamp(0.5rem, 2vw, 2rem)',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 'clamp(180px, 28vw, 380px)',
            height: 'clamp(180px, 28vw, 380px)',
          }}
        >
          <img
            src={car.logo}
            alt=""
            className="w-full h-auto object-contain"
            style={{
              filter: car.logoInvert ? 'invert(1)' : 'none',
            }}
            draggable={false}
          />
        </div>
      )}

      {/* ── Content panel ── */}
      <div
        className={`absolute inset-0 z-10 flex items-center ${
          isActive ? '' : 'pointer-events-none'
        }`}
      >
        <div className="max-w-site mx-auto section-padding w-full pt-28 lg:pt-36 pb-12 lg:pb-16">
          <div className="grid lg:grid-cols-[1fr_1.6fr] gap-8 lg:gap-14 items-center">
            {/* ── Left: car info ── */}
            <div className="order-2 lg:order-1">
              <div data-car={carIdx} data-anim="info-top">
                <div className="mb-4 flex items-center gap-3">
                  <span className="block w-8 h-px bg-primary" />
                  <span className="font-display text-xs uppercase tracking-[0.25em] text-primary">
                    Featured Vehicle
                  </span>
                </div>
                <h2
                  className="font-display font-bold uppercase leading-[0.92] text-foreground mb-3"
                  style={{ fontSize: 'clamp(2.2rem, 4.5vw, 4.5rem)' }}
                >
                  {car.model}
                </h2>
                <div className="flex items-center gap-3 mb-5">
                  <span className="block w-6 h-px bg-border" />
                  <span className="font-display text-sm uppercase tracking-[0.2em] text-muted-foreground">
                    Available for Rent
                  </span>
                </div>
              </div>

              <div data-car={carIdx} data-anim="info-bottom">
                <p className="font-body text-base text-secondary-foreground max-w-md leading-relaxed mb-8">
                  {car.tagline}
                </p>
                <div className="flex gap-6 mb-8">
                  {car.specs.map((spec) => (
                    <div key={spec.label} className="text-center">
                      <div className="font-display text-2xl lg:text-3xl font-bold text-foreground leading-none">
                        {spec.value}
                      </div>
                      <div className="font-body text-[11px] uppercase tracking-[0.15em] text-muted-foreground mt-1">
                        {spec.label}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => scrollToTarget('contact')}
                    className="font-display text-sm uppercase tracking-widest px-8 py-3.5 bg-accent text-accent-foreground hover:bg-accent/90 transition-colors duration-300 cursor-pointer"
                  >
                    Request a Quote
                  </button>
                  <button
                    onClick={() => scrollToTarget('services')}
                    className="font-display text-sm uppercase tracking-widest px-8 py-3.5 border border-subtle text-secondary-foreground hover:text-foreground hover:border-foreground/20 transition-all duration-300 cursor-pointer"
                  >
                    View Fleet
                  </button>
                </div>
              </div>
            </div>

            {/* ── Right: image card ── */}
            <div className="order-1 lg:order-2">
              <div className="relative" style={{ perspective: '1000px' }}>
                <div
                  data-car={carIdx}
                  data-anim="glow"
                  className="absolute -inset-8 lg:-inset-12 rounded-lg blur-3xl pointer-events-none"
                  style={{
                    background: `radial-gradient(ellipse at center, hsl(${car.accent} / 0.35), transparent 70%)`,
                    opacity: 0,
                  }}
                />

                <div
                  data-car={carIdx}
                  data-anim="image"
                  className="relative aspect-[16/10] overflow-hidden border border-subtle bg-card"
                  style={{ transformStyle: 'preserve-3d' }}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  {/* Gallery images with unified color-grade */}
                  <div
                    ref={imgContainerRef}
                    className="absolute inset-0"
                    style={{ filter: 'brightness(0.88) contrast(1.12) saturate(0.8)' }}
                  >
                    {images.map((src, i) => (
                      <img
                        key={src}
                        src={src}
                        alt={`${car.brand} ${car.model} — view ${i + 1}`}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{
                          opacity: i === 0 ? 1 : 0,
                          objectPosition: car.imagePosition || 'center center',
                        }}
                        loading={i === 0 && carIdx === 0 ? 'eager' : 'lazy'}
                      />
                    ))}
                  </div>

                  {/* Vignette overlay — darkens edges, hides messy backgrounds */}
                  <div
                    className="absolute inset-0 pointer-events-none z-[1]"
                    style={{
                      background: 'radial-gradient(ellipse at center, transparent 40%, hsl(210 12% 7% / 0.45) 100%)',
                    }}
                  />

                  {/* Bottom color wash — subtle accent-tinted gradient */}
                  <div
                    className="absolute inset-0 pointer-events-none z-[1]"
                    style={{
                      background: `linear-gradient(to top, hsl(${car.accent} / 0.12) 0%, transparent 40%)`,
                    }}
                  />

                  <button
                    onClick={() => onGoPrev(carIdx, images.length)}
                    className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 z-[2] w-10 h-10 items-center justify-center bg-background/60 backdrop-blur-sm border border-subtle text-foreground/80 hover:text-foreground hover:bg-background/80 transition-colors duration-200 cursor-pointer"
                    aria-label="Previous image"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onGoNext(carIdx, images.length)}
                    className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 z-[2] w-10 h-10 items-center justify-center bg-background/60 backdrop-blur-sm border border-subtle text-foreground/80 hover:text-foreground hover:bg-background/80 transition-colors duration-200 cursor-pointer"
                    aria-label="Next image"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M6 12L10 8L6 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>

                  <div className="absolute bottom-3 right-3 z-[2] font-display text-xs uppercase tracking-[0.15em] text-foreground/70 bg-background/50 backdrop-blur-sm px-3 py-1.5">
                    {String(galleryIndex + 1).padStart(2, '0')}&nbsp;/&nbsp;
                    {String(images.length).padStart(2, '0')}
                  </div>
                </div>

                <div
                  data-car={carIdx}
                  data-anim="dots"
                  className="flex items-center justify-center gap-2 mt-4"
                >
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => onGoToImage(carIdx, i)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        i === galleryIndex
                          ? 'w-6 bg-primary'
                          : 'w-1.5 bg-muted-foreground/40 hover:bg-muted-foreground/60'
                      }`}
                      aria-label={`View image ${i + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
