import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTranslation } from "react-i18next";

gsap.registerPlugin(ScrollTrigger);

const MapSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (!sectionRef.current) return;
    const tween = gsap.fromTo(
      sectionRef.current.querySelector(".map-container"),
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          once: true,
        },
      },
    );
    return () => tween.kill();
  }, []);

  return (
    <section id="map" ref={sectionRef} className="pb-0">
      <div className="max-w-scene mx-auto section-padding">
        <div
          className="map-container border border-subtle overflow-hidden"
          style={{ height: "clamp(320px, 40vw, 500px)" }}
        >
          <iframe
            title={t("map.title")}
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2442.986747884232!2d9.0349298!3d59.1485485!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x46476a85b9714295%3A0x73a798784d32c52b!2sSingusdalsveien%2095%2C%203750%20Prestestranda%2C%20Norway!5e1!3m2!1sen!2sph!4v1774895390301!5m2!1sen!2sph"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
};

export default MapSection;
