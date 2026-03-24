import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MapSection = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    gsap.fromTo(sectionRef.current.querySelector('.map-container'), { y: 40, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', once: true },
    });
    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  return (
    <section id="map" ref={sectionRef} className="pb-0">
      <div className="max-w-scene mx-auto section-padding">
        <div className="map-container border border-subtle overflow-hidden" style={{ height: 'clamp(320px, 40vw, 500px)' }}>
          <iframe
            title="AK Anleggstjenester AS Location"
            src="https://www.openstreetmap.org/export/embed.html?bbox=9.04%2C59.07%2C9.12%2C59.12&layer=mapnik&marker=59.095%2C9.08"
            className="w-full h-full border-0 grayscale contrast-125 brightness-75"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};

export default MapSection;
