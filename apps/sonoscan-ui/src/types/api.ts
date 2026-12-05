/** Request/response contracts between the UI services and the (future) API. */

export interface BookingRequest {
  name: string;
  phone: string;
  city: string;
  itemName: string;
  collectionMode: "home" | "centre";
  preferredDate: string;
  slot: string;
  notes?: string;
}

export interface BookingConfirmation {
  reference: string;
  message: string;
}

export interface HomeCollectionRequest {
  name: string;
  phone: string;
  city: string;
  pincode: string;
  address: string;
  preferredDate: string;
  slot: string;
}

export interface ReportLookupRequest {
  phone: string;
  reportId: string;
}

export interface ReportRow {
  name: string;
  status: "Ready" | "Processing";
}

export interface ReportSummary {
  id: string;
  patientName: string;
  collectedOn: string;
  reportedOn: string | null;
  centre: string;
  status: "ready" | "processing";
  rows: ReportRow[];
}

export interface PrescriptionRequest {
  name: string;
  phone: string;
  city: string;
  notes?: string;
  fileNames: string[];
}

export interface PrescriptionReceipt {
  reference: string;
  message: string;
}

export interface ContactRequest {
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
}

export interface ContactReceipt {
  reference: string;
  message: string;
}
