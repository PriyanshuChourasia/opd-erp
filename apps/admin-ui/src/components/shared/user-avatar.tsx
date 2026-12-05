import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const TONES = [
  "bg-indigo-500/12 text-indigo-600 dark:text-indigo-300",
  "bg-teal-500/12 text-teal-700 dark:text-teal-300",
  "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  "bg-slate-500/12 text-slate-700 dark:text-slate-300",
] as const;

function toneFor(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997;
  }
  return TONES[hash % TONES.length] ?? TONES[0];
}

export function UserAvatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClass = {
    sm: "size-7 text-[0.625rem]",
    md: "size-8 text-[0.6875rem]",
    lg: "size-11 text-sm",
  }[size];

  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]",
        sizeClass,
        toneFor(name),
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
