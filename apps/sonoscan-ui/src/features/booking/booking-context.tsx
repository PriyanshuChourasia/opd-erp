import * as React from "react";

import { BookingDialog } from "./booking-dialog";

export interface BookingItem {
  name: string;
  meta?: string;
}

interface BookingContextValue {
  openBooking: (item?: BookingItem) => void;
}

const BookingContext = React.createContext<BookingContextValue | null>(null);

/**
 * One booking dialog for the whole app. Any surface can call
 * `openBooking({ name })` without owning dialog state.
 */
export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [item, setItem] = React.useState<BookingItem | null>(null);

  const openBooking = React.useCallback((next?: BookingItem) => {
    setItem(next ?? null);
    setOpen(true);
  }, []);

  const value = React.useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      <BookingDialog open={open} onOpenChange={setOpen} item={item} />
    </BookingContext.Provider>
  );
}

export function useBookingDialog() {
  const context = React.useContext(BookingContext);
  if (!context) {
    throw new Error("useBookingDialog must be used inside <BookingProvider>.");
  }
  return context;
}
