import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { BANNER_IMAGES, BRAND_LOGOS, HERO_SLIDES } from "@/lib/nav-config";
import { collectionFor, collectionLink } from "@/lib/collection-urls";
import { money } from "@/lib/format";

// Left rail tiles: the label sits centered on the left edge over a blurred
// black band so the artwork stays readable.
function CampaignTile({ image, alt, collection, className = "" }) {
  return (
    <Link {...collectionLink(collectionFor(collection))} className={`group relative block overflow-hidden border border-border bg-muted ${className}`}>
      <Image
        src={image}
        alt={alt}
        fittingType="fill"
        focalPointY={1}
        className="h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.04]"
      />
    </Link>
  );
}

function BrandTile({ image, logo, label, collection }) {
  return (
    <Link {...collectionLink(collectionFor(collection))} className="group relative block flex-1 overflow-hidden border border-border bg-muted">
      <Image
        src={image}
        alt={label}
        fittingType="fill"
        focalPointY={1}
        className="h-full w-full object-cover object-bottom transition-transform duration-500 group-hover:scale-[1.04]"
      />
      <span className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" />
      <img
        src={logo}
        alt={label}
        className="absolute left-1/2 top-1/2 w-[62%] -translate-x-1/2 -translate-y-1/2 object-contain"
      />
    </Link>
  );
}

// The two cards floating on the banner hold a real product with its price pill.
function BannerCard({ product, fallbackImage, index }) {
  const image = product?.image || fallbackImage;
  const body = (
    <span className="relative block overflow-hidden border border-white bg-white/10">
      <Image
        src={image}
        alt={product?.title || `Featured product ${index + 1}`}
        fittingType="fill"
        className="aspect-[3/4] w-full object-cover"
      />
      {product ? (
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-price shadow-sm">
          {money(product.price, product.currency)}
        </span>
      ) : null}
    </span>
  );

  if (!product) return <span className="block w-[62px] sm:w-[84px]">{body}</span>;

  return (
    <Link to="/product/$handle" params={{ handle: product.handle }} className="group block w-[62px] sm:w-[84px]">
      {body}
    </Link>
  );
}

export function HeroBanner({ products = [] }) {
  const [index, setIndex] = useState(0);
  const slide = HERO_SLIDES[index];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const go = (step) => setIndex((current) => (current + step + HERO_SLIDES.length) % HERO_SLIDES.length);
  const cards = [0, 1, 2].map((position) => ({
    image: slide.cards[position] || slide.banner,
    product: products[index * 3 + position],
  }));

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-3" aria-label="Featured campaigns">
      <div className="grid gap-2 lg:grid-cols-[1fr_2.7fr_1fr]">
        <div className="hidden flex-col gap-2 lg:flex lg:h-[340px]">
          <CampaignTile image={BANNER_IMAGES.hotSellers} alt="Hot Sellers" collection="Hotsellers" className="flex-1" />
          <CampaignTile image={BANNER_IMAGES.newArrivals} alt="New Arrivals" collection="New Arrivals" className="flex-1" />
          <CampaignTile image={BANNER_IMAGES.holiday} alt="Holiday Shop" collection="Sale" className="flex-1" />
        </div>

        <div className="relative h-[200px] overflow-hidden border border-border bg-muted sm:h-[280px] lg:h-[340px]">
          <Image
            key={index}
            src={slide.banner}
            alt="DawineStore campaign"
            fittingType="fill"
            focalPointY={1}
            className="h-full w-full object-cover object-bottom"
          />

          <div className="absolute right-6 top-1/2 flex -translate-y-1/2 gap-2 sm:right-10">
            {cards.map((card, position) => (
              <BannerCard key={`${index}-${position}`} index={position} product={card.product} fallbackImage={card.image} />
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous banner"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-white/85 p-1 text-foreground transition-colors hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next banner"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-white/85 p-1 text-foreground transition-colors hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
            {HERO_SLIDES.map((item, position) => (
              <button
                key={item.banner + position}
                type="button"
                onClick={() => setIndex(position)}
                aria-label={`Go to banner ${position + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  position === index ? "w-4 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="hidden flex-col gap-2 lg:flex lg:h-[340px]">
          <BrandTile image={BANNER_IMAGES.romwe} logo={BRAND_LOGOS.romwe} label="Romwe" collection="Graphic" />
          <BrandTile image={BANNER_IMAGES.emeryRose} logo={BRAND_LOGOS.emery} label="Emery Rose" collection="Rhinestone" />
          <BrandTile image={BANNER_IMAGES.romweBottom} logo={BRAND_LOGOS.motf} label="Motf" collection="Jackets" />
        </div>
      </div>

      {/* Mobile campaign rail */}
      <div className="mt-2 grid grid-cols-3 gap-2 lg:hidden">
        <CampaignTile image={BANNER_IMAGES.hotSellers} alt="Hot Sellers" collection="Hotsellers" className="h-[86px]" />
        <CampaignTile image={BANNER_IMAGES.newArrivals} alt="New Arrivals" collection="New Arrivals" className="h-[86px]" />
        <CampaignTile image={BANNER_IMAGES.holiday} alt="Holiday Shop" collection="Sale" className="h-[86px]" />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 lg:hidden">
        {[
          { image: BANNER_IMAGES.romwe, logo: BRAND_LOGOS.romwe, label: "Romwe", collection: "Graphic" },
          { image: BANNER_IMAGES.emeryRose, logo: BRAND_LOGOS.emery, label: "Emery Rose", collection: "Rhinestone" },
          { image: BANNER_IMAGES.romweBottom, logo: BRAND_LOGOS.motf, label: "Motf", collection: "Jackets" },
        ].map((brand) => (
          <Link
            key={brand.label}
            {...collectionLink(collectionFor(brand.collection))}
            className="relative block h-[64px] overflow-hidden border border-border bg-muted"
          >
            <Image src={brand.image} alt={brand.label} fittingType="fill" className="h-full w-full object-cover object-bottom" />
            <span className="absolute inset-0 bg-black/35" />
            <img
              src={brand.logo}
              alt={brand.label}
              className="absolute left-1/2 top-1/2 w-[60%] -translate-x-1/2 -translate-y-1/2 object-contain"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}