import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { usePageSEO } from "@/hooks/use-page-seo";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenisInstance, scrollToTarget } from "@/hooks/use-lock-scroll";
import Header from "@/components/Header";
import MobileNavSheet from "@/components/MobileNavSheet";
import HeroCinematic from "@/components/HeroCinematic";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import AboutSection from "@/components/AboutSection";
import ReviewsSection from "@/components/ReviewsSection";
import GallerySection from "@/components/GallerySection";
import ContactSection from "@/components/ContactSection";
import MapSection from "@/components/MapSection";
import FooterSection from "@/components/FooterSection";
import MarqueeStrip from "@/components/MarqueeStrip";

gsap.registerPlugin(ScrollTrigger);

const Index = () => {
  usePageSEO("seo.homeTitle", "seo.homeDesc");
  const [navSheetOpen, setNavSheetOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;
    setLenisInstance(lenis);

    // Lenis ↔ GSAP ScrollTrigger integration
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Handle hash in URL — scroll to section after mount
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      // Delay to let ScrollTrigger pins and Lenis settle
      setTimeout(() => {
        scrollToTarget(hash);
        history.replaceState(null, "", window.location.pathname);
      }, 500);
    }

    return () => {
      lenis.destroy();
      setLenisInstance(null);
    };
  }, []);

  return (
    <div className="min-h-screen">
      <Header onOpenNavSheet={() => setNavSheetOpen(true)} />
      <MobileNavSheet
        isOpen={navSheetOpen}
        onClose={() => setNavSheetOpen(false)}
      />

      <main>
        <HeroCinematic />
        <HeroSection />

        {/* ── Light theme: Services → Contact ── */}
        <div className="section-light bg-background text-foreground">
          <MarqueeStrip />
          <ServicesSection />
          <ReviewsSection />
          <AboutSection />
          <GallerySection />
          <ContactSection />
          <MapSection />
        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default Index;
