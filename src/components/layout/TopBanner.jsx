export function TopBanner() {
  return (
    <div className="hidden bg-foreground text-background md:block">
      <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-between px-4 text-[11px] font-medium tracking-wide">
        <p className="truncate">Free shipping on US orders over $75</p>
        <p className="hidden shrink-0 pl-4 sm:block">Free returns · 30 days on all orders</p>
      </div>
    </div>
  );
}