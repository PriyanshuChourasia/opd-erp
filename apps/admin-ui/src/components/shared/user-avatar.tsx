import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const TONES = [
  "bg-primary/10 text-primary",
  "bg-accent text-accent-foreground",
  "bg-clinical-blue-soft text-clinical-blue",
  "bg-warning-soft text-warning",
  "bg-muted text-muted-foreground",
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
        "inline-grid shrink-0 place-items-center rounded-full font-semibold tracking-wide ring-1 ring-inset ring-primary/10",
        sizeClass,
        toneFor(name),
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
