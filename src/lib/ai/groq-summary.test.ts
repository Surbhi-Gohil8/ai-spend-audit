import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { buildTemplateSummary, generateGroqAuditSummary } from "@/lib/ai/groq-summary";
import { runAuditEngine } from "@/lib/audit/engine";

vi.mock("@/lib/env", () => ({
  env: { GROQ_API_KEY: undefined, MONGODB_URI: undefined },
  getAppUrl: () => "http://localhost:3000",
}));

describe("Groq summary fallback", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("buildTemplateSummary references deterministic headline", () => {
    const input = {
      teamSize: 5,
      useCase: "product_engineering",
      lines: [{ toolId: "cursor" as const, planId: "pro", seats: 5, monthlySpend: 100 }],
    };
    const result = runAuditEngine(input);
    const text = buildTemplateSummary(input, result);
    expect(text).toContain(result.headline);
    expect(text.length).toBeGreaterThan(80);
  });

  it("generateGroqAuditSummary uses template when API key missing", async () => {
    const input = {
      teamSize: 3,
      useCase: "product_engineering",
      lines: [{ toolId: "cursor" as const, planId: "business", seats: 3, monthlySpend: 600 }],
    };
    const result = runAuditEngine(input);
    const out = await generateGroqAuditSummary(input, result);
    expect(out.source).toBe("template");
    expect(out.model).toBe("template");
  });
});
