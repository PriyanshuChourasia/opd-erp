import * as React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArticleCard } from "@/components/cards/article-card";
import { SampleNote } from "@/components/common/sample-note";
import { SectionHeading } from "@/components/common/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useArticles } from "@/hooks/use-editorial";
import type { Article } from "@/types/catalog";

export function ArticlesSection() {
  const { data, isPending } = useArticles();
  const [selected, setSelected] = React.useState<Article | null>(null);

  return (
    <section className="section bg-surface" aria-labelledby="articles-heading">
      <div className="shell flex flex-col gap-8">
        <SectionHeading
          eyebrow="The Sonoscan journal"
          title={
            <span id="articles-heading">
              A little context, before the <span className="text-brand-500 italic">numbers</span>.
            </span>
          }
          description="Short, plain-language notes on test preparation and reading reports — written for this prototype as editorial samples."
          actions={
            <Button asChild variant="ghost" size="sm">
              <Link to="/about">
                About Sonoscan
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          }
        />

        {isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-72 rounded-3xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data?.map((article) => (
              <ArticleCard key={article.id} article={article} onOpen={setSelected} />
            ))}
          </div>
        )}

        <SampleNote>
          Journal entries are editorial placeholders. They are not medical advice and have not been
          clinically reviewed.
        </SampleNote>
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-xl">
          {selected ? (
            <>
              <DialogHeader>
                <p className="eyebrow text-brand-500">{selected.category}</p>
                <DialogTitle className="display text-2xl leading-tight">
                  {selected.title}
                </DialogTitle>
                <DialogDescription>
                  {selected.readMinutes} min read · Updated {selected.publishedAt}
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4">
                <p className="text-sm leading-relaxed text-ink-soft">{selected.excerpt}</p>
                <div className="rounded-2xl bg-surface p-4">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    This is an editorial preview only. The full article is not part of this prototype,
                    and nothing here should be read as clinical guidance. Speak to a qualified
                    clinician about your own results.
                  </p>
                </div>
                <SampleNote>Sample article — not published content.</SampleNote>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
