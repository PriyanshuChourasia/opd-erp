import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileUp, Loader2, ShieldCheck, Trash2 } from "lucide-react";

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
import { Field } from "@/components/common/field";
import { PageHeader } from "@/components/common/page-header";
import { SampleNote } from "@/components/common/sample-note";
import { CENTRE_CITIES } from "@/data/centres";
import { useSubmitPrescription } from "@/hooks/use-mutations";
import {
  MAX_PRESCRIPTION_BYTES,
  prescriptionSchema,
  type PrescriptionFormValues,
} from "@/schemas/prescription";
import type { PrescriptionReceipt } from "@/types/api";

const GUIDANCE = [
  "Upload the page that lists the tests your clinician has advised.",
  "PDF, JPG or PNG, up to 3 files and 5 MB each.",
  "Files stay in this browser: the demo never uploads them anywhere.",
  "This prototype cannot place an order from a prescription.",
];

function formatBytes(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadPrescriptionPage() {
  const [receipt, setReceipt] = React.useState<PrescriptionReceipt | null>(null);
  const mutation = useSubmitPrescription();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PrescriptionFormValues>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "",
      notes: "",
      files: [],
    },
  });

  const filesError = errors.files?.message;

  return (
    <>
      <PageHeader
        eyebrow="Upload prescription"
        title={
          <>
            Let the prescription <span className="text-brand-500 italic">lead</span>.
          </>
        }
        description="Share the list your clinician advised and Sonoscan maps it to the right panels. This prototype reads nothing and orders nothing."
      />

      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
            {receipt ? (
              <div className="flex flex-col items-center gap-4 py-10 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-mint-100 text-mint-600">
                  <CheckCircle2 className="size-6" aria-hidden />
                </span>
                <h2 className="display text-2xl text-ink">Prescription noted</h2>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {receipt.message}
                </p>
                <p className="nums rounded-full bg-surface px-3 py-1 text-xs font-semibold text-brand-500">
                  Reference {receipt.reference}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    reset();
                    setReceipt(null);
                  }}
                >
                  Upload another
                </Button>
              </div>
            ) : (
              <form
                noValidate
                className="flex flex-col gap-4"
                onSubmit={handleSubmit(async (values) => {
                  const result = await mutation.mutateAsync({
                    name: values.name,
                    phone: values.phone,
                    city: values.city,
                    notes: values.notes || undefined,
                    fileNames: values.files.map((file) => file.name),
                  });
                  setReceipt(result);
                })}
              >
                <div className="flex flex-col gap-1">
                  <h2 className="display text-2xl text-ink">Share a prescription</h2>
                  <p className="text-sm text-muted-foreground">
                    A few details help match the tests to your city.
                  </p>
                </div>

                <Controller
                  control={control}
                  name="files"
                  render={({ field }) => (
                    <div className="flex flex-col gap-3">
                      <label
                        htmlFor="rx-files"
                        className="flex cursor-pointer flex-col items-center gap-2 rounded-3xl border border-dashed border-brand-200 bg-brand-25 px-6 py-8 text-center transition-colors hover:border-brand-300 hover:bg-brand-50 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/20"
                      >
                        <span className="grid size-11 place-items-center rounded-full bg-white text-brand-500 ring-1 ring-brand-100">
                          <FileUp className="size-5" aria-hidden />
                        </span>
                        <span className="text-sm font-semibold text-ink">
                          Choose prescription files
                        </span>
                        <span className="text-[0.6875rem] text-muted-foreground">
                          PDF, JPG or PNG · up to 3 files · {formatBytes(MAX_PRESCRIPTION_BYTES)} each
                        </span>
                        <input
                          id="rx-files"
                          type="file"
                          multiple
                          accept=".pdf,image/jpeg,image/png"
                          className="sr-only"
                          onChange={(event) =>
                            field.onChange(Array.from(event.target.files ?? []))
                          }
                        />
                      </label>

                      {filesError ? (
                        <p role="alert" className="text-xs font-medium text-destructive">
                          {String(filesError)}
                        </p>
                      ) : null}

                      {field.value.length > 0 ? (
                        <ul className="flex flex-col gap-2">
                          {field.value.map((file, index) => (
                            <li
                              key={`${file.name}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-white px-3 py-2.5"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-[0.8125rem] font-medium text-ink">
                                  {file.name}
                                </p>
                                <p className="text-[0.625rem] text-muted-foreground">
                                  {formatBytes(file.size)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  field.onChange(field.value.filter((_, i) => i !== index))
                                }
                                aria-label={`Remove ${file.name}`}
                                className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="size-3.5" aria-hidden />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="rx-name" label="Full name" error={errors.name?.message}>
                    <Input
                      id="rx-name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                    />
                  </Field>
                  <Field id="rx-phone" label="Mobile number" error={errors.phone?.message}>
                    <Input
                      id="rx-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      aria-invalid={Boolean(errors.phone)}
                      {...register("phone")}
                    />
                  </Field>
                </div>

                <Field id="rx-city" label="City" error={errors.city?.message}>
                  <Controller
                    control={control}
                    name="city"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id="rx-city"
                          onBlur={field.onBlur}
                          aria-invalid={Boolean(errors.city)}
                        >
                          <SelectValue placeholder="Choose a city" />
                        </SelectTrigger>
                        <SelectContent>
                          {CENTRE_CITIES.map((city) => (
                            <SelectItem key={city} value={city}>
                              {city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>

                <Field
                  id="rx-notes"
                  label="Notes for the team (optional)"
                  error={errors.notes?.message}
                >
                  <Textarea
                    id="rx-notes"
                    rows={3}
                    placeholder="Anything the clinical team should know while reading the prescription"
                    aria-invalid={Boolean(errors.notes)}
                    {...register("notes")}
                  />
                </Field>

                {mutation.isError ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {mutation.error.message}
                  </p>
                ) : null}

                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="animate-spin" aria-hidden />
                  ) : (
                    <FileUp aria-hidden />
                  )}
                  {isSubmitting ? "Reading files…" : "Submit prescription"}
                </Button>
                <SampleNote>
                  Prototype only. Files stay in your browser, and no prescription is reviewed.
                </SampleNote>
              </form>
            )}
          </div>

          <aside className="flex flex-col gap-5">
            <div className="rounded-3xl border border-brand-100 bg-brand-25 p-6">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <ShieldCheck className="size-4 text-brand-500" aria-hidden />
                Before you upload
              </h2>
              <ul className="mt-4 flex flex-col gap-3">
                {GUIDANCE.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                    <span aria-hidden className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-300" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6">
              <h2 className="text-sm font-semibold text-ink">What happens next</h2>
              <ol className="mt-4 flex flex-col gap-4">
                {[
                  "The prescription is read and the tests are mapped.",
                  "The mapped list is confirmed with you by call.",
                  "A slot is chosen and the sample is collected.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span className="nums grid size-7 shrink-0 place-items-center rounded-full bg-surface text-[0.625rem] font-bold text-brand-500">
                      0{index + 1}
                    </span>
                    <p className="text-xs leading-relaxed text-muted-foreground">{step}</p>
                  </li>
                ))}
              </ol>
              <SampleNote className="mt-4 border-t border-border pt-4">
                Describes the intended service, not a committed turnaround.
              </SampleNote>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
