import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useTranslation } from 'react-i18next';
import Lightbox from './Lightbox';

import wheelRim from '@/assets/gallery/wheel-rim.jpg';
import interiorLuxury from '@/assets/gallery/interior-luxury.jpg';
import excavator from '@/assets/gallery/excavator.jpg';
import vintageGrille from '@/assets/gallery/vintage-grille.jpg';
import moodyRoad from '@/assets/gallery/moody-road.jpg';
import evCharging from '@/assets/gallery/ev-charging.jpg';
import rimCloseup from '@/assets/gallery/rim-closeup.jpg';
import carInteriorNight from '@/assets/gallery/car-interior-night.jpg';
import mirrorRain from '@/assets/gallery/mirror-rain.jpg';
import steeringDrive from '@/assets/gallery/steering-drive.jpg';

gsap.registerPlugin(ScrollTrigger);

/*
 * Bento grid (desktop 4 cols, 6 rows, no gaps):
 *
 * ┌───────────────┬────────┬────────┐
 * │  1 road       │ 2 rim  │ 3 intN │
 * │  (2col 2row)  │ (1x1)  │ (1x1)  │
 * │               ├────────┴────────┤
 * │               │ 4 excavator     │
 * ├───────┬───────┤ (2col 2row)     │
 * │ 5 rim │ 6 grle│                 │
 * │ (1x1) │ (1x1) ├────────┬───────┤
 * ├───────┴───────┤ 7 mirr │ 8 EV  │
 * │ 9 steering    │ (1x1)  │ (1x1) │
 * │ (2col 1row)   ├────────┴───────┤
 * │               │ 10 interior    │
 * └───────────────┤ (2col 1row)    │
 *                 └────────────────┘
 *
 * Mobile: 2 cols, simpler spans
 */

/*
 * Each cell: [colStart, colSpan, rowStart, rowSpan] for the 4-col desktop grid.
 * Total: 4 cols x 5 rows = 20 cells, all filled.
 */
const DESKTOP_GRID: [number, number, number, number][] = [
  [1, 2, 1, 2], // 1: road (top-left, 2x2 hero)
  [3, 1, 1, 1], // 2: rim
  [4, 1, 1, 1], // 3: interior night
  [3, 2, 2, 2], // 4: excavator (right, 2x2)
  [1, 1, 3, 1], // 5: rim closeup
  [2, 1, 3, 1], // 6: grille
  [1, 1, 4, 1], // 7: mirror rain
  [2, 1, 4, 1], // 8: EV charging
  [3, 2, 4, 1], // 9: steering (right wide)
  [1, 4, 5, 1], // 10: interior luxury (FULL WIDTH bottom)
];

/* Mobile: simple 2-col, items 1 and 4 span 2 cols */
const MOBILE_SPANS: Record<number, string> = {
  0: 'col-span-2', // road — wide
  3: 'col-span-2', // excavator — wide
  8: 'col-span-2', // steering — wide
  9: 'col-span-2', // interior — wide
};

