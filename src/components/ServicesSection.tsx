import {
  useEffect,
  useRef,
  useCallback,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { scrollToTarget } from "@/hooks/use-lock-scroll";

// Use a representative car image for each service category
import car1a from "@/assets/cars/car1-a.jpg";
import car2a from "@/assets/cars/car2-a.jpg";
import car3a from "@/assets/cars/car3-b.jpg";
import car4a from "@/assets/cars/car4-a.jpg";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    id: "service-vehicle",
    index: "01",
    title: "Vehicle Rental",
    subtitle: "Transport for work",
    description:
      "Flexible rental of vehicles for practical work-related transport needs. Access the right vehicle when you need it for projects, site logistics, or temporary operations.",
    image: car1a,
  },
  {
    id: "service-light-vehicle",
    index: "02",
    title: "Light Motor Vehicles",
    subtitle: "Cars & light vehicles",
    description:
      "Rental of cars and other light motor vehicles for day-to-day work and temporary project needs. Practical, straightforward access without long-term commitments.",
    image: car2a,
  },
  {
    id: "service-machine",
    index: "03",
    title: "Machine Rental",
    subtitle: "Construction machines",
    description:
      "Access to machines for construction-related work when extra capacity is needed. Reliable equipment to support contractors and construction teams.",
    image: car3a,
  },
  {
    id: "service-equipment",
    index: "04",
    title: "Equipment Rental",
    subtitle: "Supporting equipment",
    description:
      "Rental of supporting equipment for site work and short-term project needs. From essential tools to specialized gear for the job at hand.",
    image: car4a,
  },
];

/**
 * Cursor-tracking radial spotlight.
 * Directly writes the full `background` property each frame
 * to avoid browser issues with CSS variables inside gradient syntax.
 */
const useSpotlightHover = () => {
  const tweenMap = useRef<Map<HTMLElement, gsap.core.Tween>>(new Map());
  const stateMap = useRef<
    Map<HTMLElement, { v: number; x: number; y: number }>
  >(new Map());

  const getState = (el: HTMLElement) => {
    if (!stateMap.current.has(el))
      stateMap.current.set(el, { v: 0, x: 0, y: 0 });
    return stateMap.current.get(el)!;
  };

  const getOverlay = (btn: HTMLElement): HTMLDivElement | null =>
    btn.querySelector<HTMLDivElement>("[data-spotlight]");

  const paint = (
    overlay: HTMLDivElement,
    state: { v: number; x: number; y: number },
  ) => {
    const radius = state.v * 900; // px — large enough to cover the full row
    overlay.style.opacity = String(state.v);
    overlay.style.background = `radial-gradient(circle ${radius}px at ${state.x}px ${state.y}px, hsl(200 45% 52%) 0%, hsl(200 40% 46% / 0.75) 30%, hsl(200 30% 40% / 0.25) 65%, transparent 100%)`;
  };

  const onMouseMove = useCallback((e: ReactMouseEvent<HTMLButtonElement>) => {
    const overlay = getOverlay(e.currentTarget);
    if (!overlay) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const state = getState(e.currentTarget);
    state.x = e.clientX - rect.left;
    state.y = e.clientY - rect.top;
    if (state.v > 0) paint(overlay, state);
  }, []);

  const onMouseEnter = useCallback((e: ReactMouseEvent<HTMLButtonElement>) => {
    const overlay = getOverlay(e.currentTarget);
    if (!overlay) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const state = getState(e.currentTarget);
    state.x = e.clientX - rect.left;
    state.y = e.clientY - rect.top;

    tweenMap.current.get(e.currentTarget)?.kill();
    state.v = 0;
    const tween = gsap.to(state, {
      v: 1,
      duration: 0.5,
      ease: "power2.out",
      onUpdate: () => paint(overlay, state),
    });
    tweenMap.current.set(e.currentTarget, tween);
  }, []);

  const onMouseLeave = useCallback((e: ReactMouseEvent<HTMLButtonElement>) => {
    const overlay = getOverlay(e.currentTarget);
    if (!overlay) return;
    const state = getState(e.currentTarget);
    tweenMap.current.get(e.currentTarget)?.kill();
    const tween = gsap.to(state, {
      v: 0,
      duration: 0.4,
      ease: "power2.in",
      onUpdate: () => paint(overlay, state),
    });
    tweenMap.current.set(e.currentTarget, tween);
  }, []);

  return { onMouseMove, onMouseEnter, onMouseLeave };
};

const ServicesSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const spotlight = useSpotlightHover();

  // Scroll-triggered reveal for section intro
  useEffect(() => {
    if (!sectionRef.current) return;

    const elements = sectionRef.current.querySelectorAll(".reveal-item");
    const tweens: gsap.core.Tween[] = [];
    elements.forEach((el) => {
      tweens.push(gsap.fromTo(
        el,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
        },
      ));
    });

    return () => tweens.forEach((t) => t.kill());
  }, []);

  // Animate image in when accordion item opens
  const animateImageIn = useCallback((id: string) => {
    const el = imageRefs.current.get(id);
    if (!el) return;
    gsap.fromTo(
      el,
      { opacity: 0, scale: 1.06, y: 12 },
      { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: "power3.out" },
    );
  }, []);

  const setImageRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) {
      imageRefs.current.set(id, node);
    } else {
      imageRefs.current.delete(id);
    }
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="section-spacing industrial-texture"
    >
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
            style={{ fontSize: "clamp(2rem, 4vw, 4rem)" }}
          >
            What We Provide
          </h2>
          <p className="font-body text-base text-secondary-foreground max-w-xl leading-relaxed">
            Practical rental solutions for construction-related work. Vehicles,
            machines, and equipment — available when you need them.
          </p>
        </div>

        {/* Accordion */}
        <AccordionPrimitive.Root
          type="single"
          collapsible
          defaultValue="service-vehicle"
          className="reveal-item"
          onValueChange={(value) => {
            if (value) {
              requestAnimationFrame(() => animateImageIn(value));
            }
          }}
        >
          {SERVICES.map((service) => (
            <AccordionPrimitive.Item
              key={service.id}
              value={service.id}
              className="group border-t border-border/60 last:border-b"
            >
              {/* Trigger — radial spotlight from cursor position */}
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger
                  onMouseMove={spotlight.onMouseMove}
                  onMouseEnter={spotlight.onMouseEnter}
                  onMouseLeave={spotlight.onMouseLeave}
                  className="relative flex w-full items-center gap-4 lg:gap-8 py-5 lg:py-7 px-4 lg:px-6 text-left cursor-pointer overflow-hidden data-[state=open]:bg-primary/[0.08]"
                >
                  {/* Spotlight overlay — GSAP paints the radial-gradient directly */}
                  <div
                    data-spotlight
                    className="pointer-events-none absolute inset-0"
                    style={{ opacity: 0 }}
                  />
                  {/* Grain texture — visible noise on top of spotlight */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-[0.35] mix-blend-overlay"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E")`,
                      backgroundSize: "150px 150px",
                    }}
                  />

                  {/* Index number */}
                  <span className="relative z-10 font-display text-xs tabular-nums text-muted-foreground transition-colors duration-300 group-hover:text-white group-data-[state=open]:text-primary shrink-0 w-6 lg:w-8">
                    {service.index}
                  </span>

                  {/* Title + subtitle */}
                  <div className="relative z-10 flex-1 min-w-0">
                    <span
                      className="block font-display font-700 uppercase tracking-wide text-secondary-foreground transition-colors duration-300 group-hover:text-white group-data-[state=open]:text-foreground"
                      style={{ fontSize: "clamp(1.1rem, 2.2vw, 1.75rem)" }}
                    >
                      {service.title}
                    </span>
                    <span className="block font-body text-xs text-muted-foreground mt-0.5 transition-colors duration-300 group-hover:text-white/70">
                      {service.subtitle}
                    </span>
                  </div>

                  {/* Arrow indicator */}
                  <div className="relative z-10 shrink-0 w-8 h-8 lg:w-10 lg:h-10 border border-border/60 rounded-sm flex items-center justify-center transition-all duration-300 group-hover:border-white/30 group-hover:bg-white/10 group-data-[state=open]:border-primary/50 group-data-[state=open]:bg-primary/10">
                    <svg
                      className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-muted-foreground transition-all duration-300 group-hover:text-white group-data-[state=open]:text-primary group-data-[state=open]:rotate-180"
                      fill="none"
                      viewBox="0 0 16 16"
                    >
                      <path
                        d="M4 6l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>

              {/* Content — full-width image with text overlay */}
              <AccordionPrimitive.Content className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
                <div className="pb-4 lg:pb-6">
                  <div
                    ref={(node) => setImageRef(service.id, node)}
                    className="relative aspect-[21/9] lg:aspect-[21/8] rounded-sm overflow-hidden"
                  >
                    <img
                      src={service.image}
                      alt={`${service.title} — ${service.subtitle}`}
                      className="absolute inset-0 w-full h-full object-cover"
                    />

                    {/* Bottom gradient for text legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />

                    {/* Text overlay at bottom */}
                    <div className="absolute inset-x-0 bottom-0 p-5 lg:p-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                      <div className="max-w-lg">
                        <span className="font-display text-xs uppercase tracking-[0.2em] text-primary mb-2 block">
                          {service.subtitle}
                        </span>
                        <p className="font-body text-sm lg:text-base text-foreground/85 leading-relaxed">
                          {service.description}
                        </p>
                      </div>

                      <button
                        onClick={() => scrollToTarget("contact")}
                        className="shrink-0 inline-flex items-center gap-2 font-display text-sm uppercase tracking-widest text-primary hover:text-foreground transition-colors duration-300 cursor-pointer"
                      >
                        <span>Inquire</span>
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 16 16"
                        >
                          <path
                            d="M3 8h10M9 4l4 4-4 4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>

                    {/* Corner badge */}
                    <div className="absolute top-4 right-4 font-display text-xs uppercase tracking-[0.2em] text-foreground/60 bg-background/50 backdrop-blur-sm px-3 py-1.5 rounded-sm">
                      {service.index} /{" "}
                      {String(SERVICES.length).padStart(2, "0")}
                    </div>
                  </div>
                </div>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
};

export default ServicesSection;
