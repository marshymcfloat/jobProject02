import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToTarget } from '@/hooks/use-lock-scroll';

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    id: 'service-vehicle',
    title: 'Vehicle Rental',
    subtitle: 'Transport for work',
    description: 'Flexible rental of vehicles for practical work-related transport needs. Access the right vehicle when you need it for projects, site logistics, or temporary operations.',
  },
  {
    id: 'service-light-vehicle',
    title: 'Light Motor Vehicles',
    subtitle: 'Cars & light vehicles',
    description: 'Rental of cars and other light motor vehicles for day-to-day work and temporary project needs. Practical, straightforward access without long-term commitments.',
  },
  {
    id: 'service-machine',
    title: 'Machine Rental',
    subtitle: 'Construction machines',
    description: 'Access to machines for construction-related work when extra capacity is needed. Reliable equipment to support contractors and construction teams.',
  },
  {
    id: 'service-equipment',
    title: 'Equipment Rental',
    subtitle: 'Supporting equipment',
    description: 'Rental of supporting equipment for site work and short-term project needs. From essential tools to specialized gear for the job at hand.',
  },
];

const ServicesSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;

    const elements = sectionRef.current.querySelectorAll('.reveal-item');
    elements.forEach((el) => {
      gsap.fromTo(
        el,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        }
      );
    });

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  useEffect(() => {
    if (mediaRef.current) {
      gsap.fromTo(
        mediaRef.current,
        { opacity: 0, scale: 1.02 },
        { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' }
      );
    }
  }, [activeIndex]);

  const activeService = SERVICES[activeIndex];

  return (
    <section id="services" ref={sectionRef} className="section-spacing industrial-texture">
      <div className="max-w-site mx-auto section-padding">
        {/* Section intro */}
        <div className="reveal-item mb-16 lg:mb-24">
          <div className="flex items-center gap-3 mb-6">
            <span className="block w-8 h-px bg-primary" />
            <span className="font-display text-xs uppercase tracking-[0.25em] text-primary">
              Our Services
            </span>
          </div>
          <h2
            className="font-display font-700 uppercase leading-[0.95] text-foreground mb-6"
            style={{ fontSize: 'clamp(2rem, 4vw, 4rem)' }}
          >
            What We Provide
          </h2>
          <p className="font-body text-base text-secondary-foreground max-w-xl leading-relaxed">
            Practical rental solutions for construction-related work. Vehicles, machines, 
            and equipment — available when you need them.
          </p>
        </div>

        {/* Fleet showcase module */}
        <div ref={showcaseRef} className="reveal-item lg:grid lg:grid-cols-12 gap-8 mb-20 lg:mb-28">
          {/* Selector side */}
          <div className="lg:col-span-4 xl:col-span-3 mb-8 lg:mb-0">
            <div className="space-y-1">
              {SERVICES.map((service, index) => (
                <button
                  key={service.id}
                  onClick={() => setActiveIndex(index)}
                  className={`w-full text-left py-4 px-5 border-l-2 transition-all duration-400 group ${
                    index === activeIndex
                      ? 'border-l-primary bg-secondary/40'
                      : 'border-l-transparent hover:border-l-border hover:bg-secondary/20'
                  }`}
                >
                  <span
                    className={`block font-display text-lg uppercase tracking-wide transition-colors duration-300 ${
                      index === activeIndex ? 'text-foreground' : 'text-secondary-foreground group-hover:text-foreground'
                    }`}
                  >
                    {service.title}
                  </span>
                  <span className="block font-body text-xs text-muted-foreground mt-0.5">
                    {service.subtitle}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-subtle">
              <button
                onClick={() => scrollToTarget('contact')}
                className="font-display text-sm uppercase tracking-widest text-primary hover:text-foreground transition-colors duration-300"
              >
                Ask About Availability →
              </button>
            </div>
          </div>

          {/* Featured media stage */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div ref={mediaRef} className="relative aspect-[3/2] lg:aspect-[16/10] placeholder-media rounded-sm overflow-hidden">
              {/* Placeholder content */}
              <div className="absolute inset-0 flex flex-col justify-end p-6 lg:p-10">
                <div className="relative z-10">
                  <span className="font-display text-xs uppercase tracking-[0.2em] text-primary mb-2 block">
                    {activeService.subtitle}
                  </span>
                  <h3
                    className="font-display font-700 uppercase text-foreground leading-tight mb-3"
                    style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
                  >
                    {activeService.title}
                  </h3>
                  <p className="font-body text-sm text-secondary-foreground max-w-md leading-relaxed">
                    {activeService.description}
                  </p>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
              </div>

              {/* Placeholder grid pattern */}
              <div className="absolute top-6 right-6 font-display text-xs uppercase tracking-[0.2em] text-muted-foreground z-10">
                {String(activeIndex + 1).padStart(2, '0')} / {String(SERVICES.length).padStart(2, '0')}
              </div>
            </div>
          </div>
        </div>

        {/* Service detail anchors */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {SERVICES.map((service, index) => (
            <div
              key={service.id}
              id={service.id}
              className="reveal-item group p-6 lg:p-8 border border-subtle hover:border-primary/30 bg-card/40 transition-all duration-400"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="w-8 h-8 border border-subtle flex items-center justify-center group-hover:border-primary/30 transition-colors">
                  <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6h8M6 2v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <h3 className="font-display text-xl lg:text-2xl uppercase tracking-wide text-foreground mb-3">
                {service.title}
              </h3>
              <p className="font-body text-sm text-secondary-foreground leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
