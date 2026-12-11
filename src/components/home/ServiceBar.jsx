import { Truck, RotateCcw } from "lucide-react";

// Mobile-only promise strip under the banner.
export function ServiceBar() {
  return (
    <div className="mt-3 grid grid-cols-2 divide-x divide-border border-y border-border md:hidden">
      <div className="flex items-start gap-2 px-3 py-2.5">
        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-price" strokeWidth={1.7} />
        <div>
          <p className="text-[12px] font-bold leading-tight">Free Shipping</p>
          <p className="text-[10px] leading-tight text-muted-foreground">On orders over $75</p>
        </div>
      </div>
      <div className="flex items-start gap-2 px-3 py-2.5">
        <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-price" strokeWidth={1.7} />
        <div>
          <p className="text-[12px] font-bold leading-tight">Free Returns</p>
          <p className="text-[10px] leading-tight text-muted-foreground">On all orders *T&amp;Cs apply</p>
        </div>
      </div>
    </div>
  );
}