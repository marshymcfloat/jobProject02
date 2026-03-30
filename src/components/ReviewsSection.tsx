import { useTranslation } from "react-i18next";

/**
 * Thin review strip — dark bg with orange accent,
 * links to Facebook reviews page.
 * Matches the reference: "Rated by real clients" + CTA button.
 */
const ReviewsSection = () => {
  const { t } = useTranslation();

  return (
    <section className="bg-[hsl(210_12%_10%)] border-y border-white/10">
      <div className="max-w-site mx-auto section-padding py-6 lg:py-8">
        {/* Desktop: side by side | Mobile: centered stack */}
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left gap-4">
          {/* Text */}
          <div>
            <h3 className="font-display font-bold text-white text-base lg:text-lg mb-1">
              {t("reviews.heading")}
            </h3>
            <p className="font-body text-xs sm:text-sm font-medium text-white/70">
              {t("reviews.description")}
            </p>
          </div>

          {/* CTA */}
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-3 bg-white text-[hsl(210_12%_10%)] font-display font-bold text-xs sm:text-sm tracking-wide px-5 sm:px-6 py-2.5 sm:py-3 hover:bg-white/90 transition-colors duration-300"
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {t("reviews.readReviews")}
            <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="none" viewBox="0 0 14 14">
              <path
                d="M5 2h7v7M12 2L2 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
