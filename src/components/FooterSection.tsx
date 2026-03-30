import { useTranslation } from "react-i18next";
import logo from "@/assets/logo.png";
import { scrollToTarget } from "@/hooks/use-lock-scroll";

const NAV_LINKS = [
  { key: "nav.home", target: "hero" },
  { key: "nav.services", target: "services" },
  { key: "nav.about", target: "about" },
  { key: "nav.gallery", target: "gallery" },
  { key: "nav.contact", target: "contact" },
];

const FooterSection = () => {
  const { t } = useTranslation();

  return (
    <footer className="relative overflow-hidden border-t border-subtle">
      <div className="max-w-site mx-auto section-padding">
        {/* ── Desktop: Split layout | Mobile: Compact stacked ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1px_1fr] gap-0">
          {/* ── Left: Brand hero ── */}
          <div className="flex flex-col justify-center py-8 lg:py-20 lg:pr-16">
            {/* Mobile: compact row | Desktop: stacked */}
            <div className="flex items-center gap-3 lg:block mb-4 lg:mb-6">
              <img src={logo} alt="AK Anleggstjenester" className="h-12 lg:h-28 w-auto lg:mb-6" loading="lazy" />
              <div className="lg:block">
                <span className="font-display font-bold uppercase tracking-normal text-foreground leading-tight block text-base lg:text-left"
                  style={{ fontSize: 'clamp(1.1rem, 2.5vw, 2rem)' }}>
                  AK
                </span>
                <span className="font-display text-sm font-semibold tracking-wide text-accent">
                  Anleggstjenester AS
                </span>
              </div>
            </div>
            <p className="hidden lg:block font-body text-base text-secondary-foreground leading-relaxed max-w-md mb-8">
              {t("footer.description")}
            </p>
            <a
              href="tel:+4791248032"
              className="font-display font-bold text-foreground hover:text-accent transition-colors duration-300 self-start text-lg lg:text-3xl"
            >
              +47 912 48 032
            </a>
          </div>

          {/* ── Vertical divider (desktop) ── */}
          <div className="hidden lg:block bg-gradient-to-b from-transparent via-accent/30 to-transparent" />

          {/* ── Horizontal divider (mobile) ── */}
          <div className="lg:hidden h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />

          {/* ── Right: Nav + Details ── */}
          {/* Mobile: compact grid | Desktop: stacked with spacing */}
          <div className="py-6 lg:py-20 lg:pl-16">
            <div className="grid grid-cols-2 gap-6 lg:grid-cols-1 lg:gap-0">
              {/* Navigation */}
              <div className="lg:mb-10">
                <span className="font-display text-sm font-semibold tracking-wide text-accent block mb-3 lg:mb-5">
                  {t("footer.navigation")}
                </span>
                <nav className="flex flex-col lg:flex-row lg:flex-wrap gap-2 lg:gap-x-6 lg:gap-y-3">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.key}
                      onClick={() => scrollToTarget(link.target)}
                      className="font-display text-sm font-medium tracking-wide text-secondary-foreground hover:text-accent transition-colors duration-300 cursor-pointer text-left"
                    >
                      {t(link.key)}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Address + Org combined on mobile */}
              <div>
                <span className="font-display text-sm font-semibold tracking-wide text-accent block mb-3">
                  {t("footer.location")}
                </span>
                <p className="font-body text-sm font-medium text-foreground leading-relaxed">
                  Singusdalsveien 95
                </p>
                <p className="font-body text-sm font-medium text-secondary-foreground mb-3 lg:mb-0">
                  3750 Drangedal
                </p>

                {/* Org — inline on mobile, separate block on desktop */}
                <div className="lg:hidden mt-3">
                  <p className="font-body text-sm font-medium text-muted-foreground">
                    Org. nr. 923 077 634
                  </p>
                </div>
              </div>

              {/* Organization — desktop only as separate block */}
              <div className="hidden lg:block">
                <span className="font-display text-sm font-semibold tracking-wide text-accent block mb-3">
                  {t("footer.organization")}
                </span>
                <p className="font-body text-sm text-foreground">
                  AK Anleggstjenester AS
                </p>
                <p className="font-body text-sm text-muted-foreground">
                  Org. nr. 923 077 634 — {t("footer.orgType")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Full-width accent divider ── */}
        <div className="h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent mb-4 lg:mb-6" />

        {/* ── Copyright bar ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pb-4 lg:pb-6 text-center sm:text-left">
          <span className="font-body text-sm font-medium text-muted-foreground">
            {t("footer.copyright")}
          </span>
          <span className="font-body text-sm font-medium text-muted-foreground">
            {t("footer.region")}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;
