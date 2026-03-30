import logo from '@/assets/logo.png';
import { scrollToTarget } from '@/hooks/use-lock-scroll';

const NAV_LINKS = [
  { label: 'Home', target: 'hero' },
  { label: 'Services', target: 'services' },
  { label: 'About', target: 'about' },
  { label: 'Gallery', target: 'gallery' },
  { label: 'Contact', target: 'contact' },
];

const FooterSection = () => {
  return (
    <footer className="section-spacing border-t border-subtle">
      <div className="max-w-site mx-auto section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-16">
          {/* Col 1 — Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 mb-5">
              <img src={logo} alt="AK Anleggstjenester" className="h-10 w-auto" />
              <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-foreground leading-tight text-left">
                AK<br />
                <span className="text-xs font-semibold tracking-[0.15em] text-accent">Anleggstjenester AS</span>
              </span>
            </div>
            <p className="font-body text-sm text-secondary-foreground leading-relaxed max-w-xs">
              AK Anleggstjenester AS provides rental of vehicles, machines, and equipment 
              for construction-related work from Drangedal, Telemark.
            </p>
          </div>

          {/* Col 2 — Navigation */}
          <div>
            <h4 className="font-display text-xs uppercase tracking-[0.2em] text-accent mb-4">
              Navigation
            </h4>
            <nav className="space-y-3">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.label}
                  onClick={() => scrollToTarget(link.target)}
                  className="block font-body text-sm text-secondary-foreground hover:text-foreground transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Col 3 — Contact */}
          <div>
            <h4 className="font-display text-xs uppercase tracking-[0.2em] text-accent mb-4">
              Contact
            </h4>
            <div className="space-y-3 font-body text-sm text-secondary-foreground">
              <a href="tel:+4791248032" className="block hover:text-foreground transition-colors">
                +47 912 48 032
              </a>
              <p>
                Singusdalsveien 95<br />
                3750 Drangedal
              </p>
            </div>
          </div>

          {/* Col 4 — Social (icons only, none verified) */}
          <div>
            <h4 className="font-display text-xs uppercase tracking-[0.2em] text-accent mb-4">
              Follow
            </h4>
            <p className="font-body text-xs text-muted-foreground">
              No verified social media profiles available.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-subtle flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left">
          <span className="font-body text-xs text-muted-foreground">
            © 2026 AK Anleggstjenester AS
          </span>
          <span className="font-body text-xs text-muted-foreground">
            Org. nr. 923 077 634
          </span>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
