import { Link } from "@tanstack/react-router";
import { ArrowLeft, Compass } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Page content only.
 *
 * The global chrome (announcement bar, header, nav, footer) is owned by the
 * root route's `AppShell`, which already wraps the outlet this component renders
 * in. Rendering `AppShell` here would mount a second copy of the whole site.
 */
export function NotFoundPage() {
  return (
    <div className="shell flex flex-col items-center gap-5 py-24 text-center sm:py-32">
      <span className="grid size-14 place-items-center rounded-full bg-brand-25 text-brand-500 ring-1 ring-brand-100">
        <Compass className="size-6" aria-hidden />
      </span>
      <p className="eyebrow text-brand-400">404 · page not found</p>
      <h1 className="display max-w-xl text-[2rem] leading-tight text-ink sm:text-[2.75rem]">
        This page is not part of the <span className="text-brand-500 italic">scan</span>.
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        The link may be out of date, or the page may still be in design. Try the test catalogue or
        the homepage.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link to="/">Back to homepage</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/tests">
            <ArrowLeft aria-hidden />
            Browse tests
          </Link>
        </Button>
      </div>
    </div>
  );
}
