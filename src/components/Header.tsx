import { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import logo from '@/assets/logo.png';
import { scrollToTarget } from '@/hooks/use-lock-scroll';

const NAV_LINKS = [
  { label: 'Home', target: 'hero' },
  { label: 'Services', target: 'services', hasDropdown: true },
  { label: 'About', target: 'about' },
  { label: 'Gallery', target: 'gallery' },
  { label: 'Contact', target: 'contact' },
];

const SERVICES = [
  { label: 'Vehicle Rental', target: 'service-vehicle' },
  { label: 'Light Motor Vehicles', target: 'service-light-vehicle' },
  { label: 'Machine Rental', target: 'service-machine' },
  { label: 'Equipment Rental', target: 'service-equipment' },
];

interface HeaderProps {
  onOpenNavSheet: () => void;
}

const Header = ({ onOpenNavSheet }: HeaderProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownContentRef = useRef<HTMLDivElement>(null);
  const dropdownTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (dropdownContentRef.current) {
      if (dropdownOpen) {
        gsap.fromTo(
          dropdownContentRef.current,
          { opacity: 0, y: -8, scaleY: 0.96 },
          { opacity: 1, y: 0, scaleY: 1, duration: 0.35, ease: 'power2.out' }
        );
      } else {
        gsap.to(dropdownContentRef.current, {
          opacity: 0, y: -8, scaleY: 0.96, duration: 0.25, ease: 'power2.in'
        });
      }
    }
  }, [dropdownOpen]);

  const handleDropdownEnter = () => {
    clearTimeout(dropdownTimeout.current);
    setDropdownOpen(true);
  };

  const handleDropdownLeave = () => {
    dropdownTimeout.current = setTimeout(() => setDropdownOpen(false), 180);
  };

  const handleNavClick = useCallback((target: string) => {
    scrollToTarget(target);
  }, []);

  const handleServiceClick = useCallback((target: string) => {
    setDropdownOpen(false);
    scrollToTarget(target);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40">
      {/* Topbar - desktop only */}
      <div className="hidden lg:block bg-accent">
        <div className="max-w-site mx-auto section-padding">
          <div className="flex items-center justify-between py-2 text-xs font-body tracking-wide">
            <div className="flex items-center gap-3 text-white/90">
              <a href="tel:+4791248032" className="hover:text-white transition-colors duration-300">
                +47 912 48 032
              </a>
            </div>
            <div className="text-white/90">
              Org. nr. 923 077 634
            </div>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav
        className={`transition-all duration-500 ${
          scrolled
            ? 'bg-card/95 backdrop-blur-sm border-b border-subtle'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-site mx-auto section-padding">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <button
              onClick={() => handleNavClick('hero')}
              className="flex items-center gap-3 group"
            >
              <img src={logo} alt="AK Anleggstjenester" className="h-10 lg:h-12 w-auto" />
              <span className="hidden sm:block font-display text-lg font-bold uppercase tracking-[0.08em] text-foreground leading-tight text-left">
                AK<br />
                <span className="text-xs font-semibold tracking-[0.15em] text-accent">Anleggstjenester AS</span>
              </span>
            </button>

            {/* Desktop Nav Links - dead center */}
            <div className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
              {NAV_LINKS.map((link) =>
                link.hasDropdown ? (
                  <div
                    key={link.label}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={handleDropdownEnter}
                    onMouseLeave={handleDropdownLeave}
                  >
                    <button
                      className="font-display text-sm uppercase tracking-widest text-secondary-foreground hover:text-foreground transition-colors duration-300 py-4"
                    >
                      {link.label}
                      <svg className="inline-block ml-1.5 w-3 h-3" fill="none" viewBox="0 0 12 12">
                        <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    {/* Dropdown */}
                    <div
                      ref={dropdownContentRef}
                      className={`absolute top-full left-1/2 -translate-x-1/2 pt-2 ${dropdownOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                      style={{ opacity: 0 }}
                    >
                      <div className="bg-card/98 backdrop-blur-md border border-subtle rounded-sm min-w-[260px] py-2">
                        {SERVICES.map((service) => (
                          <button
                            key={service.target}
                            onClick={() => handleServiceClick(service.target)}
                            className="block w-full text-left px-5 py-3 font-body text-sm text-secondary-foreground hover:text-foreground hover:bg-secondary/50 transition-all duration-300"
                          >
                            {service.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    key={link.label}
                    onClick={() => handleNavClick(link.target)}
                    className="font-display text-sm uppercase tracking-widest text-secondary-foreground hover:text-foreground transition-colors duration-300"
                  >
                    {link.label}
                  </button>
                )
              )}
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:block">
              <button
                onClick={() => handleNavClick('contact')}
                className="font-display text-sm uppercase tracking-widest px-6 py-2.5 bg-accent text-accent-foreground hover:bg-accent/85 transition-all duration-300 cursor-pointer"
              >
                Get in Touch
              </button>
            </div>

            {/* Mobile burger */}
            <button
              onClick={onOpenNavSheet}
              className="lg:hidden flex flex-col items-end gap-1.5 p-2"
              aria-label="Open navigation"
            >
              <span className="block w-6 h-px bg-foreground" />
              <span className="block w-4 h-px bg-foreground" />
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
