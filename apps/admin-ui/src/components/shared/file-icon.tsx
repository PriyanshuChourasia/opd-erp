import {
  ArchiveIcon,
  FileCode2Icon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileType2Icon,
  ImageIcon,
} from "lucide-react";

import type { DocumentKind } from "@/features/documents/types";
import { cn } from "@/lib/utils";

const MAP = {
  pdf: { icon: FileTextIcon, tone: "bg-rose-500/10 text-rose-600 dark:text-rose-300" },
  doc: { icon: FileType2Icon, tone: "bg-sky-500/10 text-sky-600 dark:text-sky-300" },
  sheet: { icon: FileSpreadsheetIcon, tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" },
  image: { icon: ImageIcon, tone: "bg-violet-500/10 text-violet-600 dark:text-violet-300" },
  archive: { icon: ArchiveIcon, tone: "bg-amber-500/10 text-amber-600 dark:text-amber-300" },
  text: { icon: FileCode2Icon, tone: "bg-slate-500/10 text-slate-600 dark:text-slate-300" },
} satisfies Record<DocumentKind, { icon: typeof FileTextIcon; tone: string }>;

export function FileTypeIcon({
  kind,
  className,
  iconClassName,
}: {
  kind: DocumentKind;
  className?: string;
  iconClassName?: string;
}) {
  const { icon: Icon, tone } = MAP[kind];
  return (
    <span
      className={cn("grid size-8 shrink-0 place-items-center rounded-lg", tone, className)}
      aria-hidden
    >
      <Icon className={cn("size-4", iconClassName)} />
    </span>
  );
}

export function fileKindLabel(kind: DocumentKind): string {
  return {
    pdf: "PDF",
    doc: "Document",
    sheet: "Spreadsheet",
    image: "Image",
    archive: "Archive",
    text: "Text",
  }[kind];
}
