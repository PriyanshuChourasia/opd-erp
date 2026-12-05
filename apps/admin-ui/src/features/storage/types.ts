export interface StorageCategory {
  id: string;
  label: string;
  bytes: number;
  color: string;
}

export interface StorageObject {
  id: string;
  name: string;
  kind: string;
  bytes: number;
  owner: string;
  updatedAt: string;
}

export interface StorageSnapshot {
  usedBytes: number;
  quotaBytes: number;
  categories: StorageCategory[];
  objects: StorageObject[];
  growth: { label: string; bytes: number }[];
  retentionDays: number;
  region: string;
  encryption: string;
  versioning: boolean;
}
