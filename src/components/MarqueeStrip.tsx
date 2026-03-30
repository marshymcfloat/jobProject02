import { useTranslation } from "react-i18next";

/**
 * Infinite scrolling marquee strip — light bg, orange-heavy accents.
 * Acts as a visual transition between hero and services.
 */

const MarqueeStrip = () => {
  const { t } = useTranslation();

  const ITEMS = [
    t("marquee.vehicleRental"),
    t("marquee.lightMotorVehicles"),
    t("marquee.machineRental"),
    t("marquee.equipmentRental"),
    t("marquee.constructionSupport"),
    t("marquee.projectLogistics"),
  ];
  return (
    <div className="relative overflow-hidden bg-background py-5 lg:py-6">
      {/* Orange accent borders */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      {/* Marquee track — 4 copies ensures seamless loop at any width */}
      <div className="flex animate-marquee w-max">
        {[0, 1, 2, 3].map((set) => (
          <div key={set} className="flex shrink-0 items-center">
            {ITEMS.map((item, i) => (
              <div key={`${set}-${i}`} className="flex items-center shrink-0">
                <span className="font-display font-extrabold text-accent text-lg lg:text-xl shrink-0 mx-4 lg:mx-6">
                  /
                </span>
                <span className="font-display font-bold tracking-wide text-foreground/80 text-sm lg:text-base whitespace-nowrap">
                  {item}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarqueeStrip;
