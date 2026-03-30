import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import logo from "@/assets/logo.png";

/**
 * Cinematic hero overlay — "The Awakening"
 *
 * Sequence:
 * 1. Darkness (300ms tension)
 * 2. Light streak sweeps left → right
 * 3. Logo revealed behind the streak
 * 4. Metallic shimmer crawls across logo
 * 5. Headline lines reveal with masked slide-up stagger
 * 6. Subtitle fades in
 * 7. Accent line grows from center
 * 8. Scroll hint pulses
 *
 * All scroll-driven dissolve is handled by HeroSection's timeline.
 */
const LogoIntro = () => {
  const streakRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const shimmerRef = useRef<HTMLDivElement>(null);
  const headline1Ref = useRef<HTMLSpanElement>(null);
  const headline2Ref = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const accentLineRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const scrollLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const streak = streakRef.current;
    const logoEl = logoRef.current;
    const shimmer = shimmerRef.current;
    const h1 = headline1Ref.current;
    const h2 = headline2Ref.current;
    const sub = subtitleRef.current;
    const accentLine = accentLineRef.current;
    const hint = scrollHintRef.current;
    const sLine = scrollLineRef.current;
    if (
      !streak ||
      !logoEl ||
      !shimmer ||
      !h1 ||
      !h2 ||
      !sub ||
      !accentLine ||
      !hint ||
      !sLine
    )
      return;

    const prefersRM = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersRM) {
      gsap.set(logoEl, { opacity: 1 });
      gsap.set([h1, h2], { yPercent: 0 });
      gsap.set(sub, { opacity: 1 });
      gsap.set(accentLine, { scaleX: 1 });
      gsap.set(hint, { opacity: 0.7 });
      return;
    }

    // Set initial states via GSAP (not inline styles) to avoid transform conflicts
    gsap.set([h1, h2], { yPercent: 110 });
    gsap.set(accentLine, { scaleX: 0 });
    gsap.set(sLine, { scaleY: 0 });

    const tl = gsap.timeline();

    // ── 0.3s – 1.0s : Light streak sweeps across ──
    tl.fromTo(
      streak,
      { xPercent: -120, opacity: 0 },
      { xPercent: 120, opacity: 0.9, duration: 0.9, ease: "power2.inOut" },
      0.3,
    );
    tl.to(streak, { opacity: 0, duration: 0.3, ease: "power1.in" }, 0.95);

    // ── 0.55s : Logo fades in ──
    tl.fromTo(
      logoEl,
      { opacity: 0, scale: 0.92 },
      { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
      0.55,
    );

    // ── 1.4s : Metallic shimmer crawls across logo ──
    tl.fromTo(
      shimmer,
      { xPercent: -120 },
      { xPercent: 200, duration: 1.8, ease: "power1.inOut" },
      1.4,
    );

    // ── 1.3s : Accent line grows from center ──
    tl.fromTo(
      accentLine,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.8, ease: "power3.out" },
      1.3,
    );

    // ── 1.5s : Headline line 1 slides up into view ──
    tl.fromTo(
      h1,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.7, ease: "power3.out" },
      1.5,
    );

    // ── 1.7s : Headline line 2 slides up ──
    tl.fromTo(
      h2,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.7, ease: "power3.out" },
      1.7,
    );

    // ── 2.0s : Subtitle fades in ──
    tl.fromTo(
      sub,
      { opacity: 0, y: 10 },
      { opacity: 0.6, y: 0, duration: 0.8, ease: "power2.out" },
      2.0,
    );

    // ── 2.3s : Scroll hint ──
    tl.fromTo(
      hint,
      { opacity: 0 },
      { opacity: 0.7, duration: 0.6, ease: "power2.out" },
      2.3,
    );
    tl.fromTo(
      sLine,
      { scaleY: 0 },
      { scaleY: 1, duration: 0.5, ease: "power2.out" },
      2.5,
    );

    // ── Continuous pulse ──
    tl.to(
      hint,
      {
        opacity: 0.3,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      3.0,
    );

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div data-logo-overlay className="fixed inset-0 z-50 pointer-events-none">
      {/* Solid dark background */}
      <div data-logo-overlay-bg className="absolute inset-0 bg-background" />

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

      {/* ── Central content ── */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-4">
        {/* Logo + shimmer — wrapper gets scroll animation, img gets entrance animation */}
        <div
          data-logo-overlay-logo
          className="relative overflow-hidden mb-6 lg:mb-8 will-change-transform"
        >
          <img
            ref={logoRef}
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
          ref={accentLineRef}
          data-logo-overlay-accent
          className="w-12 lg:w-16 h-px bg-accent mb-6 lg:mb-8 origin-center"
        />

        {/* Headline — two lines, each masked for slide-up reveal */}
        <div data-logo-overlay-headline className="text-center mb-5 lg:mb-6">
          <div className="overflow-hidden">
            <span
              ref={headline1Ref}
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
              ref={headline2Ref}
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
          ref={subtitleRef}
          data-logo-overlay-subtitle
          className="font-body text-sm md:text-base lg:text-lg text-secondary-foreground tracking-[0.2em] uppercase text-center"
          style={{ opacity: 0 }}
        >
          Vehicles, Machines &amp; Equipment — Drangedal, Telemark
        </p>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollHintRef}
        data-logo-overlay-hint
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
  );
};

export default LogoIntro;
