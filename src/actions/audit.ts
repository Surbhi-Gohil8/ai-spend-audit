"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { connectDb, isDbConfigured } from "@/lib/db/connect";
import { memoryAuditGet, memoryAuditPatch, memoryAuditPut } from "@/lib/db/memory-audits";
import { memorySharePut } from "@/lib/db/memory-share";
import { generateGroqAuditSummary } from "@/lib/ai/groq-summary";
import { runAuditEngine } from "@/lib/audit/engine";
import type { AuditInputPayload, ToolId } from "@/lib/audit/types";
import { toolLabel } from "@/lib/audit/pricing";
import { auditFormSchema } from "@/lib/validation/audit-form";
import { AuditModel } from "@/models/Audit";
import { AnalyticsEventModel } from "@/models/AnalyticsEvent";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function createAuditAction(
  raw: unknown
): Promise<ActionResult<{ id: string; result: ReturnType<typeof runAuditEngine> }>> {
  const parsed = auditFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Please check your inputs." };
  }
  const payload: AuditInputPayload = {
    teamSize: parsed.data.teamSize,
    useCase: parsed.data.useCase,
    lines: parsed.data.lines,
  };
  const result = runAuditEngine(payload);

  try {
    if (isDbConfigured()) {
      await connectDb();
      const doc = await AuditModel.create({
        input: payload,
        result,
        clientSessionId: parsed.data.clientSessionId,
      });
      await AnalyticsEventModel.create({
        type: "audit_completed",
        sessionId: parsed.data.clientSessionId,
        metadata: { auditId: String(doc._id) },
      });
      return { ok: true, data: { id: String(doc._id), result } };
    }

    const id = randomBytes(12).toString("hex");
    memoryAuditPut(id, { input: payload, result, createdAt: new Date() });
    return { ok: true, data: { id, result } };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not persist audit. Check database configuration." };
  }
}

export async function ensureAiSummaryAction(
  auditId: string
): Promise<ActionResult<{ summary: string; model: string; source: "groq" | "template" }>> {
  if (!auditId) return { ok: false, error: "Missing audit" };

  try {
    if (isDbConfigured()) {
      await connectDb();
      const doc = await AuditModel.findById(auditId);
      if (!doc) return { ok: false, error: "Audit not found" };
      if (doc.aiSummary) {
        const source = doc.aiModel === "template" ? "template" : "groq";
        return {
          ok: true,
          data: { summary: doc.aiSummary, model: doc.aiModel ?? "cached", source },
        };
      }
      const gen = await generateGroqAuditSummary(doc.input, doc.result);
      doc.aiSummary = gen.text;
      doc.aiModel = gen.model;
      doc.aiGeneratedAt = new Date();
      await doc.save();
      revalidatePath(`/results/${auditId}`);
      return {
        ok: true,
        data: { summary: gen.text, model: gen.model, source: gen.source },
      };
    }

    const mem = memoryAuditGet(auditId);
    if (!mem) return { ok: false, error: "Audit not found" };
    if (mem.aiSummary) {
      const source = mem.aiModel === "template" ? "template" : "groq";
      return {
        ok: true,
        data: { summary: mem.aiSummary, model: mem.aiModel ?? "cached", source },
      };
    }
    const gen = await generateGroqAuditSummary(mem.input, mem.result);
    memoryAuditPatch(auditId, {
      aiSummary: gen.text,
      aiModel: gen.model,
    });
    return {
      ok: true,
      data: { summary: gen.text, model: gen.model, source: gen.source },
    };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not generate summary" };
  }
}

export async function createShareAction(
  auditId: string
): Promise<ActionResult<{ slug: string; url: string }>> {
  if (!auditId) return { ok: false, error: "Missing audit" };
  const slug = `cx-${randomBytes(6).toString("base64url").replace(/=/g, "").toLowerCase()}`;

  try {
    if (isDbConfigured()) {
      await connectDb();
      const { SharedReportModel } = await import("@/models/SharedReport");
      const doc = await AuditModel.findById(auditId);
      if (!doc) return { ok: false, error: "Audit not found" };

      await SharedReportModel.create({
        slug,
        auditId: doc._id,
        publicPayload: {
          headline: doc.result.headline,
          monthlySavings: doc.result.totals.potentialMonthlySavings,
          yearlySavings: doc.result.totals.potentialYearlySavings,
          confidence: doc.result.confidence,
          recommendationCount: doc.result.recommendations.length,
          isAlreadyOptimized: doc.result.isAlreadyOptimized,
          toolLabels: doc.input.lines.map((l) => toolLabel(l.toolId as ToolId)),
          topRecommendations: doc.result.recommendations.slice(0, 3).map((r) => ({
            title: r.title,
            estimatedMonthlySavings: r.estimatedMonthlySavings,
            reasoning: r.reasoning,
          })),
        },
      });
      doc.shareSlug = slug;
      await doc.save();
      await AnalyticsEventModel.create({
        type: "share_created",
        metadata: { auditId, slug },
      });
      const { getAppUrl } = await import("@/lib/env");
      return { ok: true, data: { slug, url: `${getAppUrl()}/share/${slug}` } };
    }

    const mem = memoryAuditGet(auditId);
    if (!mem) return { ok: false, error: "Audit not found" };
    memoryAuditPatch(auditId, { shareSlug: slug });
    memorySharePut(slug, auditId, mem.input, mem.result);
    const { getAppUrl } = await import("@/lib/env");
    return { ok: true, data: { slug, url: `${getAppUrl()}/share/${slug}` } };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not create share link" };
  }
}
