import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ReviewsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    gsap.fromTo(sectionRef.current, { y: 40, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', once: true },
    });
    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  return (
    <section ref={sectionRef} className="py-12 lg:py-16 bg-card border-y border-subtle">
      <div className="max-w-site mx-auto section-padding">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-12">
          {/* Left — review content placeholder */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              {/* Google icon placeholder */}
              <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center">
                <span className="font-display text-xs font-bold text-primary">G</span>
              </div>
              <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Google Reviews
              </span>
            </div>
            <p className="font-body text-base lg:text-lg text-secondary-foreground italic leading-relaxed max-w-lg">
              "Real customer reviews available on Google."
            </p>
            <p className="font-body text-xs text-muted-foreground mt-3">
              Read what our customers say about working with us.
            </p>
          </div>

          {/* Right — CTA */}
          <div className="flex-shrink-0">
            <a
              href="https://www.google.com/search?q=AK+Anleggstjenester+AS+Drangedal"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-display text-sm uppercase tracking-widest px-6 py-3 border border-subtle text-secondary-foreground hover:text-foreground hover:border-foreground/20 transition-all duration-300"
            >
              See Reviews on Google
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14">
                <path d="M5 2h7v7M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
