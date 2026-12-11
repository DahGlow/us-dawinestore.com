import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { MOBILE_HERO_SLIDES, MOBILE_NAV_TABS } from "@/lib/nav-config";

// Mobile hero: the artwork is full-bleed from the very top of the screen, and
// the header plus the category tabs are drawn on top of it.
export function MobileHeroBanner() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % MOBILE_HERO_SLIDES.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="-mt-12 md:hidden" aria-label="Featured campaign">
      <div className="relative h-[240px] overflow-hidden bg-muted">
        <Image
          key={index}
          src={MOBILE_HERO_SLIDES[index]}
          alt="DawineStore sale"
          fittingType="fill"
          focalPointY={1}
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/35 to-transparent" />

        <div className="relative">
          <div className="h-12" aria-hidden="true" />
          <div className="flex items-center gap-5 overflow-x-auto px-3 pb-2 pt-0.5 text-white no-scrollbar">
            {MOBILE_NAV_TABS.map((tab, position) => (
              <Link
                key={tab.label}
                to="/shop"
                search={tab.search}
                className={`whitespace-nowrap text-[12px] ${
                  position === 0 ? "border-b-2 border-white pb-0.5 font-bold" : "font-medium text-white/90"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}