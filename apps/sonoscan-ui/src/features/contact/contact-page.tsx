import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";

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
import { Reveal } from "@/components/common/reveal";
import { SampleNote } from "@/components/common/sample-note";
import { HOSPITAL_CONTACT } from "@/data/hospital";
import { useSubmitContactMessage } from "@/hooks/use-mutations";
import { CONTACT_TOPICS, contactSchema, type ContactFormValues } from "@/schemas/contact";
import type { ContactReceipt } from "@/types/api";

const CHANNELS = [
  {
    icon: Phone,
    label: "Hospital lines",
    value: `${HOSPITAL_CONTACT.phonePrimary} / ${HOSPITAL_CONTACT.phoneSecondary}`,
    href: `tel:+91${HOSPITAL_CONTACT.phonePrimary}`,
    note: "24x7 emergency and ambulance support",
  },
  {
    icon: Mail,
    label: "Email",
    value: HOSPITAL_CONTACT.email,
    href: `mailto:${HOSPITAL_CONTACT.email}`,
    note: "For non-emergency enquiries",
  },
  {
    icon: MapPin,
    label: "Visit",
    value: HOSPITAL_CONTACT.address,
    note: "Sonoscan Hospital (SHPL)",
  },
  {
    icon: Clock3,
    label: "Emergency",
    value: "24x7 accident & emergency",
    note: "Critical care, ambulance and dialysis support",
  },
];

const FAQS = [
  {
    question: "How do I book an appointment?",
    answer:
      "Call the hospital lines listed on this page. The online booking form in this build is a sample flow and does not create a real appointment.",
  },
  {
    question: "Can I access my report online?",
    answer:
      "The reports page demonstrates a structured report layout with one sample report ID. It is not connected to a real report store yet.",
  },
  {
    question: "Where is Sonoscan Hospital?",
    answer:
      "Sonoscan Hospital (SHPL) is at BG Road, Mokdumpur, Malda, West Bengal. The network also serves Kolkata, Balurghat and Gangarampur.",
  },
  {
    question: "Is cashless insurance accepted?",
    answer:
      "Sonoscan states cashless treatment under PPN with National Insurance, Oriental Insurance, New India Insurance and United Insurance. Confirm your policy with the hospital before admission.",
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
        breadcrumb={
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[0.6875rem] text-muted-foreground">
            <Link to="/" className="transition-colors hover:text-clay">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="font-semibold text-ink">Contact</span>
          </nav>
        }
        eyebrow="Contact"
        title={
          <>
            A real person, on the <span className="text-clay italic">other</span> end.
          </>
        }
        description="Questions about an appointment, a speciality or a diagnostic service? Call the hospital directly, or send a non-emergency message below."
      />

      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="flex flex-col gap-4">
            <Reveal>
              <div className="rounded-3xl border border-line bg-brand-950 p-6 text-white">
                <p className="flex items-center gap-2 text-[0.625rem] font-bold tracking-[0.14em] text-clay-soft uppercase">
                  <Clock3 className="size-3.5" aria-hidden />
                  Need immediate help?
                </p>
                <p className="display mt-4 text-[2rem] leading-tight text-white">
                  Call our 24x7 support.
                </p>
                <a
                  href={`tel:+91${HOSPITAL_CONTACT.phonePrimary}`}
                  className="nums mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-brand-950 transition-colors hover:bg-mint-100"
                >
                  <Phone className="size-4" aria-hidden />
                  {HOSPITAL_CONTACT.phonePrimary}
                </a>
                <p className="mt-3 text-[0.6875rem] leading-relaxed text-brand-100/60">
                  For medical emergencies, call rather than using the form.
                </p>
              </div>
            </Reveal>

            <div className="grid gap-3 sm:grid-cols-2">
              {CHANNELS.map(({ icon: Icon, label, value, href, note }, index) => (
                <Reveal key={label} delay={index * 45}>
                  <div className="flex h-full flex-col rounded-2xl border border-line bg-card p-5">
                    <span className="grid size-9 place-items-center rounded-full bg-paper text-clay">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <p className="mt-4 text-[0.5625rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        className="mt-1 text-[0.8125rem] font-semibold text-ink transition-colors hover:text-clay"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-1 text-[0.8125rem] font-semibold text-ink">{value}</p>
                    )}
                    <p className="mt-1 text-[0.625rem] leading-relaxed text-muted-foreground">{note}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-line bg-card p-5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-clay" aria-hidden />
              <p className="text-[0.6875rem] leading-relaxed text-muted-foreground">
                This site is a frontend prototype for the real Sonoscan Hospital. The contact details
                above come from the public Sonoscan website; the form itself is a demonstration and
                sends nothing.
              </p>
            </div>
          </div>

          <Reveal delay={80}>
            <div className="rounded-3xl border border-line bg-card p-6 shadow-card sm:p-8">
              {receipt ? (
                <div className="flex flex-col items-center gap-4 py-10 text-center">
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
                    <p className="eyebrow text-clay">Send a message</p>
                    <h2 className="display mt-2 text-[2rem] leading-tight text-ink">
                      Tell us how we can help.
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      A few details help the team point you to the right department.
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

                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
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
          </Reveal>
        </div>
      </section>

      <section className="section bg-paper-deep/55">
        <div className="shell grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <span className="eyebrow text-clay">Before you write in</span>
            <h2 className="display mt-3 text-[2rem] leading-tight text-ink sm:text-[2.5rem]">
              Questions that come up often.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              For anything urgent, please call the hospital directly.
            </p>
          </div>
          <Accordion type="single" collapsible className="rounded-3xl border border-line bg-card px-6">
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
