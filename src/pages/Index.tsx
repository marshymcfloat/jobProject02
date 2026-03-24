import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { setLenisInstance } from '@/hooks/use-lock-scroll';
import Header from '@/components/Header';
import MobileNavSheet from '@/components/MobileNavSheet';
import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import AboutSection from '@/components/AboutSection';
import ReviewsSection from '@/components/ReviewsSection';
import GallerySection from '@/components/GallerySection';
import ContactSection from '@/components/ContactSection';
import MapSection from '@/components/MapSection';
import FooterSection from '@/components/FooterSection';

const Index = () => {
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

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
      setLenisInstance(null);
    };
  }, []);

  return (
    <div className="min-h-screen">
      <Header onOpenNavSheet={() => setNavSheetOpen(true)} />
      <MobileNavSheet isOpen={navSheetOpen} onClose={() => setNavSheetOpen(false)} />

      <main>
        <HeroSection />
        <ServicesSection />
        <AboutSection />
        <ReviewsSection />
        <GallerySection />
        <ContactSection />
        <MapSection />
      </main>

      <FooterSection />
    </div>
  );
};

export default Index;
