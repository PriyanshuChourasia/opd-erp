import { Badge } from "@/components/ui/badge";
import { TestimonialCard } from "@/components/cards/testimonial-card";
import { SectionHeading } from "@/components/common/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useTestimonials } from "@/hooks/use-editorial";

export function TestimonialsSection() {
  const { data, isPending } = useTestimonials();

  return (
    <section className="section" aria-labelledby="testimonials-heading">
      <div className="shell flex flex-col gap-8">
        <SectionHeading
          eyebrow="Patient voices"
          title={
            <span id="testimonials-heading">
              What a calmer process <span className="text-brand-500 italic">feels</span> like.
            </span>
          }
          description="Reviews are part of the final product, but no real Sonoscan review has been collected yet. The cards below are clearly labelled fictional samples."
          actions={<Badge variant="warn">Fictional sample reviews</Badge>}
        />

        {isPending ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-52 rounded-3xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {data?.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
