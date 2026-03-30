import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lightbox from './Lightbox';

gsap.registerPlugin(ScrollTrigger);

const GALLERY_ITEMS = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  aspect: i % 3 === 0 ? 'aspect-[4/5]' : i % 3 === 1 ? 'aspect-[3/2]' : 'aspect-square',
}));

const GallerySection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const els = sectionRef.current.querySelectorAll('.gallery-item');
    const tweens: gsap.core.Tween[] = [];
    els.forEach((el, i) => {
      tweens.push(gsap.fromTo(el, { y: 60, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, delay: i * 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      }));
    });
    return () => tweens.forEach(t => t.kill());
  }, []);

  return (
    <>
      <section id="gallery" ref={sectionRef} className="section-spacing">
        <div className="max-w-site mx-auto section-padding">
          <div className="flex items-center gap-3 mb-6">
            <span className="block w-8 h-px bg-primary" />
            <span className="font-display text-xs uppercase tracking-[0.25em] text-primary">
              Gallery
            </span>
          </div>
          <h2
            className="font-display font-700 uppercase leading-[0.95] text-foreground mb-12 lg:mb-16"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}
          >
            Our Work
          </h2>

          {/* Gallery grid — editorial rhythm */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
            {GALLERY_ITEMS.map((item, i) => (
              <button
                key={item.id}
                onClick={() => setLightboxIndex(i)}
                className={`gallery-item relative overflow-hidden group cursor-pointer ${
                  i === 0 ? 'col-span-2 lg:col-span-2 aspect-[16/9]' : item.aspect
                }`}
              >
                <div className="absolute inset-0 placeholder-media" />
                <div className="absolute inset-0 bg-background/20 group-hover:bg-background/0 transition-colors duration-500" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                  <div className="w-10 h-10 border border-foreground/40 flex items-center justify-center backdrop-blur-sm">
                    <svg className="w-4 h-4 text-foreground" fill="none" viewBox="0 0 16 16">
                      <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <Lightbox
        isOpen={lightboxIndex !== null}
        index={lightboxIndex ?? 0}
        total={GALLERY_ITEMS.length}
        onClose={() => setLightboxIndex(null)}
        onPrev={() => setLightboxIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : GALLERY_ITEMS.length - 1))}
        onNext={() => setLightboxIndex((prev) => (prev !== null && prev < GALLERY_ITEMS.length - 1 ? prev + 1 : 0))}
      />
    </>
  );
};

export default GallerySection;
