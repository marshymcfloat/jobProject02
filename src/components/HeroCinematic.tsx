import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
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
 * Phase 2 — Permanent hero landing section (visible on scroll-back)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const HeroCinematic = () => {
  const { t } = useTranslation();
  const overlayRef = useRef<HTMLDivElement>(null);
  const overlayBgRef = useRef<HTMLDivElement>(null);
  const streakRef = useRef<HTMLDivElement>(null);
  const overlayLogoImgRef = useRef<HTMLImageElement>(null);
  const shimmerRef = useRef<HTMLDivElement>(null);
  const overlayH1Ref = useRef<HTMLSpanElement>(null);
  const overlayH2Ref = useRef<HTMLSpanElement>(null);
  const overlaySubRef = useRef<HTMLParagraphElement>(null);
  const overlayAccentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const overlayBg = overlayBgRef.current;
    const streak = streakRef.current;
    const logoImg = overlayLogoImgRef.current;
    const shimmer = shimmerRef.current;
    const h1 = overlayH1Ref.current;
    const h2 = overlayH2Ref.current;
    const sub = overlaySubRef.current;
    const accent = overlayAccentRef.current;

    if (
      !overlay ||
      !overlayBg ||
      !streak ||
      !logoImg ||
      !shimmer ||
      !h1 ||
      !h2 ||
      !sub ||
      !accent
    )
      return;

    const prefersRM = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersRM) {
      overlay.style.display = "none";
      return;
    }

    // Hide header during intro
    const header = document.querySelector('header');
    if (header) gsap.set(header, { opacity: 0 });

    // Lock scroll
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const lockCheck = setInterval(() => {
      const l = getLenisInstance();
      if (l) {
        l.stop();
        clearInterval(lockCheck);
      }
    }, 30);

    // Initial states
    gsap.set([h1, h2], { yPercent: 110 });
    gsap.set(accent, { scaleX: 0 });

    // === MASTER TIMELINE ===
    const tl = gsap.timeline();

    // --- Entrance (0 → 3s) ---

    tl.fromTo(
      streak,
      { xPercent: -120, opacity: 0 },
      { xPercent: 120, opacity: 0.9, duration: 0.9, ease: "power2.inOut" },
      0.3,
    );
    tl.to(streak, { opacity: 0, duration: 0.3, ease: "power1.in" }, 0.95);

    tl.fromTo(
      logoImg,
      { opacity: 0, scale: 0.92 },
      { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" },
      0.55,
    );

    tl.fromTo(
      shimmer,
      { xPercent: -120 },
      { xPercent: 200, duration: 1.8, ease: "power1.inOut" },
      1.4,
    );

    tl.fromTo(
      accent,
      { scaleX: 0 },
      { scaleX: 1, duration: 0.8, ease: "power3.out" },
      1.3,
    );

    tl.fromTo(
      h1,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.7, ease: "power3.out" },
      1.5,
    );

    tl.fromTo(
      h2,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.7, ease: "power3.out" },
      1.7,
    );

    tl.fromTo(
      sub,
      { opacity: 0, y: 10 },
      { opacity: 0.6, y: 0, duration: 0.8, ease: "power2.out" },
      2.0,
    );

    // --- Hold (3 → 4s) ---

    // --- Dissolve content (4 → 5s, BG stays dark) ---

    tl.to(sub, { opacity: 0, y: -15, duration: 0.4, ease: "power2.in" }, 4.05);
    tl.to(
      accent,
      { scaleX: 0, opacity: 0, duration: 0.4, ease: "power2.in" },
      4.1,
    );
    tl.to(h2, { y: -40, opacity: 0, duration: 0.5, ease: "power2.in" }, 4.15);
    tl.to(h1, { y: -50, opacity: 0, duration: 0.6, ease: "power2.in" }, 4.2);
    tl.to(
      logoImg,
      { scale: 0.8, opacity: 0, duration: 0.7, ease: "power2.inOut" },
      4.2,
    );

    // --- Jump to HeroSection while dark (5s) ---

    tl.call(
      () => {
        const currentLenis = getLenisInstance();
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";

        // Jump to the very start of HeroSection (iris is closed = dark, seamless)
        const heroEl = document.getElementById("hero");
        const heroSectionStart = heroEl
          ? heroEl.offsetTop + heroEl.offsetHeight
          : 0;

        window.scrollTo(0, heroSectionStart);
        currentLenis?.scrollTo(heroSectionStart, { immediate: true });

        ScrollTrigger.refresh();
        currentLenis?.start();

        // Instantly hide overlay — both backgrounds are dark, seamless
        overlay.style.display = "none";

        // Fade in the header smoothly
        const header = document.querySelector('header');
        if (header) {
          gsap.fromTo(header,
            { opacity: 0, y: -20 },
            { opacity: 1, y: 0, duration: 1.0, ease: 'power2.out', delay: 0.5 }
          );
        }

        // Now smoothly scroll through the iris opening + title card reveal.
        // HeroSection pin range = 500% (desktop) or 400% (mobile) of viewport.
        // Iris fully opens at ~15% progress. Target = start + (range * 0.15).
        const isDesktop = window.innerWidth >= 1024;
        const pinRange = window.innerHeight * (isDesktop ? 5 : 4);
        const irisEnd = heroSectionStart + pinRange * 0.15;

        // Small delay to let ScrollTrigger settle, then smooth scroll
        requestAnimationFrame(() => {
          currentLenis?.scrollTo(irisEnd, { duration: 2.0 });
        });
      },
      [],
      5.0,
    );

    return () => {
      clearInterval(lockCheck);
      tl.kill();
      const currentLenis = getLenisInstance();
      currentLenis?.start();
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <>
      {/* Phase 2 — Permanent hero section */}
      <section
        id="hero"
        className="h-svh relative overflow-hidden bg-background"
      >
        <img
          src={heroBg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: "center 40%" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, hsl(210 12% 7% / 0.55) 0%, hsl(210 12% 7% / 0.7) 50%, hsl(210 12% 7% / 0.85) 100%)",
          }}
        />
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-4">
          <img
            src={logo}
            alt="AK Anleggstjenester"
            className="h-16 md:h-24 lg:h-32 w-auto mb-6 lg:mb-8"
          />
          <div className="w-12 lg:w-16 h-px bg-accent mb-6 lg:mb-8 origin-center" />
          <div className="text-center mb-5 lg:mb-6">
            <div className="overflow-hidden">
              <span
                className="block font-display font-extrabold uppercase text-foreground leading-[1.25]"
                style={{
                  fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                  letterSpacing: "0.04em",
                }}
              >
                {t("intro.premiumRental")}
              </span>
            </div>
            <div className="overflow-hidden">
              <span
                className="block font-display font-extrabold uppercase text-accent leading-[1.25]"
                style={{
                  fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                  letterSpacing: "0.04em",
                }}
              >
                {t("intro.fleet")}
              </span>
            </div>
          </div>
          <p className="font-body text-sm md:text-base lg:text-lg text-white/90 tracking-wide text-center mb-10 lg:mb-12">
            {t("intro.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:justify-center gap-3 sm:gap-4 w-full px-4 sm:px-0 sm:w-auto">
            <button
              onClick={() => scrollToTarget("services")}
              className="font-display text-sm font-bold tracking-wide w-full sm:w-auto px-8 py-3.5 bg-accent text-accent-foreground hover:bg-accent/90 transition-colors duration-300 cursor-pointer"
            >
              {t("hero.exploreFleet")}
            </button>
            <button
              onClick={() => scrollToTarget("contact")}
              className="font-display text-sm font-bold tracking-wide w-full sm:w-auto px-8 py-3.5 bg-white/20 backdrop-blur-sm text-white border border-white/30 rounded-lg hover:bg-white/30 transition-all duration-300 cursor-pointer"
            >
              {t("hero.contactUs")}
            </button>
          </div>
        </div>
      </section>

      {/* Phase 1 — Cinematic intro overlay (always in DOM, hidden via GSAP) */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-50"
        style={{ pointerEvents: "auto" }}
      >
        <div ref={overlayBgRef} className="absolute inset-0 bg-background" />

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

        <div className="relative z-10 h-full flex flex-col items-center justify-center px-4">
          <div className="relative overflow-hidden mb-6 lg:mb-8 will-change-transform">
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

          <div
            ref={overlayAccentRef}
            className="w-12 lg:w-16 h-px bg-accent mb-6 lg:mb-8 origin-center"
          />

          <div className="text-center mb-5 lg:mb-6">
            <div className="overflow-hidden">
              <span
                ref={overlayH1Ref}
                className="block font-display font-extrabold uppercase text-foreground leading-[1.25] will-change-transform"
                style={{
                  fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                  letterSpacing: "0.04em",
                }}
              >
                {t("intro.premiumRental")}
              </span>
            </div>
            <div className="overflow-hidden">
              <span
                ref={overlayH2Ref}
                className="block font-display font-extrabold uppercase text-accent leading-[1.25] will-change-transform"
                style={{
                  fontSize: "clamp(2.8rem, 8vw, 7.5rem)",
                  letterSpacing: "0.04em",
                }}
              >
                {t("intro.fleet")}
              </span>
            </div>
          </div>

          <p
            ref={overlaySubRef}
            className="font-body text-sm md:text-base lg:text-lg text-white/90 tracking-wide text-center"
            style={{ opacity: 0 }}
          >
            {t("intro.subtitle")}
          </p>
        </div>

      </div>
    </>
  );
};

export default HeroCinematic;
