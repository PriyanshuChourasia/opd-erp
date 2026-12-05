export type NavPath =
  | "/"
  | "/about"
  | "/specialities"
  | "/doctors"
  | "/tests"
  | "/packages"
  | "/health-conditions"
  | "/centres"
  | "/home-collection"
  | "/upload-prescription"
  | "/reports"
  | "/contact"
  | "/privacy"
  | "/terms";

export interface NavItem {
  label: string;
  to: NavPath;
  description?: string;
}

/** Primary hospital navigation. */
export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Specialities", to: "/specialities" },
  { label: "Doctors", to: "/doctors" },
  { label: "Diagnostics", to: "/tests" },
  { label: "Contact", to: "/contact" },
];

/** Diagnostics destinations shown in the header dropdown and mobile drawer. */
export const DIAGNOSTICS_NAV: NavItem[] = [
  { label: "Test catalogue", to: "/tests", description: "Browse sample diagnostic panels" },
  { label: "Health packages", to: "/packages", description: "Grouped panels for a fuller picture" },
  { label: "Health conditions", to: "/health-conditions", description: "Start with a concern" },
  { label: "Find a centre", to: "/centres", description: "Sample centre locator" },
];

/** Patient-service destinations shown in the utility menu. */
export const SECONDARY_NAV: NavItem[] = [
  { label: "Book home collection", to: "/home-collection", description: "Request a sample visit" },
  { label: "Upload prescription", to: "/upload-prescription", description: "Share a prescription" },
  { label: "Access reports", to: "/reports", description: "Open a sample report" },
];

export const ACCOUNT_NAV: NavItem[] = [
  { label: "Access reports", to: "/reports" },
  { label: "Upload prescription", to: "/upload-prescription" },
  { label: "Book home collection", to: "/home-collection" },
];

export const HELP_NAV: NavItem[] = [
  { label: "Contact support", to: "/contact" },
  { label: "Access reports", to: "/reports" },
  { label: "Upload prescription", to: "/upload-prescription" },
  { label: "Home collection", to: "/home-collection" },
];

export const FOOTER_COLUMNS: { title: string; items: NavItem[] }[] = [
  {
    title: "Hospital",
    items: [
      { label: "About Sonoscan", to: "/about" },
      { label: "Specialities", to: "/specialities" },
      { label: "Our doctors", to: "/doctors" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Diagnostics",
    items: [
      { label: "Test catalogue", to: "/tests" },
      { label: "Health packages", to: "/packages" },
      { label: "Health conditions", to: "/health-conditions" },
      { label: "Find a centre", to: "/centres" },
    ],
  },
  {
    title: "Patient services",
    items: [
      { label: "Home collection", to: "/home-collection" },
      { label: "Upload prescription", to: "/upload-prescription" },
      { label: "Access reports", to: "/reports" },
      { label: "Book a visit", to: "/contact" },
    ],
  },
];

export const POPULAR_SEARCHES = [
  "CBC",
  "HbA1c",
  "Thyroid profile",
  "Lipid profile",
  "Vitamin D",
  "Full body checkup",
];
