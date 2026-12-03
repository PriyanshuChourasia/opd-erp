export type NavPath =
  | "/"
  | "/tests"
  | "/packages"
  | "/health-conditions"
  | "/centres"
  | "/home-collection"
  | "/upload-prescription"
  | "/reports"
  | "/about"
  | "/contact"
  | "/privacy"
  | "/terms";

export interface NavItem {
  label: string;
  to: NavPath;
  description?: string;
}

/** Primary header navigation. */
export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Tests", to: "/tests" },
  { label: "Health packages", to: "/packages" },
  { label: "Health conditions", to: "/health-conditions" },
  { label: "Find a centre", to: "/centres" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

/** Extra destinations shown under "More" on desktop and in the mobile drawer. */
export const SECONDARY_NAV: NavItem[] = [
  {
    label: "Home collection",
    to: "/home-collection",
    description: "Book a sample visit at your address",
  },
  {
    label: "Upload prescription",
    to: "/upload-prescription",
    description: "Share a prescription and we will map the tests",
  },
  {
    label: "Download reports",
    to: "/reports",
    description: "Open a sample report to see the layout",
  },
];

export const ACCOUNT_NAV: NavItem[] = [
  { label: "Download reports", to: "/reports" },
  { label: "Upload prescription", to: "/upload-prescription" },
  { label: "Track a sample", to: "/reports" },
];

export const HELP_NAV: NavItem[] = [
  { label: "Contact support", to: "/contact" },
  { label: "Report access", to: "/reports" },
  { label: "Prescription upload", to: "/upload-prescription" },
  { label: "Home collection", to: "/home-collection" },
];

export const FOOTER_COLUMNS: { title: string; items: NavItem[] }[] = [
  {
    title: "Diagnostics",
    items: [
      { label: "All tests", to: "/tests" },
      { label: "Health packages", to: "/packages" },
      { label: "Health conditions", to: "/health-conditions" },
      { label: "Home collection", to: "/home-collection" },
    ],
  },
  {
    title: "For patients",
    items: [
      { label: "Find a centre", to: "/centres" },
      { label: "Upload prescription", to: "/upload-prescription" },
      { label: "Download reports", to: "/reports" },
      { label: "Contact support", to: "/contact" },
    ],
  },
  {
    title: "Sonoscan",
    items: [
      { label: "About us", to: "/about" },
      { label: "Our approach", to: "/about" },
      { label: "Quality", to: "/about" },
      { label: "Contact", to: "/contact" },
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
