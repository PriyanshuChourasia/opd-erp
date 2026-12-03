import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, PackageSearch, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { POPULAR_SEARCHES } from "@/config/navigation";
import { PACKAGE_CATEGORIES } from "@/data/packages";
import { TEST_CATEGORIES } from "@/data/tests";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { suggestPackages } from "@/services/packages.service";
import { suggestTests } from "@/services/tests.service";
import { cn } from "@/lib/utils";

type SearchTab = "tests" | "packages";

function SuggestionBody({
  name,
  meta,
  kind,
}: {
  name: string;
  meta: string;
  kind: "Test" | "Package";
}) {
  return (
    <>
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface text-brand-500">
          {kind === "Test" ? (
            <Search className="size-3" aria-hidden />
          ) : (
            <PackageSearch className="size-3" aria-hidden />
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[0.8125rem] font-semibold text-ink">{name}</span>
          <span className="block text-[0.6875rem] text-muted-foreground">{meta}</span>
        </span>
      </span>
      <span className="shrink-0 text-[0.625rem] font-semibold tracking-wide text-brand-400 uppercase">
        {kind}
      </span>
    </>
  );
}

export function HeroSearch() {
  const navigate = useNavigate();
  const [tab, setTab] = React.useState<SearchTab>("tests");
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const debounced = useDebouncedValue(query, 180);

  const testSuggestions = React.useMemo(
    () => (tab === "tests" ? suggestTests(debounced) : []),
    [debounced, tab],
  );
  const packageSuggestions = React.useMemo(
    () => (tab === "packages" ? suggestPackages(debounced) : []),
    [debounced, tab],
  );
  const resultCount = testSuggestions.length + packageSuggestions.length;

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const submit = (value = query) => {
    const trimmed = value.trim();
    setOpen(false);

    if (tab === "tests") {
      void navigate({
        to: "/tests",
        search: {
          q: trimmed || undefined,
          category: category === "all" ? undefined : category,
        },
      });
      return;
    }

    void navigate({ to: "/packages", search: { q: trimmed || undefined } });
  };

  return (
    <div
      ref={containerRef}
      className="rounded-[1.75rem] border border-white/60 bg-white p-2.5 shadow-float sm:p-3"
    >
      <div
        role="tablist"
        aria-label="Search within"
        className="flex w-fit items-center gap-1 rounded-full bg-surface p-1"
      >
        {(
          [
            { id: "tests" as const, label: "Tests" },
            { id: "packages" as const, label: "Health packages" },
          ]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => {
              setTab(item.id);
              setCategory("all");
            }}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold transition-colors",
              tab === item.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-primary",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <form
        className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setOpen(false);
            }}
            placeholder={
              tab === "tests"
                ? "Search a blood test, e.g. CBC or Vitamin D"
                : "Search a health package, e.g. women's wellness"
            }
            role="combobox"
            aria-expanded={open && resultCount > 0}
            aria-controls="hero-search-results"
            aria-autocomplete="list"
            aria-label={tab === "tests" ? "Search tests" : "Search health packages"}
            className="h-12 w-full rounded-full border border-input bg-surface pr-11 pl-11 text-sm text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 hover:border-brand-300 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setOpen(false);
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-brand-100 hover:text-primary"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}

          {open && query.trim().length >= 2 ? (
            <div
              id="hero-search-results"
              role="listbox"
              aria-label="Search suggestions"
              className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-border bg-white p-1.5 shadow-lift"
            >
              {resultCount === 0 ? (
                <p className="px-3 py-4 text-xs text-muted-foreground">
                  No sample results for “{query.trim()}”. Try a panel name such as CBC or Thyroid
                  profile.
                </p>
              ) : tab === "tests" ? (
                testSuggestions.map((test) => (
                  <Link
                    key={test.id}
                    to="/tests/$testId"
                    params={{ testId: test.slug }}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-brand-25 focus-visible:bg-brand-25 focus-visible:outline-none"
                  >
                    <SuggestionBody
                      name={test.name}
                      meta={`${test.parameters} parameters`}
                      kind="Test"
                    />
                  </Link>
                ))
              ) : (
                packageSuggestions.map((item) => (
                  <Link
                    key={item.id}
                    to="/packages/$packageId"
                    params={{ packageId: item.slug }}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-brand-25 focus-visible:bg-brand-25 focus-visible:outline-none"
                  >
                    <SuggestionBody
                      name={item.name}
                      meta={item.tagline}
                      kind="Package"
                    />
                  </Link>
                ))
              )}
            </div>
          ) : null}
        </div>

        <div className="hidden shrink-0 sm:block">
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger
              aria-label="Filter by category"
              className="h-12 w-[11.5rem] border-input bg-surface"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {(tab === "tests" ? TEST_CATEGORIES : PACKAGE_CATEGORIES).map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button type="submit" size="lg" className="h-12 shrink-0">
          Search
          <ArrowRight aria-hidden />
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 px-2 pt-2.5 pb-1">
        <span className="text-[0.625rem] font-bold tracking-[0.12em] text-muted-foreground uppercase">
          Popular
        </span>
        {POPULAR_SEARCHES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => {
              setTab("tests");
              setQuery(term);
              submit(term);
            }}
            className="rounded-full border border-border px-2.5 py-1 text-[0.6875rem] font-medium text-muted-foreground transition-colors hover:border-brand-200 hover:bg-brand-25 hover:text-primary"
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
