import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/hooks/use-lock-scroll';

gsap.registerPlugin(ScrollTrigger);

const HeroSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo(headlineRef.current, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2 }, 0.3);
    tl.fromTo(subRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.6);
    tl.fromTo(ctaRef.current, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.8);
    tl.fromTo(mediaRef.current, { scale: 1.05, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.4 }, 0.2);
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-svh flex items-end lg:items-center overflow-hidden industrial-texture"
    >
      {/* Background media placeholder */}
      <div
        ref={mediaRef}
        className="absolute inset-0 placeholder-media"
        style={{ opacity: 0 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
      </div>

      <div className="relative z-10 max-w-site mx-auto section-padding w-full pb-20 lg:pb-0">
        <div className="lg:max-w-[44%]">
          {/* Label */}
          <div className="mb-6 flex items-center gap-3">
            <span className="block w-8 h-px bg-primary" />
            <span className="font-display text-xs uppercase tracking-[0.25em] text-primary">
              Construction Rental
            </span>
          </div>

          <h1
            ref={headlineRef}
            className="font-display font-700 uppercase leading-[0.92] text-foreground mb-6"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 6.5rem)', opacity: 0 }}
          >
            Vehicles, Machines
            <span className="block text-secondary-foreground">&amp; Equipment</span>
            <span className="block text-primary">Ready for the Job</span>
          </h1>

          <p
            ref={subRef}
            className="font-body text-base lg:text-lg text-secondary-foreground max-w-lg leading-relaxed mb-8"
            style={{ opacity: 0 }}
          >
            AK Anleggstjenester AS provides rental of vehicles, light motor vehicles, 
            machines, and equipment for construction-related work from Drangedal, Telemark.
          </p>

          <div ref={ctaRef} className="flex flex-wrap gap-3" style={{ opacity: 0 }}>
            <button
              onClick={() => scrollToTarget('contact')}
              className="font-display text-sm uppercase tracking-widest px-8 py-3.5 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors duration-300"
            >
              Contact Us
            </button>
            <button
              onClick={() => scrollToTarget('services')}
              className="font-display text-sm uppercase tracking-widest px-8 py-3.5 border border-subtle text-secondary-foreground hover:text-foreground hover:border-foreground/20 transition-all duration-300"
            >
              View Services
            </button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground">
        <span className="font-body text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-muted-foreground to-transparent" />
      </div>
    </section>
  );
};

export default HeroSection;
