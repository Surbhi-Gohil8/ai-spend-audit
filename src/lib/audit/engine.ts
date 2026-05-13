import type {
  AuditEngineResult,
  AuditInputPayload,
  AuditLineInput,
  AuditLineResult,
  AuditRecommendation,
  Confidence,
  ToolId,
} from "./types";
import {
  benchmarkMonthlyForLine,
  getPlan,
  getTool,
  toolLabel,
} from "./pricing";

const SAVINGS_CAP_RATIO = 0.85;
const MIN_MEANINGFUL_MONTHLY_SAVINGS = 25;
const OPTIMIZED_VARIANCE_THRESHOLD = 0.12;

function clampSavings(n: number) {
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function confidenceFromSignals(signals: number): Confidence {
  if (signals >= 4) return "high";
  if (signals >= 2) return "medium";
  return "low";
}

function alternativePlan(toolId: ToolId, currentPlanId: string): { planId: string; label: string } | null {
  const tool = getTool(toolId);
  if (!tool) return null;

  if (toolId === "cursor") {
    if (currentPlanId === "enterprise" || currentPlanId === "business") {
      return { planId: "pro", label: "Cursor Pro (flat)" };
    }
  }
  if (toolId === "github_copilot") {
    if (currentPlanId === "enterprise") {
      return { planId: "business", label: "Copilot Business" };
    }
    if (currentPlanId === "business") {
      return { planId: "individual", label: "Copilot Individual (where eligible)" };
    }
  }
  if (toolId === "claude") {
    if (currentPlanId === "enterprise" || currentPlanId === "team") {
      return { planId: "pro", label: "Claude Pro (per builder)" };
    }
    if (currentPlanId === "max") {
      return { planId: "pro", label: "Claude Pro" };
    }
  }
  if (toolId === "chatgpt") {
    if (currentPlanId === "enterprise" || currentPlanId === "team") {
      return { planId: "plus", label: "ChatGPT Plus (per power user)" };
    }
  }
  if (toolId === "windsurf") {
    if (currentPlanId === "enterprise" || currentPlanId === "teams") {
      return { planId: "pro", label: "Windsurf Pro" };
    }
  }
  if (toolId === "v0") {
    if (currentPlanId === "team") {
      return { planId: "pro", label: "v0 Pro" };
    }
  }
  return null;
}

function estimateSavingsForDowngrade(
  line: AuditLineInput,
  altPlanId: string
): number {
  const benchCurrent = benchmarkMonthlyForLine(
    line.toolId,
    line.planId,
    line.seats,
    line.monthlySpend
  );
  const benchAlt = benchmarkMonthlyForLine(
    line.toolId,
    altPlanId,
    line.seats,
    line.monthlySpend
  );
  const raw = line.monthlySpend - benchAlt;
  const vsBench = line.monthlySpend - benchCurrent;
  return clampSavings(Math.max(raw * 0.4, vsBench * 0.35));
}

export function runAuditEngine(input: AuditInputPayload): AuditEngineResult {
  const lines = input.lines.filter((l) => l.monthlySpend > 0 || getPlan(l.toolId, l.planId));
  const lineItems: AuditLineResult[] = [];
  const recommendations: AuditRecommendation[] = [];
  let signalScore = 0;

  for (const line of lines) {
    const plan = getPlan(line.toolId, line.planId);
    const benchmark = benchmarkMonthlyForLine(
      line.toolId,
      line.planId,
      line.seats,
      line.monthlySpend
    );
    const variance =
      benchmark > 0 ? (line.monthlySpend - benchmark) / benchmark : 0;
    const notes: string[] = [];

    if (plan?.isMeteredApi) {
      notes.push("Metered usage: benchmark tracks your reported spend.");
      if (line.monthlySpend > 800 && input.teamSize <= 15) {
        signalScore += 1;
        const save = clampSavings(line.monthlySpend * 0.12);
        recommendations.push({
          id: `api-review-${line.toolId}`,
          title: `${toolLabel(line.toolId)}: tighten model routing & caching`,
          currentSetup: `~${Math.round(line.monthlySpend)} USD/mo API spend with a ${input.teamSize}-person team.`,
          recommendedSetup:
            "Route default traffic to smaller models, add caching for repeat prompts, batch workloads, and add spend alerts per workspace.",
          estimatedMonthlySavings: save,
          reasoning:
            "Teams under mid-market size rarely need always-on frontier models for every request. Guardrails typically recover 10–20% without hurting velocity.",
          confidence: save > 400 ? "high" : "medium",
          toolId: line.toolId,
        });
      }
    }

    if (plan?.isEnterpriseTier && input.teamSize <= 8) {
      signalScore += 2;
      const alt = alternativePlan(line.toolId, line.planId);
      if (alt) {
        const est = Math.max(
          estimateSavingsForDowngrade(line, alt.planId),
          line.monthlySpend * 0.15
        );
        recommendations.push({
          id: `ent-${line.toolId}-${line.planId}`,
          title: `Revisit ${toolLabel(line.toolId)} tier vs. team size`,
          currentSetup: `${plan.label} for ~${input.teamSize} people (you reported ~$${Math.round(line.monthlySpend)}/mo).`,
          recommendedSetup: `${alt.label} unless you require enterprise controls this quarter.`,
          estimatedMonthlySavings: clampSavings(est),
          reasoning:
            "Enterprise tiers bundle compliance and controls you may not yet need. Early-stage teams often pay for surface area they will not operationalize for months.",
          confidence: input.teamSize <= 4 ? "high" : "medium",
          toolId: line.toolId,
        });
      }
    }

    if (!plan?.isMeteredApi && variance > 0.35 && line.monthlySpend >= 100) {
      signalScore += 1;
      notes.push("Reported spend sits meaningfully above public list pricing for this plan shape.");
      const save = clampSavings((line.monthlySpend - benchmark) * 0.55);
      if (save >= MIN_MEANINGFUL_MONTHLY_SAVINGS) {
        recommendations.push({
          id: `variance-${line.toolId}`,
          title: `${toolLabel(line.toolId)}: reconcile invoices vs. seats`,
          currentSetup: `About $${Math.round(line.monthlySpend)}/mo vs. ~$${Math.round(benchmark)}/mo benchmark at stated seats/plan.`,
          recommendedSetup:
            "Right-size inactive seats, remove duplicate tools with overlapping coverage, and consolidate billing ownership.",
          estimatedMonthlySavings: save,
          reasoning:
            "Large gaps usually come from unused licenses, parallel subscriptions, or legacy tiers—not from model quality.",
          confidence: variance > 0.6 ? "high" : "medium",
          toolId: line.toolId,
        });
      }
    }

    const alt = alternativePlan(line.toolId, line.planId);
    if (
      alt &&
      !plan?.isEnterpriseTier &&
      (line.planId === "business" || line.planId === "team" || line.planId === "teams") &&
      input.teamSize <= 6
    ) {
      signalScore += 1;
      const save = estimateSavingsForDowngrade(line, alt.planId);
      if (save >= MIN_MEANINGFUL_MONTHLY_SAVINGS * 0.6) {
        recommendations.push({
          id: `downshift-${line.toolId}`,
          title: `Consider ${alt.label} for ${toolLabel(line.toolId)}`,
          currentSetup: `${plan?.label ?? line.planId} with ${line.seats || input.teamSize} seats.`,
          recommendedSetup: alt.label,
          estimatedMonthlySavings: clampSavings(save),
          reasoning:
            "Small engineering pods rarely need multi-seat admin features on day one. You can upgrade when compliance or SSO becomes a hard requirement.",
          confidence: "medium",
          toolId: line.toolId,
        });
      }
    }

    lineItems.push({
      toolId: line.toolId,
      planId: line.planId,
      seats: line.seats,
      reportedMonthlySpend: line.monthlySpend,
      benchmarkMonthlySpend: benchmark,
      varianceVsBenchmark: variance,
      notes,
    });
  }

  // Dedupe recommendations by id
  const dedup = new Map<string, AuditRecommendation>();
  for (const r of recommendations) {
    const existing = dedup.get(r.id);
    if (!existing || existing.estimatedMonthlySavings < r.estimatedMonthlySavings) {
      dedup.set(r.id, r);
    }
  }
  const mergedRecs = [...dedup.values()];

  const reportedMonthly = lineItems.reduce((s, l) => s + l.reportedMonthlySpend, 0);
  const benchmarkMonthly = lineItems.reduce((s, l) => s + l.benchmarkMonthlySpend, 0);

  let potentialMonthlySavings = mergedRecs.reduce(
    (s, r) => s + r.estimatedMonthlySavings,
    0
  );
  potentialMonthlySavings = Math.min(
    potentialMonthlySavings,
    reportedMonthly * SAVINGS_CAP_RATIO
  );
  potentialMonthlySavings = clampSavings(potentialMonthlySavings);

  const avgVariance =
    lineItems.length > 0
      ? lineItems.reduce((s, l) => s + Math.abs(l.varianceVsBenchmark), 0) /
        lineItems.length
      : 0;

  const isAlreadyOptimized =
    potentialMonthlySavings < MIN_MEANINGFUL_MONTHLY_SAVINGS &&
    avgVariance < OPTIMIZED_VARIANCE_THRESHOLD;

  if (isAlreadyOptimized) {
    potentialMonthlySavings = 0;
  }

  const potentialYearlySavings = potentialMonthlySavings * 12;
  const confidence = confidenceFromSignals(signalScore + mergedRecs.length);

  const headline = isAlreadyOptimized
    ? "Your stack already appears reasonably optimized."
    : `We see roughly ${Math.round(potentialMonthlySavings)} USD/mo in realistic optimization headroom.`;

  return {
    lineItems,
    recommendations: mergedRecs.sort(
      (a, b) => b.estimatedMonthlySavings - a.estimatedMonthlySavings
    ),
    totals: {
      reportedMonthly,
      benchmarkMonthly,
      potentialMonthlySavings,
      potentialYearlySavings,
    },
    confidence,
    headline,
    isAlreadyOptimized,
  };
}
