import type { AuditEngineResult, AuditInputPayload } from "@/lib/audit/types";

type MemoryAudit = {
  input: AuditInputPayload;
  result: AuditEngineResult;
  aiSummary?: string;
  aiModel?: string;
  shareSlug?: string;
  createdAt: Date;
};

const store = new Map<string, MemoryAudit>();
const TTL_MS = 1000 * 60 * 60 * 24;

export function memoryAuditPut(id: string, doc: MemoryAudit) {
  store.set(id, doc);
  setTimeout(() => store.delete(id), TTL_MS);
}

export function memoryAuditGet(id: string): MemoryAudit | undefined {
  return store.get(id);
}

export function memoryAuditPatch(id: string, patch: Partial<MemoryAudit>) {
  const cur = store.get(id);
  if (!cur) return;
  store.set(id, { ...cur, ...patch });
}
