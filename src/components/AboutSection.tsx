import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/hooks/use-lock-scroll';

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

      frames.forEach((frame) => {
        // Reveals
        const reveals = frame.querySelectorAll('[data-reveal]');
        if (reveals.length) {
          gsap.set(reveals, { y: 35, opacity: 0 });
          tweens.push(
            gsap.to(reveals, {
              y: 0, opacity: 1,
              duration: 0.7, stagger: 0.1, ease: 'power3.out',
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

    /* ── Mobile: vertical layout, simple reveals ── */
    mm.add('(max-width: 767px)', () => {
      const tweens: gsap.core.Tween[] = [];
      const els = section.querySelectorAll('[data-reveal], [data-card]');
      els.forEach((el) => {
        gsap.set(el, { y: 30, opacity: 0 });
        tweens.push(
          gsap.to(el, {
            y: 0, opacity: 1, duration: 0.7, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          })
        );
      });
      const counter = section.querySelector('[data-counter]') as HTMLElement;
      if (counter) {
        const obj = { val: 2000 };
        tweens.push(
          gsap.to(obj, {
            val: 2019, duration: 2, ease: 'power2.out',
            onUpdate: () => { counter.textContent = String(Math.round(obj.val)); },
            scrollTrigger: { trigger: counter, start: 'top 85%', once: true },
          })
        );
      }
      return () => tweens.forEach((t) => t.kill());
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="about" ref={sectionRef} className="relative overflow-hidden bg-background">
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
        {['Story', 'Services', 'Location', 'Contact'].map((label, i) => (
          <span
            key={label}
            className="font-display text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
          >
            <span className="text-accent mr-1.5">{String(i + 1).padStart(2, '0')}</span>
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
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-20 md:py-0"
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

          <div className="relative z-10 flex items-center max-w-site mx-auto section-padding w-full">
            <div className="max-w-xl">
              <div data-reveal className="flex items-center gap-3 mb-6">
                <span className="block w-8 h-px bg-accent" />
                <span className="font-display text-xs uppercase tracking-[0.25em] text-accent">
                  Our Story
                </span>
              </div>

              <div data-reveal className="mb-4">
                <span className="font-display font-bold uppercase text-white/90 block" style={{ fontSize: 'clamp(1.4rem, 2.5vw, 2rem)' }}>
                  Established
                </span>
                <span
                  data-counter
                  className="font-display font-extrabold uppercase text-accent block leading-none"
                  style={{ fontSize: 'clamp(4rem, 10vw, 9rem)' }}
                >
                  2019
                </span>
              </div>

              <div data-line-draw className="w-16 h-px bg-accent/60 mb-6 origin-left" />

              <p data-reveal className="font-body text-base lg:text-lg text-white/75 leading-relaxed mb-4 max-w-md">
                AK Anleggstjenester AS was founded on June 17, 2019 in Drangedal, Telemark.
                A small company built for practical work — rental of vehicles, machines, and
                equipment for the construction industry.
              </p>

              <p data-reveal className="font-body text-sm text-white/40">
                Org. nr. 923 077 634 — Private Limited Company (AS)
              </p>
            </div>
          </div>
        </div>

        {/* ═══════════════════════════
         * FRAME 2 — What We Do
         * ═══════════════════════════ */}
        <div
          data-frame
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-20 md:py-0"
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
              <div data-reveal className="flex items-center gap-3 mb-6">
                <span className="block w-8 h-px bg-accent" />
                <span className="font-display text-xs uppercase tracking-[0.25em] text-accent">
                  What We Do
                </span>
              </div>

              <h3
                data-reveal
                className="font-display font-extrabold uppercase text-white leading-[0.92] mb-10"
                style={{ fontSize: 'clamp(1.8rem, 3.5vw, 3rem)' }}
              >
                Rental Solutions for<br />
                <span className="text-accent">Construction Work</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
                {[
                  { num: '01', name: 'Vehicles', sub: 'Flexible rental for work-related transport needs' },
                  { num: '02', name: 'Light Motor Vehicles', sub: 'Cars & light vehicles for day-to-day work' },
                  { num: '03', name: 'Machines', sub: 'Construction machinery when extra capacity is needed' },
                  { num: '04', name: 'Equipment', sub: 'Supporting gear for site work & projects' },
                ].map((svc) => (
                  <div
                    key={svc.num}
                    data-card
                    className="border border-white/10 rounded-sm p-5 lg:p-6 bg-white/[0.03] backdrop-blur-sm hover:border-accent/40 hover:bg-accent/[0.05] transition-all duration-300"
                  >
                    <span className="font-display text-xs text-accent tabular-nums block mb-2">
                      {svc.num}
                    </span>
                    <span className="font-display font-bold uppercase text-white text-sm lg:text-base block mb-1.5 tracking-wide">
                      {svc.name}
                    </span>
                    <span className="font-body text-xs text-white/50 leading-relaxed">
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
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-20 md:py-0"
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
            <div className="max-w-xl">
              <div data-reveal className="flex items-center gap-3 mb-6">
                <span className="block w-8 h-px bg-accent" />
                <span className="font-display text-xs uppercase tracking-[0.25em] text-accent">
                  Where We Work
                </span>
              </div>

              <h3
                data-reveal
                className="font-display font-extrabold uppercase text-white leading-[0.92] mb-4"
                style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}
              >
                Drangedal<br />
                <span className="text-accent">&amp; Nearby</span>
              </h3>

              <div data-line-draw className="w-16 h-px bg-accent/60 mb-6 origin-left" />

              <p data-reveal className="font-body text-base lg:text-lg text-white/75 leading-relaxed mb-8 max-w-md">
                Based in Drangedal, Telemark — we serve local contractors, companies,
                and customers who need machinery or transport for construction projects
                in the region.
              </p>

              <div data-reveal className="border-l-2 border-accent pl-5 py-1">
                <span className="font-display text-xs uppercase tracking-[0.2em] text-accent block mb-2">
                  Registered Address
                </span>
                <span
                  data-typewriter
                  data-text="Singusdalsveien 95, 3750 Drangedal, Norway"
                  className="font-body text-lg text-white/90 block min-h-[1.75rem]"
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
          className="w-full md:w-screen flex-shrink-0 min-h-svh flex relative py-20 md:py-0"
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
            <div className="text-center max-w-xl">
              <div data-reveal className="flex items-center justify-center gap-3 mb-6">
                <span className="block w-8 h-px bg-accent" />
                <span className="font-display text-xs uppercase tracking-[0.25em] text-accent">
                  Get in Touch
                </span>
                <span className="block w-8 h-px bg-accent" />
              </div>

              <h3
                data-reveal
                className="font-display font-extrabold uppercase text-white leading-[0.92] mb-8"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 4rem)' }}
              >
                Ready to<br />
                <span className="text-accent">Work Together?</span>
              </h3>

              <a
                data-reveal
                href="tel:+4791248032"
                className="font-display font-bold text-white hover:text-accent transition-colors duration-300 block mb-3"
                style={{ fontSize: 'clamp(1.6rem, 4vw, 3rem)' }}
              >
                +47 912 48 032
              </a>

              <p data-reveal className="font-body text-sm text-white/40 mb-10">
                AK Anleggstjenester AS — Org. nr. 923 077 634
              </p>

              <div data-reveal>
                <button
                  onClick={() => scrollToTarget('contact')}
                  className="font-display text-sm uppercase tracking-widest px-10 py-4 bg-accent text-white hover:bg-accent/90 transition-colors duration-300 cursor-pointer rounded-sm"
                >
                  Contact Us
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
