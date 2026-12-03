import { submitResource } from "@/lib/axios/resource";
import { ApiError } from "@/lib/axios/axios-types";
import type { ReportLookupRequest, ReportSummary } from "@/types/api";

/** The only report the sample build recognises — shown on the page as a hint. */
export const SAMPLE_REPORT_ID = "SN-2026-0001";

const SAMPLE_REPORT: ReportSummary = {
  id: SAMPLE_REPORT_ID,
  patientName: "Sample patient",
  collectedOn: "24 Nov 2026",
  reportedOn: "24 Nov 2026",
  centre: "Sonoscan Centre — Andheri East (sample)",
  status: "ready",
  rows: [
    { name: "Complete Blood Count (24 parameters)", status: "Ready" },
    { name: "Lipid Profile (8 parameters)", status: "Ready" },
    { name: "HbA1c", status: "Ready" },
  ],
};

/**
 * Looks up a report. The demo recognises one sample report ID so the flow can be
 * exercised end to end without pretending a real report exists.
 */
export function lookupReport(payload: ReportLookupRequest): Promise<ReportSummary> {
  const requested = payload.reportId.trim().toUpperCase();

  if (requested !== SAMPLE_REPORT_ID) {
    return Promise.reject(
      new ApiError(
        `This demo recognises one sample report ID: ${SAMPLE_REPORT_ID}. Real report access arrives with the Sonoscan API.`,
        { status: 404, code: "REPORT_NOT_FOUND" },
      ),
    );
  }

  return submitResource<ReportSummary, ReportLookupRequest>(
    "/reports/lookup",
    payload,
    SAMPLE_REPORT,
  );
}
