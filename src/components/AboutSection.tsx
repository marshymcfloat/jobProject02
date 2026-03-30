import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const AboutSection = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const els = sectionRef.current.querySelectorAll('.reveal-item');
    const tweens: gsap.core.Tween[] = [];
    els.forEach((el) => {
      tweens.push(gsap.fromTo(el, { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      }));
    });
    return () => tweens.forEach(t => t.kill());
  }, []);

  return (
    <section id="about" ref={sectionRef} className="section-spacing relative">
      <div className="max-w-site mx-auto section-padding">
        <div className="lg:grid lg:grid-cols-12 gap-12 lg:gap-20">
          {/* Left column — media placeholder */}
          <div className="lg:col-span-5 mb-10 lg:mb-0 reveal-item">
            <div className="aspect-[4/5] placeholder-media rounded-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="block w-6 h-px bg-primary" />
                  <span className="font-display text-xs uppercase tracking-[0.2em]">Est. 2019</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column — content */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="reveal-item">
              <div className="flex items-center gap-3 mb-6">
                <span className="block w-8 h-px bg-primary" />
                <span className="font-display text-xs uppercase tracking-[0.25em] text-primary">
                  About Us
                </span>
              </div>

              <h2
                className="font-display font-700 uppercase leading-[0.95] text-foreground mb-8"
                style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}
              >
                Locally Based,<br />
                <span className="text-secondary-foreground">Practically Driven</span>
              </h2>
            </div>

            <div className="reveal-item space-y-6">
              <p className="font-body text-base lg:text-lg text-secondary-foreground leading-relaxed max-w-xl">
                AK Anleggstjenester AS is a locally based company in Drangedal, Telemark, 
                established in 2019. We provide rental of vehicles, machines, and equipment 
                for construction-related work.
              </p>
              <p className="font-body text-base text-secondary-foreground leading-relaxed max-w-xl">
                Our business serves customers who need practical, temporary access to transport, 
                machinery, or equipment for a project or ongoing work. We are a reliable, local 
                provider focused on straightforward solutions.
              </p>
            </div>

            {/* Key details */}
            <div className="reveal-item mt-10 pt-8 border-t border-subtle grid grid-cols-2 gap-6">
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Founded
                </span>
                <span className="font-display text-lg text-foreground">2019</span>
              </div>
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Location
                </span>
                <span className="font-display text-lg text-foreground">Drangedal, Telemark</span>
              </div>
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Industry
                </span>
                <span className="font-display text-lg text-foreground">Construction Rental</span>
              </div>
              <div>
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground block mb-2">
                  Service Area
                </span>
                <span className="font-display text-lg text-foreground">Drangedal & Nearby</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
