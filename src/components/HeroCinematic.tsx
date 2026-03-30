import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import logo from "@/assets/logo.png";
import heroBg from "@/assets/bg-hero.jpg";
import { scrollToTarget, getLenisInstance } from "@/hooks/use-lock-scroll";

gsap.registerPlugin(ScrollTrigger);

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * HeroCinematic
 *
 * Phase 1 — Cinematic overlay intro (plays every page load)
 * Phase 2 — Permanent hero landing section
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const HeroCinematic = () => {
  const showIntro = true;
  const [introComplete, setIntroComplete] = useState(false);

  /* ── Phase 2 refs ── */
  const heroLogoRef = useRef<HTMLImageElement>(null);
  const heroH1Ref = useRef<HTMLSpanElement>(null);
  const heroH2Ref = useRef<HTMLSpanElement>(null);
  const heroSubRef = useRef<HTMLParagraphElement>(null);
  const heroAccentRef = useRef<HTMLDivElement>(null);
  const heroCtaRef = useRef<HTMLDivElement>(null);

  /* ── Phase 1 (overlay) refs ── */
  const overlayRef = useRef<HTMLDivElement>(null);
  const overlayBgRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const overlayLogoRef = useRef<HTMLDivElement>(null);
  const overlayLogoImgRef = useRef<HTMLImageElement>(null);
  const shimmerRef = useRef<HTMLDivElement>(null);
  const overlayH1Ref = useRef<HTMLSpanElement>(null);
  const overlayH2Ref = useRef<HTMLSpanElement>(null);
  const overlaySubRef = useRef<HTMLParagraphElement>(null);
  const overlayAccentRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const scrollLineRef = useRef<HTMLDivElement>(null);

  const transitionedRef = useRef(false);
  const entranceTlRef = useRef<gsap.core.Timeline | null>(null);


  /* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   * Phase 1 — cinematic intro entrance + transition
   * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
  useEffect(() => {
    if (!showIntro) return;

    const streak = streakRef.current;
    const logoWrap = overlayLogoRef.current;
    const logoImg = overlayLogoImgRef.current;
    const shimmer = shimmerRef.current;
    const h1 = overlayH1Ref.current;
    const h2 = overlayH2Ref.current;
    const sub = overlaySubRef.current;
    const accent = overlayAccentRef.current;
    const hint = scrollHintRef.current;
    const sLine = scrollLineRef.current;
    const overlay = overlayRef.current;
    const overlayBg = overlayBgRef.current;

    // Phase 2 elements
    const heroLogo = heroLogoRef.current;
    const heroH1 = heroH1Ref.current;
    const heroH2 = heroH2Ref.current;
    const heroSub = heroSubRef.current;
    const heroAccent = heroAccentRef.current;
    const heroCta = heroCtaRef.current;

    if (
      !streak || !logoWrap || !logoImg || !shimmer || !h1 || !h2 ||
      !sub || !accent || !hint || !sLine || !overlay || !overlayBg ||
      !heroLogo || !heroH1 || !heroH2 || !heroSub || !heroAccent || !heroCta
    ) return;

    const prefersRM = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Hide Phase 2 elements initially (they reveal after transition)
    gsap.set(heroLogo, { opacity: 0, scale: 0.9 });
    gsap.set([heroH1, heroH2], { yPercent: 110 });
    gsap.set(heroSub, { opacity: 0, y: 10 });
    gsap.set(heroAccent, { scaleX: 0 });
    gsap.set(Array.from(heroCta.children), { opacity: 0, y: 20 });

    if (prefersRM) {
      // Skip intro entirely
      gsap.set(overlay, { visibility: "hidden" });
      gsap.set(heroLogo, { opacity: 1, scale: 1 });
      gsap.set([heroH1, heroH2], { yPercent: 0 });
      gsap.set(heroSub, { opacity: 0.6, y: 0 });
      gsap.set(heroAccent, { scaleX: 1 });
      gsap.set(Array.from(heroCta.children), { opacity: 1, y: 0 });
      setIntroComplete(true);
      return;
    }

    // Lock scroll during intro
    const lenis = getLenisInstance();
    lenis?.stop();
    document.body.style.overflow = "hidden";

    // Set Phase 1 initial states
    gsap.set([h1, h2], { yPercent: 110 });
    gsap.set(accent, { scaleX: 0 });
    gsap.set(sLine, { scaleY: 0 });

    /* ── Phase 1 entrance timeline (identical to original LogoIntro) ── */
    const tl = gsap.timeline();
    entranceTlRef.current = tl;

    // Light streak sweeps
    tl.fromTo(streak,
      { xPercent: -120, opacity: 0 },
      { xPercent: 120, opacity: 0.9, duration: 0.9, ease: "power2.inOut" },
      0.3,
    );
    tl.to(streak, { opacity: 0, duration: 0.3, ease: "power1.in" }, 0.95);

    // Logo fades in
    tl.fromTo(logoImg,
      { opacity: 0, scale: 0.92 },
      { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
      0.55,
    );

    // Shimmer crawls across logo
    tl.fromTo(shimmer,
      { xPercent: -120 },
      { xPercent: 200, duration: 1.8, ease: "power1.inOut" },
      1.4,
    );

    // Accent line grows
    tl.fromTo(accent,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.8, ease: "power3.out" },
      1.3,
    );

    // Headline lines slide up
    tl.fromTo(h1,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.7, ease: "power3.out" },
      1.5,
    );
    tl.fromTo(h2,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.7, ease: "power3.out" },
      1.7,
    );

    // Subtitle fades in
    tl.fromTo(sub,
      { opacity: 0, y: 10 },
      { opacity: 0.6, y: 0, duration: 0.8, ease: "power2.out" },
      2.0,
    );

    // Scroll hint
    tl.fromTo(hint,
      { opacity: 0 },
      { opacity: 0.7, duration: 0.6, ease: "power2.out" },
      2.3,
    );
    tl.fromTo(sLine,
      { scaleY: 0 },
      { scaleY: 1, duration: 0.5, ease: "power2.out" },
      2.5,
    );

    // Continuous pulse
    tl.to(hint, {
      opacity: 0.3, duration: 1.5, repeat: -1, yoyo: true, ease: "sine.inOut",
    }, 3.0);

    /* ── Transition: Phase 1 → Phase 2 ── */
    const transitionToHero = () => {
      if (transitionedRef.current) return;
      transitionedRef.current = true;

      // Kill the entrance pulse
      entranceTlRef.current?.kill();

      // Reset scroll to top before transition starts
      window.scrollTo(0, 0);

      const trans = gsap.timeline({
        onComplete: () => {
          setIntroComplete(true);

          // Make Phase 2 content visible (user won't see it — they're scrolling into content)
          gsap.set(heroLogo, { opacity: 1, scale: 1 });
          gsap.set([heroH1, heroH2], { yPercent: 0 });
          gsap.set(heroSub, { opacity: 0.6, y: 0 });
          gsap.set(heroAccent, { scaleX: 1 });
          gsap.set(Array.from(heroCta.children), { opacity: 1, y: 0 });

          // Unlock scroll and jump past Phase 2 to HeroSection
          document.body.style.overflow = "";
          ScrollTrigger.refresh();

          // Jump to exactly the top of HeroSection (right after #hero)
          const heroSection = document.querySelector('#hero');
          if (heroSection) {
            const target = heroSection.offsetTop + heroSection.offsetHeight;
            window.scrollTo(0, target);
            lenis?.scrollTo(target, { immediate: true });
          }

          lenis?.start();
        },
      });

      /* ── Overlay dissolves ── */

      // Scroll hint vanishes first
      trans.to(hint, { opacity: 0, duration: 0.4, ease: "power1.in" }, 0);

      // Subtitle drifts away
      trans.to(sub, { opacity: 0, y: -15, duration: 0.5, ease: "power2.in" }, 0.1);

      // Accent line retracts
      trans.to(accent, {
        scaleX: 0, opacity: 0, duration: 0.4, ease: "power2.in",
      }, 0.15);

      // Headline lines drift up and fade — staggered
      trans.to(h2, {
        y: -40, opacity: 0, duration: 0.6, ease: "power2.in",
      }, 0.2);
      trans.to(h1, {
        y: -50, opacity: 0, duration: 0.7, ease: "power2.in",
      }, 0.3);

      // Logo fades last
      trans.to(logoImg, {
        scale: 0.8, opacity: 0, duration: 0.8, ease: "power2.inOut",
      }, 0.3);

      // Background dissolves — slow, cinematic
      trans.to(overlayBg, {
        opacity: 0, duration: 1.2, ease: "power1.inOut",
      }, 0.2);

      // Hide overlay
      trans.set(overlay, { visibility: "hidden" }, 1.5);
    };

    // Listen for first scroll intent to trigger transition
    const onScrollIntent = () => {
      transitionToHero();
      window.removeEventListener("wheel", onScrollIntent);
      window.removeEventListener("touchmove", onScrollIntent);
      window.removeEventListener("keydown", onKeyScroll);
    };
    const onKeyScroll = (e: KeyboardEvent) => {
      if (["ArrowDown", "Space", "PageDown"].includes(e.code)) {
        onScrollIntent();
      }
    };

    // Attach listeners after entrance animation is mostly done
    const attachTimer = setTimeout(() => {
      window.addEventListener("wheel", onScrollIntent, { passive: true });
      window.addEventListener("touchmove", onScrollIntent, { passive: true });
      window.addEventListener("keydown", onKeyScroll);
    }, 2800);

    return () => {
      clearTimeout(attachTimer);
      tl.kill();
      window.removeEventListener("wheel", onScrollIntent);
      window.removeEventListener("touchmove", onScrollIntent);
      window.removeEventListener("keydown", onKeyScroll);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [showIntro]);

  return (
    <>
      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       * Phase 2 — Permanent hero section
       * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section
        id="hero"
        className="h-svh relative overflow-hidden bg-background"
      >
        {/* Background image */}
        <img
          src={heroBg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: "center 40%" }}
        />
        {/* Dark overlay for text contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, hsl(210 12% 7% / 0.55) 0%, hsl(210 12% 7% / 0.7) 50%, hsl(210 12% 7% / 0.85) 100%)",
          }}
        />

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-4">
          {/* Logo */}
          <img
            ref={heroLogoRef}
            src={logo}
            alt="AK Anleggstjenester"
            className="h-16 md:h-24 lg:h-32 w-auto mb-6 lg:mb-8 will-change-transform"
            style={{ opacity: showIntro ? 0 : undefined }}
          />

          {/* Accent line */}
          <div
            ref={heroAccentRef}
            className="w-12 lg:w-16 h-px bg-accent mb-6 lg:mb-8 origin-center"
          />

          {/* Headline */}
          <div className="text-center mb-5 lg:mb-6">
            <div className="overflow-hidden">
              <span
                ref={heroH1Ref}
                className="block font-display font-extrabold uppercase text-foreground leading-[0.92] will-change-transform"
                style={{
                  fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                  letterSpacing: "0.04em",
                }}
              >
                Premium Rental
              </span>
            </div>
            <div className="overflow-hidden">
              <span
                ref={heroH2Ref}
                className="block font-display font-extrabold uppercase text-accent leading-[0.92] will-change-transform"
                style={{
                  fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                  letterSpacing: "0.04em",
                }}
              >
                Fleet
              </span>
            </div>
          </div>

          {/* Subtitle */}
          <p
            ref={heroSubRef}
            className="font-body text-sm md:text-base lg:text-lg text-secondary-foreground tracking-[0.2em] uppercase text-center mb-10 lg:mb-12"
            style={{ opacity: showIntro ? 0 : undefined }}
          >
            Vehicles, Machines &amp; Equipment — Drangedal, Telemark
          </p>

          {/* CTA buttons */}
          <div ref={heroCtaRef} className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => scrollToTarget("services")}
              className="font-display text-sm uppercase tracking-widest px-8 py-3.5 bg-accent text-accent-foreground hover:bg-accent/90 transition-colors duration-300 cursor-pointer"
            >
              Explore Fleet
            </button>
            <button
              onClick={() => scrollToTarget("contact")}
              className="font-display text-sm uppercase tracking-widest px-8 py-3.5 border border-subtle text-secondary-foreground hover:text-foreground hover:border-foreground/20 transition-all duration-300 cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>

      {/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
       * Phase 1 — Cinematic intro overlay (one-time)
       * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      {showIntro && !introComplete && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-50 pointer-events-none"
        >
          {/* Solid dark background */}
          <div ref={overlayBgRef} className="absolute inset-0 bg-background" />

          {/* Light streak */}
          <div
            ref={streakRef}
            className="absolute top-1/2 -translate-y-1/2 left-0 w-full pointer-events-none z-10"
            style={{
              height: "2px",
              background:
                "linear-gradient(90deg, transparent 10%, hsl(200 30% 55% / 0.5) 35%, hsl(0 0% 100% / 0.9) 50%, hsl(200 30% 55% / 0.5) 65%, transparent 90%)",
              boxShadow:
                "0 0 40px 12px hsl(200 25% 50% / 0.2), 0 0 100px 40px hsl(200 25% 50% / 0.08)",
              opacity: 0,
            }}
          />

          {/* Central content */}
          <div className="relative z-10 h-full flex flex-col items-center justify-center px-4">
            {/* Logo + shimmer */}
            <div
              ref={overlayLogoRef}
              className="relative overflow-hidden mb-6 lg:mb-8 will-change-transform"
            >
              <img
                ref={overlayLogoImgRef}
                src={logo}
                alt="AK Anleggstjenester"
                className="h-16 md:h-24 lg:h-32 w-auto will-change-transform"
                style={{ opacity: 0 }}
              />
              <div
                ref={shimmerRef}
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(110deg, transparent 25%, hsl(0 0% 100% / 0.12) 40%, hsl(0 0% 100% / 0.22) 50%, hsl(0 0% 100% / 0.12) 60%, transparent 75%)",
                  transform: "translateX(-120%)",
                }}
              />
            </div>

            {/* Accent line */}
            <div
              ref={overlayAccentRef}
              className="w-12 lg:w-16 h-px bg-accent mb-6 lg:mb-8 origin-center"
            />

            {/* Headline */}
            <div className="text-center mb-5 lg:mb-6">
              <div className="overflow-hidden">
                <span
                  ref={overlayH1Ref}
                  className="block font-display font-extrabold uppercase text-foreground leading-[0.92] will-change-transform"
                  style={{
                    fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                    letterSpacing: "0.04em",
                  }}
                >
                  Premium Rental
                </span>
              </div>
              <div className="overflow-hidden">
                <span
                  ref={overlayH2Ref}
                  className="block font-display font-extrabold uppercase text-accent leading-[0.92] will-change-transform"
                  style={{
                    fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                    letterSpacing: "0.04em",
                  }}
                >
                  Fleet
                </span>
              </div>
            </div>

            {/* Subtitle */}
            <p
              ref={overlaySubRef}
              className="font-body text-sm md:text-base lg:text-lg text-secondary-foreground tracking-[0.2em] uppercase text-center"
              style={{ opacity: 0 }}
            >
              Vehicles, Machines &amp; Equipment — Drangedal, Telemark
            </p>
          </div>

          {/* Scroll indicator */}
          <div
            ref={scrollHintRef}
            className="absolute z-10 bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground"
            style={{ opacity: 0 }}
          >
            <span className="font-body text-[10px] uppercase tracking-[0.3em]">
              Scroll
            </span>
            <div
              ref={scrollLineRef}
              className="w-px h-8 bg-gradient-to-b from-muted-foreground to-transparent origin-top"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default HeroCinematic;
