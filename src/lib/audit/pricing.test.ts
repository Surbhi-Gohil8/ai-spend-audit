import { describe, expect, it } from "vitest";
import { benchmarkMonthlyForLine } from "@/lib/audit/pricing";

describe("benchmarkMonthlyForLine", () => {
  it("computes per-seat business tools", () => {
    expect(benchmarkMonthlyForLine("cursor", "business", 5, 999)).toBe(200);
  });

  it("returns reported for metered APIs", () => {
    expect(benchmarkMonthlyForLine("openai_api", "payg", 0, 1234)).toBe(1234);
  });
});
