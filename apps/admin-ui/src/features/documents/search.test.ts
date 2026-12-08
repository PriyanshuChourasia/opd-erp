import { describe, expect, it } from "vitest";

import { documentsSearchSchema, documentTitle, toDocumentListParams } from "./search";
import type { AdminDocument } from "./types";

describe("documents search", () => {
  it("maps validated search params onto the API contract", () => {
    const search = documentsSearchSchema.parse({
      page: "2",
      size: "20",
      q: "  scan  ",
      category: "7c0f3a2e-0000-4000-8000-000000000001",
      type: "medical_image",
      trashed: "only",
      sort: "size_bytes",
      dir: "asc",
    });

    expect(toDocumentListParams(search)).toEqual({
      page: 2,
      pageSize: 20,
      search: "scan",
      categoryId: "7c0f3a2e-0000-4000-8000-000000000001",
      mime: undefined,
      type: "medical_image",
      status: undefined,
      visibility: undefined,
      trashed: "only",
      from: undefined,
      to: undefined,
      sort: "size_bytes",
      direction: "asc",
    });
  });

  it("falls back to safe defaults when params are invalid", () => {
    const params = toDocumentListParams(
      documentsSearchSchema.parse({ page: "-4", type: "unknown", dir: "sideways" }),
    );

    expect(params.page).toBe(1);
    expect(params.pageSize).toBe(10);
    expect(params.sort).toBe("created_at");
    expect(params.direction).toBe("desc");
    expect(params.type).toBeUndefined();
  });

  it("uses the display name when present and the filename otherwise", () => {
    const document = {
      display_name: "Chest X-Ray",
      original_filename: "scan.pdf",
    } as AdminDocument;

    expect(documentTitle(document)).toBe("Chest X-Ray");
    expect(documentTitle({ ...document, display_name: "  " })).toBe("scan.pdf");
  });
});
