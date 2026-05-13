import { describe, expect, it } from "vitest";
import { runAuditEngine } from "@/lib/audit/engine";

describe("runAuditEngine", () => {
  it("caps fantasy savings for oversized enterprise stacks", () => {
    const res = runAuditEngine({
      teamSize: 4,
      useCase: "product_engineering",
      lines: [
        { toolId: "cursor", planId: "enterprise", seats: 4, monthlySpend: 4000 },
        { toolId: "chatgpt", planId: "enterprise", seats: 4, monthlySpend: 5000 },
      ],
    });
    expect(res.totals.potentialMonthlySavings).toBeLessThanOrEqual(res.totals.reportedMonthly * 0.86);
    expect(res.recommendations.length).toBeGreaterThan(0);
  });

  it("returns honest headline when stack is already tight", () => {
    const res = runAuditEngine({
      teamSize: 12,
      useCase: "product_engineering",
      lines: [{ toolId: "cursor", planId: "pro", seats: 1, monthlySpend: 20 }],
    });
    expect(res.isAlreadyOptimized).toBe(true);
    expect(res.totals.potentialMonthlySavings).toBe(0);
    expect(res.headline.toLowerCase()).toContain("optimized");
  });

  it("flags high API spend for small teams", () => {
    const res = runAuditEngine({
      teamSize: 10,
      useCase: "data_science",
      lines: [{ toolId: "openai_api", planId: "payg", seats: 0, monthlySpend: 5000 }],
    });
    const apiRec = res.recommendations.find((r) => r.id.startsWith("api-review"));
    expect(apiRec).toBeTruthy();
  });
});
