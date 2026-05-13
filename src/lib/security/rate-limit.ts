import { createHash } from "crypto";
import { connectDb, isDbConfigured } from "@/lib/db/connect";
import { LeadModel } from "@/models/Lead";

const WINDOW_MS = 60 * 60 * 1000;
const MAX_LEADS_PER_WINDOW = 6;

export function hashIp(ip: string | null) {
  if (!ip) return "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

export async function assertLeadRateLimit(ipHash: string) {
  if (!isDbConfigured()) return;
  await connectDb();
  const since = new Date(Date.now() - WINDOW_MS);
  const count = await LeadModel.countDocuments({
    ipHash,
    createdAt: { $gte: since },
  });
  if (count >= MAX_LEADS_PER_WINDOW) {
    throw new Error("Too many submissions from this network. Try again later.");
  }
}
