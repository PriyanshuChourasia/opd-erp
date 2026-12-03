import { Badge } from "@/components/ui/badge";
import { cn, formatPrice } from "@/lib/utils";

interface PriceBlockProps {
  price: number;
  originalPrice?: number;
  className?: string;
  size?: "sm" | "lg";
}

/** Price + struck-through sample MRP + discount chip. All values are sample data. */
export function PriceBlock({ price, originalPrice, className, size = "sm" }: PriceBlockProps) {
  const discount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null;

  return (
    <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", className)}>
      <span
        className={cn(
          "nums font-bold tracking-tight text-ink",
          size === "lg" ? "text-2xl" : "text-lg",
        )}
      >
        {formatPrice(price)}
      </span>
      {originalPrice ? (
        <span
          className={cn(
            "nums text-muted-foreground line-through decoration-muted-foreground/60",
            size === "lg" ? "text-sm" : "text-xs",
          )}
        >
          {formatPrice(originalPrice)}
        </span>
      ) : null}
      {discount ? (
        <Badge variant="mint" className="ml-0.5">
          {discount}% off
        </Badge>
      ) : null}
    </div>
  );
}
