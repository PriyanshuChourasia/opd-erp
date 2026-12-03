import { ArrowRight, Clock3 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Article } from "@/types/catalog";

const TONE: Record<Article["tone"], string> = {
  mint: "from-mint-100 via-brand-50 to-white text-mint-600",
  teal: "from-brand-900 via-brand-700 to-brand-500 text-brand-50",
  sky: "from-sky-100 via-brand-50 to-white text-sky-600",
  deep: "from-brand-950 via-brand-800 to-brand-600 text-brand-100",
};

export function ArticleCard({
  article,
  onOpen,
}: {
  article: Article;
  onOpen: (article: Article) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(article)}
      className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-left transition-[border-color,box-shadow,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/25"
    >
      <div
        className={cn(
          "scan-rings relative flex h-36 items-end overflow-hidden bg-gradient-to-br p-4",
          TONE[article.tone],
        )}
      >
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.625rem] font-semibold tracking-[0.08em] text-white/90 uppercase backdrop-blur-sm">
          {article.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-[0.9375rem] leading-snug font-semibold text-ink transition-colors group-hover:text-primary">
          {article.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3 text-[0.6875rem] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-3" aria-hidden />
            {article.readMinutes} min read
          </span>
          <span className="flex items-center gap-1 font-semibold text-brand-500">
            Preview
            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </button>
  );
}
