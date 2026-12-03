import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock3, Loader2, Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { env } from "@/config/env";
import { useSubmitContactMessage } from "@/hooks/use-mutations";
import { CONTACT_TOPICS, contactSchema, type ContactFormValues } from "@/schemas/contact";
import type { ContactReceipt } from "@/types/api";

interface SupportChannel {
  icon: typeof Phone;
  label: string;
  value: string;
  href?: string;
  note: string;
}

const CHANNELS: SupportChannel[] = [
  {
    icon: Phone,
    label: "Call support",
    value: env.supportPhone,
    href: `tel:${env.supportPhone.replace(/\s/g, "")}`,
    note: "Sample number",
  },
  {
    icon: Mail,
    label: "Email",
    value: env.supportEmail,
    href: `mailto:${env.supportEmail}`,
    note: "Replies within one working day in production",
  },
  {
    icon: Clock3,
    label: "Support hours",
    value: "Mon–Sat, 7:00 am – 8:00 pm",
    note: "Sample hours",
  },
];

const FAQS = [
  {
    question: "How do I change a booking?",
    answer:
      "In the finished product you would change a slot from your account. In this prototype no booking is created, so nothing needs changing.",
  },
  {
    question: "I can't find my report. What should I check?",
    answer:
      "Check the mobile number used at booking and the report ID on your confirmation. The reports page explains the sample ID this demo recognises.",
  },
  {
    question: "Who should I ask about my results?",
    answer:
      "Your clinician is the right person for clinical questions. Sonoscan support can help with access, not interpretation.",
  },
];

export function ContactPage() {
  const [receipt, setReceipt] = React.useState<ContactReceipt | null>(null);
  const mutation = useSubmitContactMessage();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      topic: "",
      message: "",
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={
          <>
            A real person, on the <span className="text-brand-500 italic">other</span> end.
          </>
        }
        description="Questions about a sample, a booking or a report? Send a note or call. This is a prototype — details below are placeholders."
      />

      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <ul className="flex flex-col gap-3">
              {CHANNELS.map(({ icon: Icon, label, value, href, note }) => (
                <li
                  key={label}
                  className="flex items-start gap-3 rounded-3xl border border-border bg-card p-5"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-25 text-brand-500 ring-1 ring-brand-100">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.6875rem] font-bold tracking-[0.1em] text-muted-foreground uppercase">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="mt-0.5 block truncate text-sm font-semibold text-ink transition-colors hover:text-primary"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-semibold text-ink">{value}</p>
                    )}
                    <p className="mt-0.5 text-[0.6875rem] text-muted-foreground">{note}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rounded-3xl border border-dashed border-border bg-surface p-5">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <MapPin className="size-3.5 text-brand-400" aria-hidden />
                Registered office
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                No Sonoscan address has been supplied. Find sample centre records on the{" "}
                <a href="/centres" className="font-semibold text-brand-500 hover:underline">
                  centres page
                </a>
                .
              </p>
            </div>

            <SampleNote>
              Phone, email and hours are placeholders for this prototype. Do not use them to arrange
              real care.
            </SampleNote>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
            {receipt ? (
              <div className="flex flex-col items-center gap-4 py-8 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-mint-100 text-mint-600">
                  <CheckCircle2 className="size-6" aria-hidden />
                </span>
                <h2 className="display text-2xl text-ink">Message noted</h2>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {receipt.message}
                </p>
                <p className="nums rounded-full bg-surface px-3 py-1 text-xs font-semibold text-brand-500">
                  Reference {receipt.reference}
                </p>
                <Button type="button" variant="outline" onClick={() => setReceipt(null)}>
                  Write another message
                </Button>
              </div>
            ) : (
              <form
                noValidate
                className="flex flex-col gap-4"
                onSubmit={handleSubmit(async (values) => {
                  const result = await mutation.mutateAsync(values);
                  reset();
                  setReceipt(result);
                })}
              >
                <div className="flex flex-col gap-1">
                  <h2 className="display text-2xl text-ink">Send a message</h2>
                  <p className="text-sm text-muted-foreground">
                    A few details help support point you to the right answer.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="contact-name" label="Full name" error={errors.name?.message}>
                    <Input
                      id="contact-name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                    />
                  </Field>
                  <Field id="contact-email" label="Email" error={errors.email?.message}>
                    <Input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      {...register("email")}
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="contact-phone"
                    label="Mobile (optional)"
                    error={errors.phone?.message}
                    hint="Only if you would like a call back"
                  >
                    <Input
                      id="contact-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      aria-invalid={Boolean(errors.phone)}
                      {...register("phone")}
                    />
                  </Field>
                  <Field id="contact-topic" label="Topic" error={errors.topic?.message}>
                    <Controller
                      control={control}
                      name="topic"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger
                            id="contact-topic"
                            onBlur={field.onBlur}
                            aria-invalid={Boolean(errors.topic)}
                          >
                            <SelectValue placeholder="Choose a topic" />
                          </SelectTrigger>
                          <SelectContent>
                            {CONTACT_TOPICS.map((topic) => (
                              <SelectItem key={topic} value={topic}>
                                {topic}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                </div>

                <Field id="contact-message" label="Message" error={errors.message?.message}>
                  <Textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tell us what you need help with…"
                    aria-invalid={Boolean(errors.message)}
                    {...register("message")}
                  />
                </Field>

                {mutation.isError ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {mutation.error.message}
                  </p>
                ) : null}

                <div className="flex items-center justify-between gap-3">
                  <SampleNote>Sample form — nothing is sent from this prototype.</SampleNote>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" aria-hidden />
                    ) : (
                      <Mail aria-hidden />
                    )}
                    {isSubmitting ? "Sending…" : "Send message"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-surface">
        <div className="shell grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <span className="eyebrow text-brand-500">Support questions</span>
            <h2 className="display mt-2 text-2xl text-ink sm:text-3xl">Before you write in</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Three questions that come up most often while the platform is being designed.
            </p>
          </div>
          <Accordion
            type="single"
            collapsible
            className="rounded-3xl border border-border bg-card px-6"
          >
            {FAQS.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}
