import { useEffect, useCallback } from 'react';
import { useLockScroll } from '@/hooks/use-lock-scroll';

interface LightboxProps {
  isOpen: boolean;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const Lightbox = ({ isOpen, index, total, onClose, onPrev, onNext }: LightboxProps) => {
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      data-lenis-prevent
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-background/95 backdrop-blur-md" onClick={onClose} />

      {/* Content */}
      <div className="relative z-10 w-full max-w-5xl mx-4">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 w-11 h-11 flex items-center justify-center text-secondary-foreground hover:text-foreground transition-colors"
          aria-label="Close lightbox"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {/* Image placeholder */}
        <div className="aspect-[16/10] placeholder-media rounded-sm overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground font-display text-sm uppercase tracking-widest">
            Image {index + 1}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mt-4">
          <button
            onClick={onPrev}
            className="w-11 h-11 flex items-center justify-center border border-subtle text-secondary-foreground hover:text-foreground hover:border-foreground/20 transition-all"
            aria-label="Previous image"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16">
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <span className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            onClick={onNext}
            className="w-11 h-11 flex items-center justify-center border border-subtle text-secondary-foreground hover:text-foreground hover:border-foreground/20 transition-all"
            aria-label="Next image"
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
