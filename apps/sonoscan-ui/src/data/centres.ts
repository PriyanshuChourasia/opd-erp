import type { DiagnosticCentre, NetworkStat } from "@/types/catalog";

/**
 * SAMPLE centres. Names, addresses and phone numbers are placeholders so the
 * locator can be exercised without publishing any real location. The UI shows a
 * "Sample location" badge on every card.
 */
export const SAMPLE_CENTRES: DiagnosticCentre[] = [
  {
    id: "mum-andheri",
    name: "Sonoscan Centre — Andheri East",
    city: "Mumbai",
    area: "Andheri East",
    address: "Sample address, Andheri East, Mumbai",
    pincode: "400069",
    phone: "0000 000 001",
    hours: "Mon–Sat, 7:00 am – 8:00 pm",
    services: ["Pathology", "Home collection", "Report pickup"],
    homeCollection: true,
  },
  {
    id: "mum-bandra",
    name: "Sonoscan Centre — Bandra West",
    city: "Mumbai",
    area: "Bandra West",
    address: "Sample address, Bandra West, Mumbai",
    pincode: "400050",
    phone: "0000 000 002",
    hours: "Mon–Sat, 7:30 am – 7:30 pm",
    services: ["Pathology", "Home collection"],
    homeCollection: true,
  },
  {
    id: "mum-vashi",
    name: "Sonoscan Centre — Vashi",
    city: "Mumbai",
    area: "Vashi",
    address: "Sample address, Vashi, Navi Mumbai",
    pincode: "400703",
    phone: "0000 000 003",
    hours: "Mon–Sun, 7:00 am – 8:00 pm",
    services: ["Pathology", "Radiology (sample)", "Home collection"],
    homeCollection: true,
  },
  {
    id: "pun-kothrud",
    name: "Sonoscan Centre — Kothrud",
    city: "Pune",
    area: "Kothrud",
    address: "Sample address, Kothrud, Pune",
    pincode: "411038",
    phone: "0000 000 004",
    hours: "Mon–Sat, 7:00 am – 7:00 pm",
    services: ["Pathology", "Home collection"],
    homeCollection: true,
  },
  {
    id: "blr-indiranagar",
    name: "Sonoscan Centre — Indiranagar",
    city: "Bengaluru",
    area: "Indiranagar",
    address: "Sample address, Indiranagar, Bengaluru",
    pincode: "560038",
    phone: "0000 000 005",
    hours: "Mon–Sat, 7:30 am – 8:00 pm",
    services: ["Pathology", "Home collection", "Report pickup"],
    homeCollection: true,
  },
  {
    id: "hyd-gachibowli",
    name: "Sonoscan Centre — Gachibowli",
    city: "Hyderabad",
    area: "Gachibowli",
    address: "Sample address, Gachibowli, Hyderabad",
    pincode: "500032",
    phone: "0000 000 006",
    hours: "Mon–Sat, 8:00 am – 8:00 pm",
    services: ["Pathology", "Home collection"],
    homeCollection: true,
  },
  {
    id: "del-saket",
    name: "Sonoscan Centre — Saket",
    city: "Delhi",
    area: "Saket",
    address: "Sample address, Saket, New Delhi",
    pincode: "110017",
    phone: "0000 000 007",
    hours: "Mon–Sun, 7:00 am – 9:00 pm",
    services: ["Pathology", "Home collection", "Report pickup"],
    homeCollection: true,
  },
  {
    id: "chn-adyar",
    name: "Sonoscan Centre — Adyar",
    city: "Chennai",
    area: "Adyar",
    address: "Sample address, Adyar, Chennai",
    pincode: "600020",
    phone: "0000 000 008",
    hours: "Mon–Sat, 7:00 am – 7:00 pm",
    services: ["Pathology", "Home collection"],
    homeCollection: true,
  },
];

export const CENTRE_CITIES = ["Mumbai", "Pune", "Bengaluru", "Hyderabad", "Delhi", "Chennai"];

/** SAMPLE network figures — clearly labelled as placeholders in the UI. */
export const NETWORK_STATS: NetworkStat[] = [
  { label: "Sample centres", value: "120+", hint: "Across six cities" },
  { label: "Panels in sample catalogue", value: "2,400+", hint: "Routine to specialised" },
  { label: "Sample report window", value: "6 hrs", hint: "For routine panels" },
  { label: "Home collection", value: "Daily", hint: "Morning to evening slots" },
];
