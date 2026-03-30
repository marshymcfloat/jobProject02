import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/hooks/use-lock-scroll';
import { useTranslation } from 'react-i18next';

import panelTools from '@/assets/about/panel-tools.jpg';
import panelFleet from '@/assets/about/panel-fleet.jpg';
import panelLandscape from '@/assets/about/panel-landscape.jpg';
import panelKeys from '@/assets/about/panel-keys.jpg';

gsap.registerPlugin(ScrollTrigger);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * "The Filmstrip" — Horizontal scroll-jacked storytelling
 *
 * User scrolls vertically → content pans horizontally.
 * 4 full-viewport frames, each a chapter.
 * Progress bar at the bottom tracks position.
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const progressBar = progressRef.current;
    if (!section || !track || !progressBar) return;

    const mm = gsap.matchMedia();

    /* ── Desktop: horizontal scroll ── */
    mm.add('(min-width: 768px)', () => {
      const totalWidth = track.scrollWidth;
      const viewportWidth = window.innerWidth;

      const scrollTween = gsap.to(track, {
        x: () => -(totalWidth - viewportWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${totalWidth - viewportWidth}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressBar.style.transform = `scaleX(${self.progress})`;
          },
        },
      });

      // Per-frame animations using containerAnimation
      const frames = track.querySelectorAll('[data-frame]');
      const tweens: gsap.core.Tween[] = [scrollTween];

      frames.forEach((frame, frameIdx) => {
        // ── Eyebrow: line draws, then text fades in ──
        const eyebrow = frame.querySelector('[data-reveal-eyebrow]') as HTMLElement;
        const eyebrowLines = frame.querySelectorAll('[data-eyebrow-line]');
        if (eyebrow && eyebrowLines.length) {
          gsap.set(eyebrowLines, { scaleX: 0 });
          gsap.set(eyebrow, { opacity: 0 });
          const eyebrowTl = gsap.timeline({
            scrollTrigger: {
              trigger: frame,
              start: 'left 75%',
              containerAnimation: scrollTween,
              once: true,
            },
          });
          eyebrowTl.to(eyebrow, { opacity: 1, duration: 0.01 });
          eyebrowTl.to(eyebrowLines, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, 0);
          const eyebrowText = eyebrow.querySelector('span:not([data-eyebrow-line])');
          if (eyebrowText) {
            eyebrowTl.fromTo(eyebrowText,
              { opacity: 0, x: -10 },
              { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }, 0.3);
          }
          tweens.push(eyebrowTl as unknown as gsap.core.Tween);
        }

        // ── Small label — slides in from left ──
        const established = frame.querySelector('[data-reveal-established]') as HTMLElement;
        if (established) {
          gsap.set(established, { opacity: 0, x: -30 });
          tweens.push(
            gsap.to(established, {
              opacity: 1, x: 0, duration: 0.8, ease: 'power3.out',
              scrollTrigger: {
                trigger: frame, start: 'left 70%',
                containerAnimation: scrollTween, once: true,
              },
            })
          );
        }

        // ── Hero text — slides up from below ──
        const heroEls = frame.querySelectorAll('[data-reveal-year]');
        if (heroEls.length) {
          gsap.set(heroEls, { yPercent: 120, opacity: 0 });
          heroEls.forEach((el, i) => {
            tweens.push(
              gsap.to(el, {
                yPercent: 0, opacity: 1,
                duration: 1.2, ease: 'power4.out',
                delay: i * 0.15,
                scrollTrigger: {
                  trigger: frame, start: 'left 68%',
                  containerAnimation: scrollTween, once: true,
                },
              })
            );
          });
        }

        // ── Year glow (Frame 1 only) ──
        const yearGlow = frame.querySelector('[data-year-glow]') as HTMLElement;
        if (yearGlow) {
          tweens.push(
            gsap.to(yearGlow, {
              opacity: 1, duration: 1.5, ease: 'power2.out',
              scrollTrigger: {
                trigger: frame, start: 'left 65%',
                containerAnimation: scrollTween, once: true,
              },
            })
          );
        }

        // ── Date/subtitle — fades in with letter spacing ──
        const date = frame.querySelector('[data-reveal-date]') as HTMLElement;
        if (date) {
          gsap.set(date, { opacity: 0, letterSpacing: '0.5em' });
          tweens.push(
            gsap.to(date, {
              opacity: 1, letterSpacing: '0.15em',
              duration: 1.0, ease: 'power2.out',
              scrollTrigger: {
                trigger: frame, start: 'left 62%',
                containerAnimation: scrollTween, once: true,
              },
            })
          );
        }

        // Generic reveals (used by Frame 1's body text + all other frames)
        const reveals = frame.querySelectorAll('[data-reveal]');
        if (reveals.length) {
          gsap.set(reveals, { y: 35, opacity: 0 });
          tweens.push(
            gsap.to(reveals, {
              y: 0, opacity: 1,
              duration: 0.7, stagger: 0.15, ease: 'power3.out',
              scrollTrigger: {
                trigger: frame,
                start: 'left 75%',
                containerAnimation: scrollTween,
                once: true,
              },
            })
          );
        }

        // Image parallax — image moves slower than frame
        const pImg = frame.querySelector('[data-parallax-img]') as HTMLElement;
        if (pImg) {
          tweens.push(
            gsap.fromTo(pImg,
              { xPercent: -8 },
              {
                xPercent: 8, ease: 'none',
                scrollTrigger: {
                  trigger: frame,
                  start: 'left right',
                  end: 'right left',
                  containerAnimation: scrollTween,
                  scrub: true,
                },
              }
            )
          );
        }

        // Counter
        const counter = frame.querySelector('[data-counter]') as HTMLElement;
        if (counter) {
          const obj = { val: 2000 };
          tweens.push(
            gsap.to(obj, {
              val: 2019, duration: 2, ease: 'power2.out',
              onUpdate: () => { counter.textContent = String(Math.round(obj.val)); },
              scrollTrigger: {
                trigger: frame,
                start: 'left 70%',
                containerAnimation: scrollTween,
                once: true,
              },
            })
          );
        }

        // Cards stagger
        const cards = frame.querySelectorAll('[data-card]');
        if (cards.length) {
          gsap.set(cards, { y: 50, opacity: 0, scale: 0.94 });
          tweens.push(
            gsap.to(cards, {
              y: 0, opacity: 1, scale: 1,
              duration: 0.5, stagger: 0.12, ease: 'back.out(1.4)',
              scrollTrigger: {
                trigger: frame,
                start: 'left 60%',
                containerAnimation: scrollTween,
                once: true,
              },
            })
          );
        }

        // Typewriter
        const typeEl = frame.querySelector('[data-typewriter]') as HTMLElement;
        if (typeEl) {
          const fullText = typeEl.dataset.text || '';
          typeEl.textContent = '';
          tweens.push(
            gsap.to({ length: 0 }, {
              length: fullText.length,
              duration: 1.5, ease: 'none',
              onUpdate() {
                typeEl.textContent = fullText.slice(0, Math.round(this.targets()[0].length));
              },
              scrollTrigger: {
                trigger: frame,
                start: 'left 55%',
                containerAnimation: scrollTween,
                once: true,
              },
            })
          );
        }

        // Line draws
        const lines = frame.querySelectorAll('[data-line-draw]');
        lines.forEach((line) => {
          gsap.set(line, { scaleX: 0 });
          tweens.push(
            gsap.to(line, {
              scaleX: 1, duration: 0.8, ease: 'power3.out',
              scrollTrigger: {
                trigger: frame,
                start: 'left 70%',
                containerAnimation: scrollTween,
                once: true,
              },
            })
          );
        });
      });

      return () => tweens.forEach((t) => t.kill());
    });

    /* ── Mobile: stacking cards + rich animations ── */
    mm.add('(max-width: 767px)', () => {
      const tweens: gsap.core.Tween[] = [];
      const allFrames = section.querySelectorAll('[data-frame]') as NodeListOf<HTMLElement>;
      const totalFrames = allFrames.length;

      // Make frames stack on top of each other
      allFrames.forEach((frame, i) => {
        if (i < totalFrames - 1) {
          const nextFrame = allFrames[i + 1];

          // Pin this card while the next one scrolls up over it
          const st = ScrollTrigger.create({
            trigger: frame,
            start: 'top top',
            end: 'bottom top',
            pin: true,
            pinSpacing: false,
          });
          tweens.push(st as unknown as gsap.core.Tween);

          // Scale down + darken as the NEXT card scrolls over this one
          tweens.push(
            gsap.fromTo(frame,
              { scale: 1, filter: 'brightness(1)' },
              {
                scale: 0.92,
                filter: 'brightness(0.3)',
                ease: 'none',
                scrollTrigger: {
                  trigger: nextFrame,
                  start: 'top bottom',
                  end: 'top 20%',
                  scrub: 0.5,
                },
              }
            )
          );
        }

        // ── Per-frame content animations ──

        // Background parallax
        const pImg = frame.querySelector('[data-parallax-img]') as HTMLElement;
        if (pImg) {
          tweens.push(
            gsap.fromTo(pImg,
              { yPercent: -8 },
              {
                yPercent: 8, ease: 'none',
                scrollTrigger: {
                  trigger: frame,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            )
          );
        }

        // Eyebrow — line draws then text fades
        const eyebrow = frame.querySelector('[data-reveal-eyebrow]') as HTMLElement;
        const eyebrowLines = frame.querySelectorAll('[data-eyebrow-line]');
        if (eyebrow && eyebrowLines.length) {
          gsap.set(eyebrowLines, { scaleX: 0 });
          gsap.set(eyebrow, { opacity: 0 });
          const eyebrowTl = gsap.timeline({
            scrollTrigger: { trigger: frame, start: 'top 60%', once: true },
          });
          eyebrowTl.to(eyebrow, { opacity: 1, duration: 0.01 });
          eyebrowTl.to(eyebrowLines, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, 0);
          const eyebrowText = eyebrow.querySelector('span:not([data-eyebrow-line])');
          if (eyebrowText) {
            eyebrowTl.fromTo(eyebrowText,
              { opacity: 0, x: -10 },
              { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out' }, 0.3);
          }
          tweens.push(eyebrowTl as unknown as gsap.core.Tween);
        }

        // Small label — slides in from left
        const established = frame.querySelector('[data-reveal-established]') as HTMLElement;
        if (established) {
          gsap.set(established, { opacity: 0, x: -20 });
          tweens.push(
            gsap.to(established, {
              opacity: 1, x: 0, duration: 0.7, ease: 'power3.out',
              scrollTrigger: { trigger: frame, start: 'top 55%', once: true },
            })
          );
        }

        // Hero text — slides up from below
        const heroEls = frame.querySelectorAll('[data-reveal-year]');
        if (heroEls.length) {
          gsap.set(heroEls, { yPercent: 100, opacity: 0 });
          heroEls.forEach((el, idx) => {
            tweens.push(
              gsap.to(el, {
                yPercent: 0, opacity: 1,
                duration: 1.0, ease: 'power4.out',
                delay: idx * 0.12,
                scrollTrigger: { trigger: frame, start: 'top 50%', once: true },
              })
            );
          });
        }

        // Date — letter spacing compression
        const date = frame.querySelector('[data-reveal-date]') as HTMLElement;
        if (date) {
          gsap.set(date, { opacity: 0, letterSpacing: '0.4em' });
          tweens.push(
            gsap.to(date, {
              opacity: 1, letterSpacing: '0.15em',
              duration: 0.8, ease: 'power2.out',
              scrollTrigger: { trigger: frame, start: 'top 45%', once: true },
            })
          );
        }

        // Line draws
        const lines = frame.querySelectorAll('[data-line-draw]');
        lines.forEach((line) => {
          gsap.set(line, { scaleX: 0 });
          tweens.push(
            gsap.to(line, {
              scaleX: 1, duration: 0.8, ease: 'power3.out',
              scrollTrigger: { trigger: frame, start: 'top 40%', once: true },
            })
          );
        });

        // Generic reveals
        const reveals = frame.querySelectorAll('[data-reveal]');
        reveals.forEach((el, idx) => {
          gsap.set(el, { y: 25, opacity: 0 });
          tweens.push(
            gsap.to(el, {
              y: 0, opacity: 1, duration: 0.6, ease: 'power3.out',
              delay: idx * 0.08,
              scrollTrigger: { trigger: frame, start: 'top 40%', once: true },
            })
          );
        });

        // Cards — bounce in
        const cards = frame.querySelectorAll('[data-card]');
        if (cards.length) {
          gsap.set(cards, { y: 40, opacity: 0, scale: 0.95 });
          cards.forEach((card, idx) => {
            tweens.push(
              gsap.to(card, {
                y: 0, opacity: 1, scale: 1,
                duration: 0.6, ease: 'back.out(1.4)',
                delay: idx * 0.1,
                scrollTrigger: { trigger: frame, start: 'top 35%', once: true },
              })
            );
          });
        }

        // Year glow
        const yearGlow = frame.querySelector('[data-year-glow]') as HTMLElement;
        if (yearGlow) {
          tweens.push(
            gsap.to(yearGlow, {
              opacity: 1, duration: 1.2, ease: 'power2.out',
              scrollTrigger: { trigger: frame, start: 'top 50%', once: true },
            })
          );
        }

        // Typewriter
        const typeEl = frame.querySelector('[data-typewriter]') as HTMLElement;
        if (typeEl) {
          const fullText = typeEl.dataset.text || '';
          typeEl.textContent = '';
          tweens.push(
            gsap.to({ length: 0 }, {
              length: fullText.length,
              duration: 1.5, ease: 'none',
              onUpdate() {
                typeEl.textContent = fullText.slice(0, Math.round(this.targets()[0].length));
              },
              scrollTrigger: { trigger: frame, start: 'top 35%', once: true },
            })
          );
        }
      });

      // Counter
      const counter = section.querySelector('[data-counter]') as HTMLElement;
      if (counter) {
        const obj = { val: 2000 };
        tweens.push(
          gsap.to(obj, {
            val: 2019, duration: 2, ease: 'power2.out',
            onUpdate: () => { counter.textContent = String(Math.round(obj.val)); },
            scrollTrigger: { trigger: counter, start: 'top 50%', once: true },
          })
        );
      }

      return () => tweens.forEach((t) => {
        if ('kill' in t) t.kill();
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="relative overflow-hidden bg-background" style={{ backgroundColor: 'hsl(210 12% 7%)' }}>
      {/* Progress bar — sticks to bottom during pin */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-border/40 z-30">
        <div
          ref={progressRef}
          className="h-full bg-accent origin-left"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Frame navigation dots — fixed center-bottom */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 hidden md:flex items-center gap-6">
        {[t('about.navStory'), t('about.navServices'), t('about.navLocation'), t('about.navContact')].map((label, i) => (
          <span
            key={label}
            className="font-display text-sm font-medium tracking-normal text-white/80"
          >
            <span className="text-white/90 mr-1.5">{String(i + 1).padStart(2, '0')}</span>
            {label}
          </span>
        ))}
      </div>

      {/* ── Horizontal track ── */}
      <div
        ref={trackRef}
        className="flex flex-col md:flex-row md:flex-nowrap"
      >

        {/* ═══════════════════════════
         * FRAME 1 — Est. 2019
         * ═══════════════════════════ */}
        <div
          data-frame
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-14 md:py-0"
        >
          {/* Background image with parallax */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              data-parallax-img
              src={panelTools}
              alt=""
              className="w-[120%] h-full object-cover"
              style={{ filter: 'brightness(0.25) saturate(0.6)' }}
              loading="eager"
            />
          </div>
          {/* Gradient overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30" />

          {/* Faint accent glow behind the year */}
          <div
            data-year-glow
            className="absolute pointer-events-none z-[1]"
            style={{
              left: '10%',
              top: '35%',
              width: 'clamp(300px, 40vw, 600px)',
              height: 'clamp(200px, 25vw, 400px)',
              background: 'radial-gradient(ellipse at center, hsl(24 63% 47% / 0.12) 0%, transparent 70%)',
              filter: 'blur(60px)',
              opacity: 0,
            }}
          />

          <div className="relative z-10 flex items-center max-w-site mx-auto section-padding w-full">
            <div className="max-w-2xl">
              <div data-reveal-eyebrow className="flex items-center gap-3 mb-4 md:mb-8">
                <span data-eyebrow-line className="block w-8 md:w-10 h-px bg-accent origin-left" />
                <span className="font-display text-[10px] md:text-sm font-semibold tracking-wide text-white/90">
                  {t('about.frame1.eyebrow')}
                </span>
              </div>

              <span
                data-reveal-established
                className="font-display text-[10px] md:text-sm font-medium tracking-wide text-white/80 block mb-2 md:mb-3"
              >
                {t('about.frame1.established')}
              </span>

              <div className="overflow-hidden mb-1 md:mb-2">
                <span
                  data-counter
                  data-reveal-year
                  className="font-display font-extrabold text-accent block leading-none"
                  style={{ fontSize: 'clamp(3.5rem, 14vw, 12rem)', letterSpacing: '-0.02em' }}
                >
                  2019
                </span>
              </div>

              <span
                data-reveal-date
                className="font-body text-xs md:text-sm font-medium text-white/80 tracking-wide block mb-4 md:mb-8"
              >
                {t('about.frame1.date')}
              </span>

              <div data-line-draw className="w-14 md:w-20 h-px bg-accent/50 mb-4 md:mb-8 origin-left" />

              <p data-reveal className="font-body text-sm md:text-lg lg:text-xl text-white/80 leading-relaxed mb-3 md:mb-4 max-w-lg">
                {t('about.frame1.body')}
              </p>

              <p data-reveal className="font-body text-[11px] md:text-sm font-medium text-white/80 tracking-normal">
                {t('about.frame1.orgInfo')}
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════
         * FRAME 2 — What We Do
         * ═══════════════════════════ */}
        <div
          data-frame
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-14 md:py-0"
        >
          {/* Background */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              data-parallax-img
              src={panelFleet}
              alt=""
              className="w-[120%] h-full object-cover"
              style={{ filter: 'brightness(0.2) saturate(0.5)' }}
              loading="lazy"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-black/60" />

          <div className="relative z-10 flex items-center max-w-site mx-auto section-padding w-full">
            <div className="w-full max-w-3xl">
              {/* Eyebrow */}
              <div data-reveal-eyebrow className="flex items-center gap-3 mb-4 md:mb-8">
                <span data-eyebrow-line className="block w-8 md:w-10 h-px bg-accent origin-left" />
                <span className="font-display text-[10px] md:text-sm font-semibold tracking-wide text-white/90">
                  {t('about.frame2.eyebrow')}
                </span>
              </div>

              {/* Small label — hidden on mobile to save space */}
              <span
                data-reveal-established
                className="hidden md:block font-display text-sm font-medium tracking-wide text-white/80 mb-3"
              >
                {t('about.frame2.smallLabel')}
              </span>

              {/* Hero headline */}
              <div className="overflow-hidden mb-1 md:mb-3">
                <h3
                  data-reveal-year
                  className="font-display font-extrabold uppercase text-white leading-[0.92]"
                  style={{ fontSize: 'clamp(1.8rem, 7vw, 5.5rem)', letterSpacing: '-0.01em' }}
                >
                  {t('about.frame2.headline1')}
                </h3>
              </div>
              <div className="overflow-hidden mb-2 md:mb-4">
                <h3
                  data-reveal-year
                  className="font-display font-extrabold uppercase text-accent leading-[0.92]"
                  style={{ fontSize: 'clamp(1.8rem, 7vw, 5.5rem)', letterSpacing: '-0.01em' }}
                >
                  {t('about.frame2.headline2')}
                </h3>
              </div>

              {/* Subtitle — hidden on mobile */}
              <span
                data-reveal-date
                className="hidden md:block font-body text-sm font-medium text-white/80 tracking-wide mb-10"
              >
                {t('about.frame2.subtitle')}
              </span>

              <div className="grid grid-cols-2 gap-2 md:gap-4 lg:gap-5 mt-4 md:mt-0">
                {[
                  { num: '01', name: t('about.frame2.svc1Name'), sub: t('about.frame2.svc1Sub') },
                  { num: '02', name: t('about.frame2.svc2Name'), sub: t('about.frame2.svc2Sub') },
                  { num: '03', name: t('about.frame2.svc3Name'), sub: t('about.frame2.svc3Sub') },
                  { num: '04', name: t('about.frame2.svc4Name'), sub: t('about.frame2.svc4Sub') },
                ].map((svc) => (
                  <div
                    key={svc.num}
                    data-card
                    className="border border-white/10 p-3 md:p-5 lg:p-6 bg-white/[0.03] backdrop-blur-sm hover:border-accent/40 hover:bg-accent/[0.05] transition-all duration-300 cursor-pointer"
                  >
                    <span className="font-display text-[10px] md:text-sm font-semibold text-accent tabular-nums tracking-normal block mb-1 md:mb-2">
                      {svc.num}
                    </span>
                    <span className="font-display font-bold text-white text-xs md:text-sm lg:text-base block mb-0.5 md:mb-1.5 tracking-normal">
                      {svc.name}
                    </span>
                    <span className="font-body text-[10px] md:text-sm font-medium text-white/80 leading-relaxed hidden md:block">
                      {svc.sub}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════
         * FRAME 3 — Where We Work
         * ═══════════════════════════ */}
        <div
          data-frame
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-14 md:py-0"
        >
          {/* Background */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              data-parallax-img
              src={panelLandscape}
              alt=""
              className="w-[120%] h-full object-cover"
              style={{ filter: 'brightness(0.45) saturate(0.8)' }}
              loading="lazy"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          <div className="relative z-10 flex items-center max-w-site mx-auto section-padding w-full">
            <div className="max-w-2xl">
              {/* Eyebrow */}
              <div data-reveal-eyebrow className="flex items-center gap-3 mb-4 md:mb-8">
                <span data-eyebrow-line className="block w-8 md:w-10 h-px bg-accent origin-left" />
                <span className="font-display text-[10px] md:text-sm font-semibold tracking-wide text-white/90">
                  {t('about.frame3.eyebrow')}
                </span>
              </div>

              {/* Small label */}
              <span
                data-reveal-established
                className="font-display text-[10px] md:text-sm font-medium tracking-wide text-white/80 block mb-2 md:mb-3"
              >
                {t('about.frame3.basedIn')}
              </span>

              {/* Hero location name */}
              <div className="overflow-hidden mb-1 md:mb-2">
                <h3
                  data-reveal-year
                  className="font-display font-extrabold uppercase text-white leading-[0.92]"
                  style={{ fontSize: 'clamp(2.5rem, 9vw, 8rem)', letterSpacing: '-0.02em' }}
                >
                  Drangedal
                </h3>
              </div>

              {/* Region subtitle */}
              <span
                data-reveal-date
                className="font-body text-xs md:text-sm font-medium text-white/80 tracking-wide block mb-4 md:mb-8"
              >
                {t('about.frame3.region')}
              </span>

              <div data-line-draw className="w-14 md:w-20 h-px bg-accent/50 mb-4 md:mb-8 origin-left" />

              <p data-reveal className="font-body text-sm md:text-lg lg:text-xl text-white/80 leading-relaxed mb-4 md:mb-8 max-w-lg">
                {t('about.frame3.body')}
              </p>

              <div data-reveal className="border-l-2 border-accent/40 pl-4 md:pl-5 py-2">
                <span className="font-display text-[10px] md:text-sm font-semibold tracking-wide text-white/90 block mb-1 md:mb-2">
                  {t('about.frame3.addressLabel')}
                </span>
                <span
                  data-typewriter
                  data-text="Singusdalsveien 95, 3750 Drangedal, Norway"
                  className="font-body text-sm md:text-lg text-white/90 block min-h-[1.25rem] md:min-h-[1.75rem]"
                >
                  Singusdalsveien 95, 3750 Drangedal, Norway
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════
         * FRAME 4 — Get in Touch
         * ═══════════════════════════ */}
        <div
          data-frame
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-14 md:py-0"
        >
          {/* Background */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              data-parallax-img
              src={panelKeys}
              alt=""
              className="w-[120%] h-full object-cover"
              style={{ filter: 'brightness(0.3) saturate(0.5) blur(2px)' }}
              loading="lazy"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/50" />

          <div className="relative z-10 flex items-center justify-center max-w-site mx-auto section-padding w-full">
            <div className="text-center max-w-2xl">
              {/* Eyebrow — centered with lines on both sides */}
              <div data-reveal-eyebrow className="flex items-center justify-center gap-3 mb-4 md:mb-8">
                <span data-eyebrow-line className="block w-8 md:w-10 h-px bg-accent origin-right" />
                <span className="font-display text-[10px] md:text-sm font-semibold tracking-wide text-white/90">
                  {t('about.frame4.eyebrow')}
                </span>
                <span data-eyebrow-line className="block w-8 md:w-10 h-px bg-accent origin-left" />
              </div>

              {/* Small label */}
              <span
                data-reveal-established
                className="font-display text-[10px] md:text-sm font-medium tracking-wide text-white/80 block mb-2 md:mb-3"
              >
                {t('about.frame4.readyTo')}
              </span>

              {/* Hero headline */}
              <div className="overflow-hidden mb-1 md:mb-3">
                <h3
                  data-reveal-year
                  className="font-display font-extrabold uppercase text-white leading-[0.92]"
                  style={{ fontSize: 'clamp(2.2rem, 8vw, 7rem)', letterSpacing: '-0.02em' }}
                >
                  {t('about.frame4.work')}
                </h3>
              </div>
              <div className="overflow-hidden mb-3 md:mb-4">
                <h3
                  data-reveal-year
                  className="font-display font-extrabold uppercase text-accent leading-[0.92]"
                  style={{ fontSize: 'clamp(2.2rem, 8vw, 7rem)', letterSpacing: '-0.02em' }}
                >
                  {t('about.frame4.together')}
                </h3>
              </div>

              {/* Phone number */}
              <a
                data-reveal-date
                href="tel:+4791248032"
                className="font-display font-bold text-white/90 hover:text-accent transition-colors duration-300 block mb-2 md:mb-3"
                style={{ fontSize: 'clamp(1.3rem, 4vw, 3rem)' }}
              >
                +47 912 48 032
              </a>

              <p data-reveal className="font-body text-[11px] md:text-sm font-medium text-white/80 tracking-normal mb-6 md:mb-10">
                {t('about.frame4.orgInfo')}
              </p>

              <div data-reveal>
                <button
                  onClick={() => scrollToTarget('contact')}
                  className="font-display text-xs md:text-sm font-bold tracking-wide px-8 md:px-10 py-3 md:py-4 bg-accent text-white hover:bg-accent/90 transition-colors duration-300 cursor-pointer"
                >
                  {t('about.frame4.contactUs')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
