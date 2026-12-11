import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { BANNER_IMAGES, MOBILE_NAV_TABS } from "@/lib/nav-config";

const SLIDES = [BANNER_IMAGES.holiday, BANNER_IMAGES.hotSellers, BANNER_IMAGES.newArrivals];

// Mobile hero: the campaign banner with the category tab row sitting inside it.
export function MobileHeroBanner() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % SLIDES.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="md:hidden" aria-label="Featured campaign">
      <div className="relative h-[196px] overflow-hidden bg-price">
        <Image
          key={index}
          src={SLIDES[index]}
          alt="DawineStore holiday sale"
          fittingType="fill"
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-x-0 top-0 flex items-center gap-5 overflow-x-auto px-3 py-2 text-white no-scrollbar">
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

        <Link
          to="/shop"
          search={{ sale: "1" }}
          className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black px-4 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white"
        >
          Unwrap the deals
        </Link>

        <div className="absolute bottom-2 right-3 flex items-center gap-1">
          {SLIDES.map((slide, position) => (
            <button
              key={slide + position}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={`Banner ${position + 1}`}
              className={`h-1.5 rounded-full transition-all ${position === index ? "w-4 bg-white" : "w-1.5 bg-white/60"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}