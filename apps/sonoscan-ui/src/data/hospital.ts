/**
 * Verified Sonoscan Hospital content.
 *
 * Source: https://sonoscanhospital.com (homepage, about-us.php,
 * sono-doctors.php, contact-us.php), verified 2026-12-05.
 *
 * Everything here is quoted or closely paraphrased from the reference site.
 * Nothing is invented; when the reference changes, update this file rather
 * than filling gaps with plausible copy.
 */

export interface HospitalDepartment {
  id: string;
  name: string;
  summary: string;
  since: string;
  /** `core` departments are the six shown on the reference homepage. */
  group: "core" | "consultant";
}

export const DEPARTMENTS: HospitalDepartment[] = [
  {
    id: "general-medicine",
    name: "General Medicine",
    summary:
      "Inpatient and outpatient medical care, added to Sonoscan Hospital's inpatient services in 2018.",
    since: "2018",
    group: "core",
  },
  {
    id: "critical-care",
    name: "Critical Care & ICU",
    summary:
      "Critical care and intensive support, part of Sonoscan's inpatient admissions since 2007.",
    since: "2007",
    group: "core",
  },
  {
    id: "orthopaedics",
    name: "Orthopaedic & Trauma Care",
    summary:
      "Orthopaedic surgery and trauma care, added to inpatient services in 2018.",
    since: "2018",
    group: "core",
  },
  {
    id: "ent",
    name: "ENT Surgery",
    summary: "Ear, nose and throat surgery, added to inpatient services in 2018.",
    since: "2018",
    group: "core",
  },
  {
    id: "neurosurgery",
    name: "Neurosurgery",
    summary: "Inpatient neurosurgical care, part of Sonoscan's inpatient admissions since 2007.",
    since: "2007",
    group: "core",
  },
  {
    id: "dialysis",
    name: "Dialysis Care",
    summary: "Dialysis services, part of Sonoscan's inpatient admissions since 2007.",
    since: "2007",
    group: "core",
  },
  {
    id: "general-surgery",
    name: "General Surgery",
    summary: "General surgical care, added to inpatient services in 2018.",
    since: "2018",
    group: "consultant",
  },
  {
    id: "paediatrics",
    name: "Paediatrics",
    summary: "Consultant paediatric care, represented in Sonoscan's published doctor panel.",
    since: "Consultant panel",
    group: "consultant",
  },
  {
    id: "chest-medicine",
    name: "Chest Medicine",
    summary: "Respiratory and chest medicine consultants, listed in Sonoscan's doctor panel.",
    since: "Consultant panel",
    group: "consultant",
  },
  {
    id: "dental-surgery",
    name: "Dental Surgery",
    summary: "Dental and periodontology consultants, listed in Sonoscan's doctor panel.",
    since: "Consultant panel",
    group: "consultant",
  },
  {
    id: "vascular-surgery",
    name: "Vascular Surgery",
    summary: "Vascular surgical care, listed in Sonoscan's published doctor panel.",
    since: "Consultant panel",
    group: "consultant",
  },
];

export interface HospitalDoctor {
  name: string;
  qualifications: string;
  specialty: string;
  locations: string[];
}

/**
 * Deduplicated from sono-doctors.php. The reference repeats several doctors
 * across city listings; locations are combined rather than duplicated here.
 */
