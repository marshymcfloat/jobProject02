import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { usePageSEO } from "@/hooks/use-page-seo";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";

const NotFound = () => {
  usePageSEO("seo.notFoundTitle", "seo.notFoundDesc");
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header onOpenNavSheet={() => {}} />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center">
          <h1
            className="font-display font-extrabold uppercase text-accent leading-none mb-6"
            style={{ fontSize: "clamp(6rem, 20vw, 14rem)", letterSpacing: "-0.02em" }}
          >
            404
          </h1>
          <h2 className="font-display font-bold uppercase text-foreground text-2xl lg:text-3xl mb-4 tracking-wide">
            {t("notFound.title")}
          </h2>
          <p className="font-body text-base text-secondary-foreground mb-10 max-w-md mx-auto leading-relaxed">
            {t("notFound.message")}
          </p>
          <a
            href="/"
            className="inline-block font-display font-bold text-sm px-8 py-3.5 bg-accent text-accent-foreground hover:bg-accent/90 transition-colors duration-300"
          >
            {t("notFound.backHome")}
          </a>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default NotFound;
