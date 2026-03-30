import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Facebook, User, Star, Quote } from "lucide-react";
import { useTranslation } from "react-i18next";

gsap.registerPlugin(ScrollTrigger);

const REVIEWS = [
  {
    name: "Tony Brakstad Hatland",
    text: "Kundevennlig og imøtekommende firma. Kudos til Steinar for prosess og service!",
  },
  {
    name: "Thea Elinor Marthinsen",
    text: "Veldig fornøyd med kjøpsopplevelse hos Star Bil. Thomas har vist fantastisk god kundeservice og har strukket seg langt for våre ønsker og behov. Tusen takk for en flott opplevelse og godt bilkjøp",
  },
  {
    name: "Therese Andreassen",
    text: "Flinke selgere og fantastisk service.",
  },
  {
    name: "Anne-Lene Viken",
    text: "Årets selger og vel så det. Vi farta land og strand for å kjøpe bil. Etter å ha blitt oversett i såpass mange bilbutikker, var det ikkje tvil for oss kor troverdigheten var. Thomas er audmjuk og ærleg — han sjekker det han er usikker på og latar ikkje som om han er nokon andre enn seg sjølv. Star Bil har gode energier i alle ledd.",
  },
  {
    name: "Ingjerd Åsen",
    text: "God service! Liker meg der.",
  },
  {
    name: "Kristine Dale Gulløy",
    text: "Fantastisk service og flott utført arbeid! Anbefales absolutt",
  },
];

const ReviewsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (!sectionRef.current) return;

    const cards =
      sectionRef.current.querySelectorAll<HTMLElement>("[data-review]");
    const tweens: gsap.core.Tween[] = [];
    cards.forEach((el, i) => {
      tweens.push(gsap.fromTo(
        el,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          delay: i * 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        },
      ));
    });

    return () => tweens.forEach((t) => t.kill());
  }, []);

  return (
    <section ref={sectionRef} className="section-spacing industrial-texture">
      <div className="max-w-site mx-auto section-padding">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-10 lg:mb-14">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <span className="block w-8 h-px bg-accent" />
              <Facebook className="w-4 h-4 text-accent" />
              <span className="font-display text-sm font-semibold tracking-wide text-accent">
                {t("reviews.label")}
              </span>
              <span className="hidden sm:block w-px h-3.5 bg-border" />
              <div className="hidden sm:flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3 h-3 fill-accent text-accent"
                  />
                ))}
                <span className="ml-1 font-body text-sm font-medium text-muted-foreground">
                  5.0
                </span>
              </div>
            </div>
            <h2
              className="font-display font-700 uppercase leading-[0.95] text-foreground"
              style={{ fontSize: "clamp(1.75rem, 3.5vw, 3rem)" }}
            >
              {t("reviews.heading")}
            </h2>
          </div>

          <a
            href="https://web.facebook.com/starbilsalg/reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 font-display text-sm font-semibold tracking-wide text-primary hover:text-foreground transition-colors duration-300"
          >
            {t("reviews.seeAll")}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14">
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

        {/* Reviews — 3-col masonry-style grid */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 lg:gap-5 space-y-4 lg:space-y-5">
          {REVIEWS.map((review, idx) => (
            <div
              key={idx}
              data-review
              className="break-inside-avoid group relative border-l-2 border-accent/40 hover:border-accent pl-5 lg:pl-6 py-4 transition-colors duration-300"
            >
              {/* Decorative quote */}
              <Quote className="w-5 h-5 text-accent/25 mb-3 -scale-x-100" />

              {/* Review body */}
              <p className="font-body text-sm lg:text-[15px] text-secondary-foreground leading-relaxed mb-4">
                {review.text}
              </p>

              {/* Author */}
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-foreground leading-tight">
                    {review.name}
                  </p>
                  <div className="flex gap-px mt-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-2.5 h-2.5 fill-accent text-accent"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile CTA */}
        <div className="mt-8 sm:hidden">
          <a
            href="https://web.facebook.com/starbilsalg/reviews"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-display text-sm font-semibold tracking-wide text-primary hover:text-foreground transition-colors duration-300"
          >
            {t("reviews.seeAllReviews")}
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14">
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
