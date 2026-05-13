import type { AuditEngineResult, AuditInputPayload, ToolId } from "@/lib/audit/types";
import { toolLabel } from "@/lib/audit/pricing";

export type PublicSharePayload = {
  headline: string;
  monthlySavings: number;
  yearlySavings: number;
  confidence: string;
  recommendationCount: number;
  isAlreadyOptimized: boolean;
  toolLabels: string[];
  topRecommendations: Pick<
    AuditEngineResult["recommendations"][number],
    "title" | "estimatedMonthlySavings" | "reasoning"
  >[];
};

const memory = new Map<
  string,
  { auditId: string; payload: PublicSharePayload; full?: { input: AuditInputPayload; result: AuditEngineResult } }
>();

export function memorySharePut(
  slug: string,
  auditId: string,
  input: AuditInputPayload,
  result: AuditEngineResult
) {
  const payload: PublicSharePayload = {
    headline: result.headline,
    monthlySavings: result.totals.potentialMonthlySavings,
    yearlySavings: result.totals.potentialYearlySavings,
    confidence: result.confidence,
    recommendationCount: result.recommendations.length,
    isAlreadyOptimized: result.isAlreadyOptimized,
    toolLabels: input.lines.map((l) => toolLabel(l.toolId as ToolId)),
    topRecommendations: result.recommendations.slice(0, 3).map((r) => ({
      title: r.title,
      estimatedMonthlySavings: r.estimatedMonthlySavings,
      reasoning: r.reasoning,
    })),
  };
  memory.set(slug, { auditId, payload, full: { input, result } });
}

export function memoryShareGet(slug: string) {
  return memory.get(slug);
}
