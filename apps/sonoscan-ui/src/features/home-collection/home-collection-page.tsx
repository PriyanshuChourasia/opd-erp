import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Home, Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useCreateHomeCollection } from "@/hooks/use-mutations";
import { BOOKING_SLOTS, homeCollectionSchema, type HomeCollectionFormValues } from "@/schemas/home-collection";
import type { BookingConfirmation } from "@/types/api";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

const STEPS = [
  { title: "Book a window", text: "Choose a morning or evening slot that suits the household." },
  { title: "Collector arrives", text: "A trained collector brings a sealed, single-use kit." },
  { title: "Report is published", text: "The structured report appears when the panels are ready." },
];

export function HomeCollectionPage() {
  const [confirmation, setConfirmation] = React.useState<BookingConfirmation | null>(null);
  const mutation = useCreateHomeCollection();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<HomeCollectionFormValues>({
    resolver: zodResolver(homeCollectionSchema),
    defaultValues: {
      name: "",
      phone: "",
      city: "",
      pincode: "",
      address: "",
      preferredDate: "",
      slot: "",
    },
  });

  return (
    <>
      <PageHeader
        eyebrow="Home collection"
        title={
          <>
            The sample visit, <span className="text-brand-500 italic">without</span> the waiting room.
          </>
        }
        description="Request a home visit and keep your morning. This prototype records nothing — it shows the intended flow, labelled sample data throughout."
      >
        <SampleNote>
          Availability, slots and response windows are sample copy. No collector is dispatched.
        </SampleNote>
      </PageHeader>

      <section className="section">
        <div className="shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="flex flex-col gap-7">
            <div>
              <span className="eyebrow text-brand-500">How it works</span>
              <h2 className="display mt-2 text-2xl leading-tight text-ink sm:text-3xl">
                Three steps, one sealed kit.
              </h2>
            </div>
            <ol className="flex flex-col gap-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-3.5">
                  <span className="nums grid size-8 shrink-0 place-items-center rounded-full bg-brand-25 text-[0.6875rem] font-bold text-brand-500 ring-1 ring-brand-100">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="relative overflow-hidden rounded-[1.75rem] border border-border">
              <img
                src="/images/home-collection.jpg"
                alt="A home blood sample collection kit with sealed vials, gauze and a carry pouch on a pale teal surface"
                className="h-64 w-full object-cover sm:h-72"
                loading="lazy"
              />
              <div className="absolute right-3 bottom-3 rounded-xl border border-white/60 bg-white/90 px-3 py-2 backdrop-blur-sm">
                <p className="text-[0.625rem] font-semibold text-ink">Illustrative kit image</p>
              </div>
            </div>

            <ul className="flex flex-col gap-2.5 text-xs leading-relaxed text-muted-foreground">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-brand-400" aria-hidden />
                Single-use consumables and a documented chain of custody are part of the design intent.
              </li>
              <li className="flex items-start gap-2">
                <Home className="mt-0.5 size-3.5 shrink-0 text-brand-400" aria-hidden />
                Home collection is offered alongside centre visits in the sample catalogue.
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
            {confirmation ? (
              <div className="flex flex-col items-center gap-4 py-10 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-mint-100 text-mint-600">
                  <CheckCircle2 className="size-6" aria-hidden />
                </span>
                <h2 className="display text-2xl text-ink">Request noted</h2>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                  {confirmation.message}
                </p>
                <p className="nums rounded-full bg-surface px-3 py-1 text-xs font-semibold text-brand-500">
                  Reference {confirmation.reference}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    reset();
                    setConfirmation(null);
                  }}
                >
                  Request another visit
                </Button>
              </div>
            ) : (
              <form
                noValidate
                className="flex flex-col gap-4"
                onSubmit={handleSubmit(async (values) => {
                  const result = await mutation.mutateAsync(values);
                  setConfirmation(result);
                })}
              >
                <div className="flex flex-col gap-1">
                  <h2 className="display text-2xl text-ink">Request a visit</h2>
                  <p className="text-sm text-muted-foreground">
                    Sample form — no address is stored or shared.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="hc-name" label="Full name" error={errors.name?.message}>
                    <Input
                      id="hc-name"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      {...register("name")}
                    />
                  </Field>
                  <Field id="hc-phone" label="Mobile number" error={errors.phone?.message}>
                    <Input
                      id="hc-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      aria-invalid={Boolean(errors.phone)}
                      {...register("phone")}
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="hc-city" label="City" error={errors.city?.message}>
                    <Controller
                      control={control}
                      name="city"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger
                            id="hc-city"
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
                  <Field id="hc-pincode" label="PIN code" error={errors.pincode?.message}>
                    <Input
                      id="hc-pincode"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={6}
                      aria-invalid={Boolean(errors.pincode)}
                      {...register("pincode")}
                    />
                  </Field>
                </div>

                <Field id="hc-address" label="Address" error={errors.address?.message}>
                  <Input
                    id="hc-address"
                    autoComplete="street-address"
                    placeholder="Flat, building, street, area"
                    aria-invalid={Boolean(errors.address)}
                    {...register("address")}
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="hc-date"
                    label="Preferred date"
                    error={errors.preferredDate?.message}
                  >
                    <Input
                      id="hc-date"
                      type="date"
                      min={todayISO()}
                      aria-invalid={Boolean(errors.preferredDate)}
                      {...register("preferredDate")}
                    />
                  </Field>
                  <Field id="hc-slot" label="Slot" error={errors.slot?.message}>
                    <Controller
                      control={control}
                      name="slot"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger
                            id="hc-slot"
                            onBlur={field.onBlur}
                            aria-invalid={Boolean(errors.slot)}
                          >
                            <SelectValue placeholder="Choose a slot" />
                          </SelectTrigger>
                          <SelectContent>
                            {BOOKING_SLOTS.map((slot) => (
                              <SelectItem key={slot} value={slot}>
                                {slot}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </Field>
                </div>

                {mutation.isError ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {mutation.error.message}
                  </p>
                ) : null}

                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="animate-spin" aria-hidden />
                  ) : (
                    <Home aria-hidden />
                  )}
                  {isSubmitting ? "Sending request…" : "Request home collection"}
                </Button>
                <SampleNote>
                  Sample submission. No data leaves the browser and no visit is scheduled.
                </SampleNote>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
