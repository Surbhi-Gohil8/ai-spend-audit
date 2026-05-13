import { connectDb, isDbConfigured } from "@/lib/db/connect";
import { memoryAuditGet } from "@/lib/db/memory-audits";
import { memoryShareGet } from "@/lib/db/memory-share";
import type { AuditEngineResult, AuditInputPayload, AuditRecommendation } from "@/lib/audit/types";
import { getAppUrl } from "@/lib/env";
import { AuditModel } from "@/models/Audit";
import { SharedReportModel } from "@/models/SharedReport";

export type LoadedAudit = {
  id: string;
  input: AuditInputPayload;
  result: AuditEngineResult;
  aiSummary?: string;
  shareSlug?: string;
  shareUrl?: string;
};

export async function loadAuditById(id: string): Promise<LoadedAudit | null> {
  if (!id) return null;
  const baseUrl = getAppUrl();
  const shareUrlFor = (slug?: string | null) => (slug ? `${baseUrl}/share/${slug}` : undefined);

  if (isDbConfigured()) {
    await connectDb();
    const doc = await AuditModel.findById(id).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      input: doc.input as AuditInputPayload,
      result: doc.result as AuditEngineResult,
      aiSummary: doc.aiSummary ?? undefined,
      shareSlug: doc.shareSlug ?? undefined,
      shareUrl: shareUrlFor(doc.shareSlug),
    };
  }
  const mem = memoryAuditGet(id);
  if (!mem) return null;
  return {
    id,
    input: mem.input,
    result: mem.result,
    aiSummary: mem.aiSummary,
    shareSlug: mem.shareSlug,
    shareUrl: shareUrlFor(mem.shareSlug),
  };
}

export type LoadedShare = {
  slug: string;
  auditId: string;
  publicPayload: {
    headline: string;
    monthlySavings: number;
    yearlySavings: number;
    confidence: string;
    recommendationCount: number;
    isAlreadyOptimized: boolean;
    toolLabels: string[];
    topRecommendations?: Pick<
      AuditRecommendation,
      "title" | "estimatedMonthlySavings" | "reasoning"
    >[];
  };
};

export async function loadShareBySlug(slug: string): Promise<LoadedShare | null> {
  if (!slug) return null;
  if (isDbConfigured()) {
    await connectDb();
    const share = await SharedReportModel.findOne({ slug }).lean();
    if (!share) return null;
    return {
      slug: share.slug,
      auditId: String(share.auditId),
      publicPayload: share.publicPayload as unknown as LoadedShare["publicPayload"],
    };
  }
  const mem = memoryShareGet(slug);
  if (!mem) return null;
  return {
    slug,
    auditId: mem.auditId,
    publicPayload: {
      headline: mem.payload.headline,
      monthlySavings: mem.payload.monthlySavings,
      yearlySavings: mem.payload.yearlySavings,
      confidence: mem.payload.confidence,
      recommendationCount: mem.payload.recommendationCount,
      isAlreadyOptimized: mem.payload.isAlreadyOptimized,
      toolLabels: mem.payload.toolLabels,
      topRecommendations: mem.payload.topRecommendations,
    },
  };
}
