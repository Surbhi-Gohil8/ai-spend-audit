import type { ToolId } from "./types";

export interface PlanDefinition {
  id: string;
  label: string;
  /** Per-seat USD / month when applicable */
  pricePerSeatMonthly?: number;
  /** Flat USD / month (e.g. individual dev tools) */
  flatMonthly?: number;
  /** Treat as enterprise / negotiated tier */
  isEnterpriseTier?: boolean;
  /** API-style metered category */
  isMeteredApi?: boolean;
}

export interface ToolDefinition {
  id: ToolId;
  name: string;
  category: "ide" | "assistant" | "api" | "design";
  plans: PlanDefinition[];
}

export const TOOL_CATALOG: ToolDefinition[] = [
  {
    id: "cursor",
    name: "Cursor",
    category: "ide",
    plans: [
      { id: "hobby", label: "Hobby", flatMonthly: 0 },
      { id: "pro", label: "Pro", flatMonthly: 20 },
      { id: "business", label: "Business", pricePerSeatMonthly: 40 },
      { id: "enterprise", label: "Enterprise", isEnterpriseTier: true, pricePerSeatMonthly: 60 },
    ],
  },
  {
    id: "github_copilot",
    name: "GitHub Copilot",
    category: "ide",
    plans: [
      { id: "individual", label: "Individual", flatMonthly: 10 },
      { id: "business", label: "Business", pricePerSeatMonthly: 19 },
      { id: "enterprise", label: "Enterprise", pricePerSeatMonthly: 39, isEnterpriseTier: true },
    ],
  },
  {
    id: "claude",
    name: "Claude (consumer / team)",
    category: "assistant",
    plans: [
      { id: "free", label: "Free", flatMonthly: 0 },
      { id: "pro", label: "Pro", flatMonthly: 20 },
      { id: "max", label: "Max", flatMonthly: 100 },
      { id: "team", label: "Team", pricePerSeatMonthly: 30 },
      { id: "enterprise", label: "Enterprise", isEnterpriseTier: true, pricePerSeatMonthly: 45 },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    category: "assistant",
    plans: [
      { id: "free", label: "Free", flatMonthly: 0 },
      { id: "plus", label: "Plus", flatMonthly: 20 },
      { id: "team", label: "Team", pricePerSeatMonthly: 25 },
      { id: "enterprise", label: "Enterprise", isEnterpriseTier: true, pricePerSeatMonthly: 45 },
    ],
  },
  {
    id: "anthropic_api",
    name: "Anthropic API",
    category: "api",
    plans: [
      { id: "payg", label: "Pay-as-you-go", isMeteredApi: true, flatMonthly: 0 },
      { id: "committed", label: "Committed use", isMeteredApi: true, flatMonthly: 0 },
    ],
  },
  {
    id: "openai_api",
    name: "OpenAI API",
    category: "api",
    plans: [
      { id: "payg", label: "Pay-as-you-go", isMeteredApi: true, flatMonthly: 0 },
      { id: "scale", label: "Scale / committed", isMeteredApi: true, flatMonthly: 0 },
    ],
  },
  {
    id: "gemini",
    name: "Gemini (Google AI)",
    category: "assistant",
    plans: [
      { id: "free", label: "Free", flatMonthly: 0 },
      { id: "google_ai_pro", label: "Google AI Pro", flatMonthly: 20 },
      { id: "ultra", label: "Ultra / Workspace", flatMonthly: 250 },
      { id: "api", label: "API usage", isMeteredApi: true, flatMonthly: 0 },
    ],
  },
  {
    id: "windsurf",
    name: "Windsurf",
    category: "ide",
    plans: [
      { id: "pro", label: "Pro", flatMonthly: 15 },
      { id: "teams", label: "Teams", pricePerSeatMonthly: 30 },
      { id: "enterprise", label: "Enterprise", isEnterpriseTier: true, pricePerSeatMonthly: 45 },
    ],
  },
  {
    id: "v0",
    name: "v0 by Vercel",
    category: "design",
    plans: [
      { id: "hobby", label: "Hobby", flatMonthly: 0 },
      { id: "pro", label: "Pro", flatMonthly: 20 },
      { id: "team", label: "Team", pricePerSeatMonthly: 30 },
    ],
  },
];

const toolMap = new Map<ToolId, ToolDefinition>(
  TOOL_CATALOG.map((t) => [t.id, t])
);

export function getTool(toolId: ToolId): ToolDefinition | undefined {
  return toolMap.get(toolId);
}

export function getPlan(toolId: ToolId, planId: string): PlanDefinition | undefined {
  return getTool(toolId)?.plans.find((p) => p.id === planId);
}

/**
 * Deterministic benchmark monthly spend for a line item.
 * Metered APIs: use soft heuristic from reported spend (cannot infer usage).
 */
export function benchmarkMonthlyForLine(
  toolId: ToolId,
  planId: string,
  seats: number,
  reportedMonthly: number
): number {
  const plan = getPlan(toolId, planId);
  if (!plan) return reportedMonthly;

  if (plan.isMeteredApi) {
    // Assume reported is actual; benchmark equals reported unless rules adjust
    return Math.max(0, reportedMonthly);
  }

  if (plan.isEnterpriseTier) {
    const s = Math.max(1, seats || 1);
    const base = plan.pricePerSeatMonthly ?? 50;
    return base * s;
  }

  if (plan.pricePerSeatMonthly != null) {
    const s = Math.max(1, seats || 1);
    return plan.pricePerSeatMonthly * s;
  }

  if (plan.flatMonthly != null) {
    return plan.flatMonthly;
  }

  return reportedMonthly;
}

export function toolLabel(toolId: ToolId): string {
  return getTool(toolId)?.name ?? toolId;
}
