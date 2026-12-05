import { apiGet } from "@/lib/api/client";
import { isMockMode } from "@/config/site";
import { db, delay } from "@/mocks/store";
import type { StorageSnapshot } from "../types";

const mockStorageService = {
  async get(): Promise<StorageSnapshot> {
    await delay(220, 420);
    return structuredClone(db.storage);
  },
};

const httpStorageService = {
  get: () => apiGet<StorageSnapshot>("/storage"),
};

export const storageService = isMockMode ? mockStorageService : httpStorageService;
