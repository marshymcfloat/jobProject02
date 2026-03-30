import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import logo from '@/assets/logo.png';
import { useLockScroll, scrollToTarget } from '@/hooks/use-lock-scroll';
import LanguageToggle from './LanguageToggle';

const NAV_LINKS = [
  { key: 'nav.home', target: 'hero' },
  { key: 'nav.services', target: 'services', hasChildren: true },
  { key: 'nav.about', target: 'about' },
  { key: 'nav.gallery', target: 'gallery' },
  { key: 'nav.contact', target: 'contact' },
];

const SERVICES = [
  { key: 'nav.serviceVehicle', target: 'service-vehicle' },
  { key: 'nav.serviceLightVehicle', target: 'service-light-vehicle' },
  { key: 'nav.serviceMachine', target: 'service-machine' },
  { key: 'nav.serviceEquipment', target: 'service-equipment' },
];

interface MobileNavSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileNavSheet = ({ isOpen, onClose }: MobileNavSheetProps) => {
  const { t } = useTranslation();
  const [servicesExpanded, setServicesExpanded] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useLockScroll(isOpen);

  useEffect(() => {
    if (sheetRef.current && overlayRef.current) {
      if (isOpen) {
        gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });
        gsap.fromTo(sheetRef.current, { x: '100%' }, { x: '0%', duration: 0.5, ease: 'power3.out' });
      } else {
        gsap.to(overlayRef.current, { opacity: 0, duration: 0.3, ease: 'power2.in' });
        gsap.to(sheetRef.current, { x: '100%', duration: 0.4, ease: 'power3.in' });
      }
    }
  }, [isOpen]);

  const handleNavClick = (target: string) => {
    onClose();
    setTimeout(() => scrollToTarget(target), 500);
  };

  const handleServiceClick = (target: string) => {
    onClose();
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("open-service", { detail: target }));
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" data-lenis-prevent>
      {/* Overlay */}
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
        style={{ opacity: 0 }}
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        className="absolute top-0 right-0 bottom-0 w-[92%] max-w-md bg-card flex flex-col border-l border-subtle"
        style={{ transform: 'translateX(100%)' }}
      >
        {/* Fixed top area */}
        <div className="flex-shrink-0 border-b border-subtle">
          <div className="flex items-center justify-between p-5">
            <img src={logo} alt="AK Anleggstjenester" className="h-9 w-auto" loading="lazy" />
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center text-foreground"
              aria-label={t("a11y.closeNavigation")}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable nav content */}
        <div className="flex-1 overflow-y-auto py-8 px-5">
          <nav className="space-y-1">
            {NAV_LINKS.map((link) =>
              link.hasChildren ? (
                <div key={link.key}>
                  <button
                    onClick={() => setServicesExpanded(!servicesExpanded)}
                    className="w-full flex items-center justify-between py-4 font-display text-2xl font-bold tracking-normal text-foreground"
                  >
                    {t(link.key)}
                    <svg
                      className={`w-4 h-4 transition-transform duration-300 ${servicesExpanded ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 12 12"
                    >
                      <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {servicesExpanded && (
                    <div className="pl-4 pb-2 space-y-1 border-l border-subtle ml-2">
                      {SERVICES.map((service) => (
                        <button
                          key={service.target}
                          onClick={() => handleServiceClick(service.target)}
                          className="block w-full text-left py-3 font-body text-base text-secondary-foreground hover:text-foreground transition-colors"
                        >
                          {t(service.key)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <button
                  key={link.key}
                  onClick={() => handleNavClick(link.target)}
                  className="block w-full text-left py-4 font-display text-2xl font-bold tracking-normal text-foreground"
                >
                  {t(link.key)}
                </button>
              )
            )}
          </nav>
        </div>

        {/* Fixed bottom area */}
        <div className="flex-shrink-0 border-t border-subtle p-5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
            <a href="tel:+4791248032" className="hover:text-foreground transition-colors">+47 912 48 032</a>
            <span className="w-px h-3 bg-border" />
            <span>Org. nr. 923 077 634</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="font-body text-[11px] text-muted-foreground/60">
              Singusdalsveien 95, 3750 Drangedal
            </p>
            <LanguageToggle />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileNavSheet;
