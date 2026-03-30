import { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLockScroll } from '@/hooks/use-lock-scroll';

interface LightboxImage {
  src: string;
  alt: string;
  label: string;
}

interface LightboxProps {
  isOpen: boolean;
  images: LightboxImage[];
  index: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const Lightbox = ({ isOpen, images, index, onClose, onPrev, onNext }: LightboxProps) => {
  const { t } = useTranslation();
  useLockScroll(isOpen);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowLeft') onPrev();
    if (e.key === 'ArrowRight') onNext();
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !images[index]) return null;

  const current = images[index];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      data-lenis-prevent
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl mx-4">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 w-11 h-11 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          aria-label={t("a11y.closeLightbox")}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Image */}
        <div className="aspect-[16/10] rounded-sm overflow-hidden bg-black">
          <img
            src={current.src}
            alt={current.alt}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={onPrev}
            className="w-11 h-11 flex items-center justify-center border border-white/20 text-white/80 hover:text-white hover:border-white/40 transition-all cursor-pointer"
            aria-label={t("a11y.previousImage")}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="text-center">
            <span className="font-display text-sm font-medium tracking-normal text-white/80 block">
              {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <span className="font-display text-sm font-medium tracking-normal text-white/80">
              {current.label}
            </span>
          </div>

          <button
            onClick={onNext}
            className="w-11 h-11 flex items-center justify-center border border-white/20 text-white/80 hover:text-white hover:border-white/40 transition-all cursor-pointer"
            aria-label={t("a11y.nextImage")}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
              <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Lightbox;
