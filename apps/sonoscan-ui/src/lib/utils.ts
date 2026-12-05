import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** `₹1,499` — prices in this prototype are sample data, always formatted the same way. */
export function formatPrice(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatCount(value: number) {
  return value.toLocaleString("en-IN");
}

export function titleCase(value: string) {
  return value
    .split(" ")
    .map((part) => (part.length > 2 ? part[0]?.toUpperCase() + part.slice(1) : part))
    .join(" ");
}
