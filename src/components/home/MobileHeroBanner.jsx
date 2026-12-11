import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { BANNER_IMAGES, MOBILE_NAV_TABS } from "@/lib/nav-config";

const SLIDES = [BANNER_IMAGES.holiday, BANNER_IMAGES.hotSellers, BANNER_IMAGES.newArrivals];

// Mobile hero: the campaign banner pulls up under the transparent header, with
// the category tab row sitting on the red band above the artwork.
export function MobileHeroBanner() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % SLIDES.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="-mt-12 bg-price md:hidden" aria-label="Featured campaign">
      <div className="h-12" aria-hidden="true" />

      <div className="flex items-center gap-5 overflow-x-auto px-3 pb-2 text-white no-scrollbar">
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

      <div className="relative h-[190px] overflow-hidden">
        <Image
          key={index}
          src={SLIDES[index]}
          alt="DawineStore holiday sale"
          fittingType="fill"
          className="h-full w-full object-cover"
        />
      </div>
    </section>
  );
}