export const DOCTORS: HospitalDoctor[] = [
  { name: "Bapilal Bala", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Kolkata", "Malda"] },
  { name: "Pijush Kanti Mandal", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Kolkata"] },
  { name: "Ujjwal Kumar Biswas", qualifications: "DCH, MS, MCh (Neurosurgery)", specialty: "Neuro Surgery", locations: ["Malda"] },
  { name: "Sanjay Saha", qualifications: "MBBS, MS (Orthopaedics)", specialty: "Ortho Surgery", locations: ["Malda"] },
  { name: "Sudipta Ray", qualifications: "MBBS", specialty: "General Physician", locations: ["Malda", "Kolkata"] },
  { name: "Sk. Roushan Zaman", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Malda"] },
  { name: "Sourav Majumdar", qualifications: "Chest Physician, MD", specialty: "Chest Medicine", locations: ["Malda"] },
  { name: "Sushovan Banerjee", qualifications: "MBBS, MS (Ortho)", specialty: "Ortho Surgery", locations: ["Malda"] },
  { name: "Subhodeep Mondal", qualifications: "MBBS, D.Ortho", specialty: "Ortho Surgery", locations: ["Malda"] },
  { name: "Sankha Jyoti Saha", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Malda"] },
  { name: "Ritam Kundu", qualifications: "BDS, MDS (Periodontology)", specialty: "Dental Surgery", locations: ["Malda"] },
  { name: "Ram Prakash Saha", qualifications: "MBBS, MD (Paediatrics)", specialty: "Paediatrics", locations: ["Malda"] },
  { name: "Priyanka Ghosh", qualifications: "MD (Pulmonary Medicine), DNB (Respiratory)", specialty: "Chest Medicine", locations: ["Malda"] },
  { name: "M.N. Hoque", qualifications: "MBBS, DPH, MD (Respiratory Medicine)", specialty: "Chest Medicine", locations: ["Malda"] },
  { name: "Mohit Chitlangia", qualifications: "MBBS, MD (Paediatrics)", specialty: "Paediatrics", locations: ["Malda"] },
  { name: "Kurshid Pervej", qualifications: "MBBS, MS (ENT)", specialty: "ENT Surgery", locations: ["Malda"] },
  { name: "Koushik Mukherjee", qualifications: "MBBS, MS, MCh", specialty: "Vascular Surgery", locations: ["Malda"] },
  { name: "Gopal Pandey", qualifications: "MBBS, DNB, MD (Paediatrics)", specialty: "Paediatrics", locations: ["Malda"] },
  { name: "Dhruba Jyoti Satiar", qualifications: "MBBS, DA", specialty: "Critical Care", locations: ["Malda"] },
  { name: "Debanjan Sinha", qualifications: "MBBS, DNB, MD (Paediatrics)", specialty: "Paediatrics", locations: ["Malda"] },
  { name: "Debasis Dhar", qualifications: "MBBS, MS (General Surgery)", specialty: "General Surgery", locations: ["Malda"] },
  { name: "Debojyoti Bose", qualifications: "MS (Ortho)", specialty: "Ortho Surgery", locations: ["Malda"] },
  { name: "Bikram Kumar Saha", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Malda"] },
  { name: "Aishwarya Paul", qualifications: "MBBS, MD (Paediatrics)", specialty: "Paediatrics", locations: ["Malda"] },
  { name: "Amit Kumar Saha", qualifications: "BDS", specialty: "Dental Surgery", locations: ["Malda"] },
  { name: "Arkapriya Pramanik", qualifications: "MBBS, MD (Paediatrics)", specialty: "Paediatrics", locations: ["Malda"] },
  { name: "Arun Kumar Saha", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Malda"] },
  { name: "Asim Saha", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Malda"] },
  { name: "Atanu Acharyya", qualifications: "MBBS, MD (Medicine)", specialty: "Medicine", locations: ["Malda"] },
  { name: "Abhishek Mondal", qualifications: "MBBS, MS (General Surgery)", specialty: "General Surgery", locations: ["Malda"] },
  { name: "Sushovan Mukherjee", qualifications: "MBBS, MS (Ortho)", specialty: "Ortho Surgery", locations: ["Malda"] },
];

export interface TimelineEntry {
  year: string;
  title: string;
  body: string;
}

export const TIMELINE: TimelineEntry[] = [
  {
    year: "1990",
    title: "Diagnostics begin in Malda",
    body: "Sonoscan started with a mission to provide quality healthcare at an affordable cost, bringing state-of-the-art diagnostic and multispecialty services to Malda with a full-time panel of radiologists, pathologists and paramedics.",
  },
  {
    year: "2007",
    title: "Inpatient care expands",
    body: "Inpatient admissions began for neurosurgery, critical care and dialysis.",
  },
  {
    year: "2008",
    title: "Balurghat and a public partnership",
    body: "A Balurghat branch extended doorstep diagnostic services, and Sonoscan started a CT scan unit at Malda Medical College under the PPP model with the Government of West Bengal.",
  },
  {
    year: "2016",
    title: "A Kolkata centre",
    body: "Sonoscan opened an integrated, hi-tech diagnostic and multispecialty centre in Kolkata with a dedicated clinical and paramedical team.",
  },
  {
    year: "2018",
    title: "More inpatient specialities",
    body: "Inpatient admissions expanded to general medicine, general surgery, ENT and orthopaedic surgery.",
  },
  {
    year: "Today",
    title: "A wider eastern network",
    body: "Sonoscan serves patients across Kolkata, Malda, Balurghat and Gangarampur, with Park Clinic, Kolkata described as technically supported by Sonoscan.",
  },
];

export const NETWORK_STATS = [
  { value: "1990", label: "The journey begins", hint: "Diagnostics and multispecialty services in Malda." },
  { value: "36+", label: "Years of service", hint: "A legacy of care across West Bengal." },
  { value: "1 lakh+", label: "Patients each month", hint: "As reported by Sonoscan Hospital." },
  { value: "04", label: "Network cities", hint: "Kolkata, Malda, Balurghat and Gangarampur." },
] as const;

export const NETWORK_LOCATIONS = [
  {
    city: "Kolkata",
    label: "Sonoscan Kolkata",
    detail: "Integrated diagnostic and multispecialty centre, opened in 2016.",
  },
  {
    city: "Malda",
    label: "Sonoscan Hospital (SHPL)",
    detail: "BG Road, Mokdumpur, Malda, West Bengal.",
  },
  {
    city: "Balurghat",
    label: "Sonoscan Balurghat",
    detail: "Doorstep diagnostic services in Dakshin Dinajpur since 2008.",
  },
  {
    city: "Gangarampur",
    label: "Sonoscan Gangarampur",
    detail: "Part of the network's 24x7 care across West Bengal.",
  },
] as const;

export const TECHNOLOGY = [
  {
    title: "3 Tesla silent MRI",
    body: "Advanced diagnostic imaging described on the Sonoscan reference site.",
  },
  {
    title: "128 slice CT",
    body: "High-resolution computed tomography for diagnostic imaging.",
  },
  {
    title: "DR system X-ray",
    body: "Digital radiography within the diagnostic imaging service.",
  },
  {
    title: "Advanced pathology",
    body: "PCR, GeneXpert, histopathology and liquid-based cytology methods.",
  },
] as const;

export const INSURANCE_PARTNERS = [
  "National Insurance",
  "Oriental Insurance",
  "New India Insurance",
  "United Insurance",
] as const;

export const HOSPITAL_CONTACT = {
  phonePrimary: "9775992733",
  phoneSecondary: "9775992744",
  email: "info@sonoscanhospital.com",
  address: "BG Road, Mokdumpur, Malda, West Bengal",
  hours: "24x7 emergency, ambulance and critical care",
} as const;

export const REFERENCE_URL = "https://sonoscanhospital.com/index.php";
