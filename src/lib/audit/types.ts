export type ToolId =
  | "cursor"
  | "github_copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf"
  | "v0";

export type Confidence = "low" | "medium" | "high";

export type UseCaseCategory =
  | "product_engineering"
  | "growth_marketing"
  | "data_science"
  | "executive_ops"
  | "agency_studio"
  | "other";

export interface AuditLineInput {
  toolId: ToolId;
  planId: string;
  seats: number;
  monthlySpend: number;
}

export interface AuditInputPayload {
  teamSize: number;
  useCase: UseCaseCategory | string;
  lines: AuditLineInput[];
}

export interface AuditLineResult {
  toolId: ToolId;
  planId: string;
  seats: number;
  reportedMonthlySpend: number;
  benchmarkMonthlySpend: number;
  varianceVsBenchmark: number;
  notes: string[];
}

export interface AuditRecommendation {
  id: string;
  title: string;
  currentSetup: string;
  recommendedSetup: string;
  estimatedMonthlySavings: number;
  reasoning: string;
  confidence: Confidence;
  toolId?: ToolId;
}

export interface AuditEngineResult {
  lineItems: AuditLineResult[];
  recommendations: AuditRecommendation[];
  totals: {
    reportedMonthly: number;
    benchmarkMonthly: number;
    potentialMonthlySavings: number;
    potentialYearlySavings: number;
  };
  confidence: Confidence;
  headline: string;
  isAlreadyOptimized: boolean;
}
