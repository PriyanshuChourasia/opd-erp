import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CalendarDays, CheckCircle2, Loader2, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/common/field";
import { SampleNote } from "@/components/common/sample-note";
import { CENTRE_CITIES } from "@/data/centres";
import { useCreateBooking } from "@/hooks/use-mutations";
import { BOOKING_SLOTS, bookingSchema, type BookingFormValues } from "@/schemas/booking";
import type { BookingConfirmation } from "@/types/api";

import type { BookingItem } from "./booking-context";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function BookingForm({ item }: { item: BookingItem | null }) {
  const [confirmation, setConfirmation] = React.useState<BookingConfirmation | null>(null);
  const mutation = useCreateBooking();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      itemName: item?.name ?? "",
      name: "",
      phone: "",
      city: "",
      collectionMode: "home",
      preferredDate: "",
      slot: "",
      notes: "",
    },
  });

  if (confirmation) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-mint-100 px-6 py-8 text-center">
          <CheckCircle2 className="size-9 text-mint-600" aria-hidden />
          <h3 className="text-lg font-semibold text-ink">Request noted</h3>
          <p className="text-sm leading-relaxed text-mint-600">{confirmation.message}</p>
          <p className="nums rounded-full bg-white px-3 py-1 text-xs font-semibold text-mint-600">
            Reference {confirmation.reference}
          </p>
        </div>
        <SampleNote>
          This is a prototype confirmation. No booking, payment or sample collection has been created
          and nothing was sent to a server.
        </SampleNote>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Close
          </Button>
        </DialogClose>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(async (values) => {
        const result = await mutation.mutateAsync({
          ...values,
          notes: values.notes || undefined,
        });
        setConfirmation(result);
      })}
      noValidate
    >
      {item ? (
        <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-25 px-4 py-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-brand-500">
            <CalendarDays className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
            {item.meta ? <p className="text-xs text-muted-foreground">{item.meta}</p> : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="booking-name" label="Full name" error={errors.name?.message}>
          <Input
            id="booking-name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
        </Field>
        <Field id="booking-phone" label="Mobile number" error={errors.phone?.message}>
          <Input
            id="booking-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="10-digit mobile"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
        </Field>
      </div>

      {item ? (
        <input type="hidden" {...register("itemName")} />
      ) : (
        <Field id="booking-item" label="Test or package" error={errors.itemName?.message}>
          <Input
            id="booking-item"
            placeholder="e.g. CBC, Thyroid profile, Sonoscan Essential"
            aria-invalid={Boolean(errors.itemName)}
            {...register("itemName")}
          />
        </Field>
      )}

      <Field id="booking-mode" label="Collection type">
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: "home" as const, label: "Home collection", Icon: MapPin },
            { value: "centre" as const, label: "Centre visit", Icon: Building2 },
          ].map(({ value, label, Icon }) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 rounded-2xl border border-border px-3 py-3 text-sm font-medium transition-colors has-[:checked]:border-brand-500 has-[:checked]:bg-brand-25 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/20"
            >
              <input
                type="radio"
                value={value}
                className="sr-only"
                {...register("collectionMode")}
              />
              <Icon className="size-4 text-brand-500" aria-hidden />
              {label}
            </label>
          ))}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="booking-city" label="City" error={errors.city?.message}>
          <Controller
            control={control}
            name="city"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="booking-city"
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
        <Field id="booking-date" label="Preferred date" error={errors.preferredDate?.message}>
          <Input
            id="booking-date"
            type="date"
            min={todayISO()}
            aria-invalid={Boolean(errors.preferredDate)}
            {...register("preferredDate")}
          />
        </Field>
      </div>

      <Field id="booking-slot" label="Preferred slot" error={errors.slot?.message}>
        <Controller
          control={control}
          name="slot"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger
                id="booking-slot"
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

      <Field
        id="booking-notes"
        label="Anything we should know? (optional)"
        error={errors.notes?.message}
      >
        <Textarea
          id="booking-notes"
          placeholder="Access instructions, mobility support, preferred language…"
          aria-invalid={Boolean(errors.notes)}
          {...register("notes")}
        />
      </Field>

      {mutation.isError ? (
        <p role="alert" className="rounded-2xl bg-destructive/8 px-4 py-3 text-xs font-medium text-destructive">
          {mutation.error.message}
        </p>
      ) : null}

      <SampleNote>
        Sample booking flow. Prices, slots and turnaround times shown across Sonoscan are placeholders.
      </SampleNote>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="ghost">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <CalendarDays aria-hidden />}
          {isSubmitting ? "Sending request…" : "Request booking"}
        </Button>
      </div>
    </form>
  );
}

export function BookingDialog({
  open,
  onOpenChange,
  item,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: BookingItem | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="display text-2xl">Book a test or package</DialogTitle>
          <DialogDescription>
            Share a few details and the Sonoscan team would call to confirm. This prototype does not
            schedule real appointments.
          </DialogDescription>
        </DialogHeader>
        <BookingForm key={item?.name ?? "general"} item={item} />
      </DialogContent>
    </Dialog>
  );
}
