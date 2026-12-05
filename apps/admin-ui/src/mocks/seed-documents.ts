import type { DocumentItem } from "@/features/documents/types";
import { seedUsers } from "./seed-users";

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

const owner = (index: number) => {
  const user = seedUsers[index];
  return {
    ownerId: user?.id ?? "usr_001",
    ownerName: user?.name ?? "Maya Chen",
  };
};

interface Input {
  id: string;
  name: string;
  kind: DocumentItem["kind"];
  mimeType: string;
  sizeBytes: number;
  ownerIndex: number;
  status: DocumentItem["status"];
  uploadedHoursAgo: number;
  description: string;
  tags: string[];
}

const documents: Input[] = [
  {
    id: "doc_001",
    name: "Access control policy 2026.pdf",
    kind: "pdf",
    mimeType: "application/pdf",
    sizeBytes: 2_517_000,
    ownerIndex: 0,
    status: "ready",
    uploadedHoursAgo: 2,
    description: "Current workspace access policy, including role boundaries and review cadence.",
    tags: ["policy", "security", "approved"],
  },
  {
    id: "doc_002",
    name: "Q4 vendor security review.pdf",
    kind: "pdf",
    mimeType: "application/pdf",
    sizeBytes: 6_068_000,
    ownerIndex: 1,
    status: "ready",
    uploadedHoursAgo: 5,
    description: "Consolidated vendor review notes for the fourth-quarter risk cycle.",
    tags: ["vendors", "review", "q4"],
  },
  {
    id: "doc_003",
    name: "Customer onboarding handbook.docx",
    kind: "doc",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeBytes: 1_258_000,
    ownerIndex: 3,
    status: "ready",
    uploadedHoursAgo: 9,
    description: "Support team handover guide for new workspace customers.",
    tags: ["support", "onboarding"],
  },
  {
    id: "doc_004",
    name: "Storage migration plan.pdf",
    kind: "pdf",
    mimeType: "application/pdf",
    sizeBytes: 8_808_000,
    ownerIndex: 10,
    status: "processing",
    uploadedHoursAgo: 11,
    description: "Draft plan for moving archival objects into the new bucket layout.",
    tags: ["storage", "migration", "draft"],
  },
  {
    id: "doc_005",
    name: "SOC 2 evidence index.xlsx",
    kind: "sheet",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    sizeBytes: 742_000,
    ownerIndex: 8,
    status: "ready",
    uploadedHoursAgo: 26,
    description: "Index of evidence collected for the annual SOC 2 review.",
    tags: ["compliance", "soc2"],
  },
  {
    id: "doc_006",
    name: "Brand archive 2026.zip",
    kind: "archive",
    mimeType: "application/zip",
    sizeBytes: 84_400_000,
    ownerIndex: 17,
    status: "ready",
    uploadedHoursAgo: 30,
    description: "Approved logo, typography and presentation assets.",
    tags: ["brand", "archive"],
  },
  {
    id: "doc_007",
    name: "Incident response runbook.pdf",
    kind: "pdf",
    mimeType: "application/pdf",
    sizeBytes: 3_124_000,
    ownerIndex: 3,
    status: "ready",
    uploadedHoursAgo: 38,
    description: "On-call sequence, escalation matrix and customer communication templates.",
    tags: ["security", "operations", "runbook"],
  },
  {
    id: "doc_008",
    name: "Office floor plan.png",
    kind: "image",
    mimeType: "image/png",
    sizeBytes: 4_918_000,
    ownerIndex: 21,
    status: "ready",
    uploadedHoursAgo: 44,
    description: "Reference plan for the Malda operations floor.",
    tags: ["facilities"],
  },
  {
    id: "doc_009",
    name: "Data retention schedule.xlsx",
    kind: "sheet",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    sizeBytes: 310_000,
    ownerIndex: 6,
    status: "ready",
    uploadedHoursAgo: 52,
    description: "Retention windows by data class and legal hold exceptions.",
    tags: ["policy", "storage", "approved"],
  },
  {
    id: "doc_010",
    name: "Board minutes — November.docx",
    kind: "doc",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeBytes: 480_000,
    ownerIndex: 0,
    status: "ready",
    uploadedHoursAgo: 60,
    description: "Minutes from the November board meeting.",
    tags: ["governance", "minutes"],
  },
  {
    id: "doc_011",
    name: "API integration notes.md",
    kind: "text",
    mimeType: "text/markdown",
    sizeBytes: 28_000,
    ownerIndex: 20,
    status: "failed",
    uploadedHoursAgo: 72,
    description: "Working notes for the future backend integration boundary.",
    tags: ["engineering", "draft"],
  },
  {
    id: "doc_012",
    name: "Vendor contacts.csv",
    kind: "sheet",
    mimeType: "text/csv",
    sizeBytes: 94_000,
    ownerIndex: 6,
    status: "ready",
    uploadedHoursAgo: 80,
    description: "Primary and escalation contacts for active vendors.",
    tags: ["vendors", "directory"],
  },
  {
    id: "doc_013",
    name: "Benefits overview 2027.pdf",
    kind: "pdf",
    mimeType: "application/pdf",
    sizeBytes: 2_140_000,
    ownerIndex: 21,
    status: "ready",
    uploadedHoursAgo: 96,
    description: "Employee benefits summary for the next plan year.",
    tags: ["people", "benefits"],
  },
  {
    id: "doc_014",
    name: "Recruitment scorecards.xlsx",
    kind: "sheet",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    sizeBytes: 188_000,
    ownerIndex: 21,
    status: "processing",
    uploadedHoursAgo: 120,
    description: "Structured interview scorecards for engineering roles.",
    tags: ["people", "hiring"],
  },
  {
    id: "doc_015",
    name: "Platform architecture.png",
    kind: "image",
    mimeType: "image/png",
    sizeBytes: 2_804_000,
    ownerIndex: 20,
    status: "ready",
    uploadedHoursAgo: 144,
    description: "High-level architecture diagram for the upcoming platform.",
    tags: ["engineering", "architecture"],
  },
  {
    id: "doc_016",
    name: "Legal templates.zip",
    kind: "archive",
    mimeType: "application/zip",
    sizeBytes: 18_200_000,
    ownerIndex: 26,
    status: "ready",
    uploadedHoursAgo: 168,
    description: "Standard customer and vendor agreement templates.",
    tags: ["legal", "archive"],
  },
];

export const seedDocuments: DocumentItem[] = documents.map((document) => {
  const ownerInfo = owner(document.ownerIndex);
  const uploadedAt = hoursAgo(document.uploadedHoursAgo);
  return {
    id: document.id,
    name: document.name,
    kind: document.kind,
    mimeType: document.mimeType,
    sizeBytes: document.sizeBytes,
    ownerId: ownerInfo.ownerId,
    ownerName: ownerInfo.ownerName,
    status: document.status,
    uploadedAt,
    updatedAt: daysAgo(document.uploadedHoursAgo / 24),
    description: document.description,
    tags: document.tags,
  };
});
