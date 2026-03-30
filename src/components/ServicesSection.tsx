import {
  useEffect,
  useRef,
  useCallback,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { scrollToTarget } from "@/hooks/use-lock-scroll";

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

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Cursor-tracking spotlight (warm orange glow)
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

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
    const radius = state.v * 800;
    overlay.style.opacity = String(state.v);
    overlay.style.background = `radial-gradient(circle ${radius}px at ${state.x}px ${state.y}px, hsl(30 85% 68% / 0.25) 0%, hsl(28 80% 60% / 0.12) 35%, hsl(28 70% 55% / 0.04) 60%, transparent 85%)`;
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

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * ServicesSection
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

const ServicesSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const spotlight = useSpotlightHover();
  const [openItem, setOpenItem] = useState("");

  // Scroll-triggered stagger reveal
  useEffect(() => {
    if (!sectionRef.current) return;
    const elements = sectionRef.current.querySelectorAll(".reveal-item");
    const tweens: gsap.core.Tween[] = [];
    elements.forEach((el, i) => {
      tweens.push(
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            delay: i * 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          },
        ),
      );
    });
    return () => tweens.forEach((t) => t.kill());
  }, []);

  // Animate open accordion item's trigger row (left accent bar + slight lift)
  useEffect(() => {
    triggerRefs.current.forEach((btn, id) => {
      const accent = btn.querySelector("[data-accent-bar]") as HTMLElement;
      const indexEl = btn.querySelector("[data-index]") as HTMLElement;
      const isOpen = id === openItem;

      if (accent) {
        gsap.to(accent, {
          scaleY: isOpen ? 1 : 0,
          duration: 0.4,
          ease: "power3.out",
        });
      }
      if (indexEl) {
        gsap.to(indexEl, {
          color: isOpen ? "#c4682a" : "#6b7280",
          duration: 0.3,
        });
      }
    });
  }, [openItem]);

  // Animate image reveal on accordion open
  const animateImageIn = useCallback((id: string) => {
    const el = imageRefs.current.get(id);
    if (!el) return;
    gsap.fromTo(
      el,
      { opacity: 0, scale: 1.04, y: 16 },
      { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "power3.out" },
    );
  }, []);

  const setImageRef = useCallback(
    (id: string, node: HTMLDivElement | null) => {
      if (node) imageRefs.current.set(id, node);
      else imageRefs.current.delete(id);
    },
    [],
  );

  const setTriggerRef = useCallback(
    (id: string, node: HTMLButtonElement | null) => {
      if (node) triggerRefs.current.set(id, node);
      else triggerRefs.current.delete(id);
    },
    [],
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      className="section-spacing"
    >
      <div className="max-w-site mx-auto section-padding">
        {/* Section intro */}
        <div className="reveal-item mb-16 lg:mb-24">
          <div className="flex items-center gap-3 mb-6">
            <span className="block w-8 h-px bg-accent" />
            <span className="font-display text-xs uppercase tracking-[0.25em] text-accent">
              Our Services
            </span>
          </div>
          <h2
            className="font-display font-bold uppercase leading-[0.95] text-foreground mb-6"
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
          defaultValue=""
          className="reveal-item"
          onValueChange={(value) => {
            setOpenItem(value || "");
            if (value) {
              requestAnimationFrame(() => animateImageIn(value));
            }
          }}
        >
          {SERVICES.map((service) => (
            <AccordionPrimitive.Item
              key={service.id}
              value={service.id}
              className="group"
            >
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger
                  ref={(node) => setTriggerRef(service.id, node)}
                  onMouseMove={spotlight.onMouseMove}
                  onMouseEnter={spotlight.onMouseEnter}
                  onMouseLeave={spotlight.onMouseLeave}
                  className="relative flex w-full items-center gap-4 lg:gap-8 py-6 lg:py-8 px-4 lg:px-8 text-left cursor-pointer overflow-hidden border-b border-border/50 transition-colors duration-300"
                >
                  {/* Left accent bar — visible when open */}
                  <div
                    data-accent-bar
                    className="absolute left-0 top-2 bottom-2 w-[3px] bg-accent origin-top rounded-full"
                    style={{ transform: "scaleY(0)" }}
                  />

                  {/* Spotlight overlay */}
                  <div
                    data-spotlight
                    className="pointer-events-none absolute inset-0 rounded-sm"
                    style={{ opacity: 0 }}
                  />

                  {/* Index number */}
                  <span
                    data-index
                    className="relative z-10 font-display text-sm tabular-nums text-muted-foreground shrink-0 w-8 lg:w-10 transition-colors duration-300 group-hover:text-foreground"
                  >
                    {service.index}
                  </span>

                  {/* Title + subtitle */}
                  <div className="relative z-10 flex-1 min-w-0">
                    <span
                      className="block font-display font-bold uppercase tracking-wide text-foreground/70 transition-colors duration-300 group-hover:text-foreground group-data-[state=open]:text-foreground"
                      style={{ fontSize: "clamp(1.1rem, 2.2vw, 1.65rem)" }}
                    >
                      {service.title}
                    </span>
                    <span className="block font-body text-xs text-muted-foreground mt-1 transition-colors duration-300 group-hover:text-foreground/50">
                      {service.subtitle}
                    </span>
                  </div>

                  {/* Arrow — rotates on open */}
                  <div className="relative z-10 shrink-0 w-9 h-9 lg:w-11 lg:h-11 rounded-full border border-border/50 flex items-center justify-center transition-all duration-400 group-hover:border-accent/40 group-hover:bg-accent/5 group-data-[state=open]:border-accent group-data-[state=open]:bg-accent/10 group-data-[state=open]:shadow-[0_0_12px_hsl(24_63%_47%/0.15)]">
                    <svg
                      className="w-4 h-4 text-muted-foreground transition-all duration-400 group-hover:text-foreground group-data-[state=open]:text-accent group-data-[state=open]:rotate-180"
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

              {/* Expanded content — image card with overlay */}
              <AccordionPrimitive.Content className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
                <div className="pt-2 pb-6 lg:pb-8 pl-12 lg:pl-[4.5rem]">
                  <div
                    ref={(node) => setImageRef(service.id, node)}
                    className="relative rounded-sm overflow-hidden shadow-lg"
                    style={{ aspectRatio: "21/9" }}
                  >
                    <img
                      src={service.image}
                      alt={`${service.title} — ${service.subtitle}`}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{
                        filter: "brightness(0.92) contrast(1.08) saturate(0.85)",
                      }}
                    />

                    {/* Vignette */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, transparent 30%, hsl(210 12% 7% / 0.35) 100%)",
                      }}
                    />

                    {/* Bottom gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[hsl(210_12%_7%/0.85)] via-[hsl(210_12%_7%/0.3)] to-transparent" />

                    {/* Text overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-5 lg:p-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                      <div className="max-w-lg">
                        <span className="font-display text-xs uppercase tracking-[0.2em] text-accent mb-2 block">
                          {service.subtitle}
                        </span>
                        <p className="font-body text-sm lg:text-base text-white/85 leading-relaxed">
                          {service.description}
                        </p>
                      </div>

                      <button
                        onClick={() => scrollToTarget("contact")}
                        className="shrink-0 inline-flex items-center gap-2 font-display text-sm uppercase tracking-widest px-5 py-2.5 bg-accent text-white hover:bg-accent/90 transition-colors duration-300 cursor-pointer rounded-sm"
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
                    <div className="absolute top-4 right-4 font-display text-xs uppercase tracking-[0.2em] text-white/60 bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-sm">
                      {service.index} / {String(SERVICES.length).padStart(2, "0")}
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