const GallerySection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { t } = useTranslation();

  const GALLERY_ITEMS = [
    { src: moodyRoad, alt: t('gallery.alt.moodyRoad'), label: t('gallery.theJourney') },
    { src: wheelRim, alt: t('gallery.alt.wheelRim'), label: t('gallery.precision') },
    { src: carInteriorNight, alt: t('gallery.alt.carInteriorNight'), label: t('gallery.ambiance') },
    { src: excavator, alt: t('gallery.alt.excavator'), label: t('gallery.machinery') },
    { src: rimCloseup, alt: t('gallery.alt.rimCloseup'), label: t('gallery.detail') },
    { src: vintageGrille, alt: t('gallery.alt.vintageGrille'), label: t('gallery.heritage') },
    { src: mirrorRain, alt: t('gallery.alt.mirrorRain'), label: t('gallery.atmosphere') },
    { src: evCharging, alt: t('gallery.alt.evCharging'), label: t('gallery.electric') },
    { src: steeringDrive, alt: t('gallery.alt.steeringDrive'), label: t('gallery.drive') },
    { src: interiorLuxury, alt: t('gallery.alt.interiorLuxury'), label: t('gallery.craftsmanship') },
  ];

  useEffect(() => {
    if (!sectionRef.current) return;
    const els = sectionRef.current.querySelectorAll('.gallery-cell');
    const tweens: gsap.core.Tween[] = [];
    els.forEach((el, i) => {
      gsap.set(el, { y: 40, opacity: 0 });
      tweens.push(
        gsap.to(el, {
          y: 0, opacity: 1,
          duration: 0.7,
          delay: i * 0.06,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        })
      );
    });
    return () => tweens.forEach((t) => t.kill());
  }, []);

  return (
    <>
      <section id="gallery" ref={sectionRef} className="section-spacing">
        <div className="max-w-site mx-auto section-padding">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <span className="block w-8 h-px bg-accent" />
            <span className="font-display text-sm font-semibold tracking-wide text-accent">
              {t('gallery.label')}
            </span>
          </div>
          <h2
            className="font-display font-bold uppercase leading-[0.95] text-foreground mb-12 lg:mb-16"
            style={{ fontSize: 'clamp(2rem, 3.5vw, 3.5rem)' }}
          >
            {t('gallery.heading')}
          </h2>

          {/* ── Desktop bento (md+) ── */}
          <div className="hidden md:grid grid-cols-4 auto-rows-[200px] lg:auto-rows-[220px] gap-3 lg:gap-4">
            {GALLERY_ITEMS.map((item, i) => {
              const [cs, cSpan, rs, rSpan] = DESKTOP_GRID[i];
              return (
                <button
                  key={i}
                  onClick={() => setLightboxIndex(i)}
                  className="gallery-cell group relative overflow-hidden rounded-sm cursor-pointer"
                  style={{
                    gridColumn: `${cs} / span ${cSpan}`,
                    gridRow: `${rs} / span ${rSpan}`,
                  }}
                >
                  <GalleryImage item={item} index={i} />
                </button>
              );
            })}
          </div>

          {/* ── Mobile bento (< md) ── */}
          <div className="grid md:hidden grid-cols-2 auto-rows-[160px] gap-2">
            {GALLERY_ITEMS.map((item, i) => (
              <button
                key={i}
                onClick={() => setLightboxIndex(i)}
                className={`gallery-cell group relative overflow-hidden rounded-sm cursor-pointer ${
                  MOBILE_SPANS[i] || ''
                }`}
              >
                <GalleryImage item={item} index={i} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <Lightbox
        isOpen={lightboxIndex !== null}
        images={GALLERY_ITEMS}
        index={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
        onPrev={() =>
          setLightboxIndex((prev) =>
            prev !== null ? (prev > 0 ? prev - 1 : GALLERY_ITEMS.length - 1) : 0
          )
        }
        onNext={() =>
          setLightboxIndex((prev) =>
            prev !== null ? (prev < GALLERY_ITEMS.length - 1 ? prev + 1 : 0) : 0
          )
        }
      />
    </>
  );
};

export default GallerySection;

/* ── Shared image cell render ── */
function GalleryImage({ item, index }: { item: { src: string; alt: string; label: string }; index: number }) {
  return (
    <>
      <img
        src={item.src}
        alt={item.alt}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        loading="lazy"
        style={{ filter: 'brightness(0.88) contrast(1.05) saturate(0.85)' }}
      />
      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-500" />
      {/* Bottom label */}
      <div className="absolute inset-x-0 bottom-0 p-3 lg:p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out">
        <div className="flex items-center justify-between">
          <span className="font-display text-sm font-medium tracking-wide text-white">
            {item.label}
          </span>
          <span className="font-display text-sm font-medium tabular-nums text-white/80">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>
      </div>
      {/* Center icon */}
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400">
        <div className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center backdrop-blur-sm bg-white/10">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 16 16">
            <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </>
  );
}
