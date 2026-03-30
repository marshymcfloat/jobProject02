/**
 * Infinite scrolling marquee strip — light bg, orange-heavy accents.
 * Acts as a visual transition between hero and services.
 */
const ITEMS = [
  'Vehicle Rental',
  'Light Motor Vehicles',
  'Machine Rental',
  'Equipment Rental',
  'Construction Support',
  'Project Logistics',
];

const MarqueeStrip = () => {
  return (
    <div className="relative overflow-hidden bg-background py-5 lg:py-6">
      {/* Orange accent borders */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-accent/40 to-transparent" />

      {/* Marquee track */}
      <div className="flex animate-marquee">
        {[0, 1].map((set) => (
          <div key={set} className="flex shrink-0 items-center">
            {ITEMS.map((item, i) => (
              <div key={`${set}-${i}`} className="flex items-center shrink-0">
                {/* Orange slash separator */}
                <span className="font-display font-extrabold text-accent text-lg lg:text-xl shrink-0 mx-4 lg:mx-6">
                  /
                </span>
                <span className="font-display font-bold uppercase tracking-[0.12em] text-foreground/80 text-sm lg:text-base whitespace-nowrap">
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
