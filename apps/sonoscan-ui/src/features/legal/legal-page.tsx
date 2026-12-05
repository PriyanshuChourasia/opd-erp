import { Link } from "@tanstack/react-router";
import { ChevronRight, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";

interface LegalSection {
  title: string;
  paragraphs: string[];
}

interface LegalPageProps {
  kind: "privacy" | "terms";
}

const CONTENT: Record<LegalPageProps["kind"], { title: string; updated: string; sections: LegalSection[] }> = {
  privacy: {
    title: "Privacy policy",
    updated: "Sample document · not legally reviewed",
    sections: [
      {
        title: "1. This is a prototype policy",
        paragraphs: [
          "This is a prototype build of the Sonoscan hospital website. This policy is placeholder copy included so the footer links resolve, and it does not describe a real data-processing practice.",
          "No personal data is collected, stored, transmitted or shared by this build. Forms simulate a submission in the browser and send nothing to a server.",
        ],
      },
      {
        title: "2. What a production policy would cover",
        paragraphs: [
          "A real diagnostic service would document what it collects (booking details, prescriptions, reports), why it processes each category, how long it retains records, and who it shares results with.",
          "It would also describe how a patient can access, correct or request deletion of their data, and how complaints are handled.",
        ],
      },
      {
        title: "3. Your choices",
        paragraphs: [
          "In the intended product, report access would require two pieces of information and nothing would be publicly indexed.",
          "For this prototype, the only data that exists is what you type into a form and leave in the browser tab.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms & conditions",
    updated: "Sample document · not legally reviewed",
    sections: [
      {
        title: "1. Prototype terms",
        paragraphs: [
          "This website is a frontend prototype of Sonoscan Hospital. Nothing on this site is an offer of diagnostic services, a quotation, a medical opinion or a booking confirmation.",
          "Catalogue prices, package contents, turnaround windows and sample centre records are sample data. Hospital identity and contact details are taken from the public Sonoscan website.",
        ],
      },
      {
        title: "2. No medical advice",
        paragraphs: [
          "Content on this site is general information written for a design review. It is not medical advice, diagnosis or treatment, and it does not replace a consultation with a qualified clinician.",
          "If you are unwell, seek medical care. Do not delay care because of anything shown in this prototype.",
        ],
      },
      {
        title: "3. Intended production terms",
        paragraphs: [
          "A live service would publish its cancellation and rescheduling rules, sample collection conditions, report delivery commitments and complaint process.",
          "It would also name the legal entity providing the service and the jurisdiction that applies.",
        ],
      },
    ],
  },
};

export function LegalPage({ kind }: LegalPageProps) {
  const content = CONTENT[kind];

  return (
    <>
      <PageHeader
        breadcrumb={
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-[0.6875rem] text-muted-foreground"
          >
            <Link to="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <ChevronRight className="size-3" aria-hidden />
            <span aria-current="page" className="font-semibold text-ink">
              {content.title}
            </span>
          </nav>
        }
        eyebrow="Legal"
        title={content.title}
        description={content.updated}
      />

      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[1.6fr_0.9fr]">
          <article className="flex flex-col gap-8">
            {content.sections.map((section) => (
              <section key={section.title} className="flex flex-col gap-2.5">
                <h2 className="text-base font-semibold text-ink">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </article>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-32 lg:self-start">
            <div className="rounded-3xl border border-brand-100 bg-brand-25 p-6">
              <span className="grid size-9 place-items-center rounded-full bg-white text-brand-500 ring-1 ring-brand-100">
                <FileText className="size-4" aria-hidden />
              </span>
              <h2 className="mt-3 text-sm font-semibold text-ink">Needs a real policy</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                This document exists so the footer is complete. It must be replaced with reviewed
                legal copy before Sonoscan goes live.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link to="/contact">Ask a question</Link>
              </Button>
            </div>
            <SampleNote>
              Placeholder legal content. Not reviewed and not binding.
            </SampleNote>
          </aside>
        </div>
      </section>
    </>
  );
}
