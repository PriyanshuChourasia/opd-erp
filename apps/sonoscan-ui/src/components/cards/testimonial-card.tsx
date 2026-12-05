import { Quote, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Testimonial } from "@/types/catalog";

export function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col gap-4 rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-0.5" aria-label={`${testimonial.rating} out of 5`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Star
              key={index}
              className={
                index < testimonial.rating
                  ? "size-3.5 fill-mint-500 text-mint-500"
                  : "size-3.5 text-border"
              }
              aria-hidden
            />
          ))}
        </div>
        <Quote className="size-5 text-brand-200" aria-hidden />
      </div>
      <blockquote className="text-sm leading-relaxed text-ink-soft">
        “{testimonial.quote}”
      </blockquote>
      <figcaption className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
        <div>
          <p className="text-xs font-semibold text-ink">{testimonial.name}</p>
          <p className="text-[0.6875rem] text-muted-foreground">
            {testimonial.city} · {testimonial.context}
          </p>
        </div>
        <Badge variant="outline" className="text-[0.625rem]">
          Sample
        </Badge>
      </figcaption>
    </figure>
  );
}
