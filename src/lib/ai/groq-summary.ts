import Groq from "groq-sdk";
import { env } from "@/lib/env";
import type { AuditEngineResult, AuditInputPayload } from "@/lib/audit/types";

const MODEL_ORDER = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"] as const;

export function buildTemplateSummary(
  input: AuditInputPayload,
  result: AuditEngineResult
): string {
  const top = result.recommendations.slice(0, 2);
  const recs =
    top.length === 0
      ? "No major structural waste signals surfaced for the inputs provided."
      : top
          .map(
            (r) =>
              `${r.title}: shift from "${r.currentSetup}" toward "${r.recommendedSetup}" (est. ~$${Math.round(r.estimatedMonthlySavings)}/mo).`
          )
          .join(" ");

  return (
    `You are running a ${input.teamSize}-person team with ${input.lines.length} tracked AI line items. ` +
    `${result.headline} ` +
    `Confidence in these heuristics is ${result.confidence}. ` +
    recs +
    ` Revisit billing monthly—most savings come from seat hygiene and routing policy, not model choice alone.`
  );
}

export async function generateGroqAuditSummary(
  input: AuditInputPayload,
  result: AuditEngineResult
): Promise<{ text: string; model: string; source: "groq" | "template" }> {
  const fallback = buildTemplateSummary(input, result);

  if (!env.GROQ_API_KEY) {
    return { text: fallback, model: "template", source: "template" };
  }

  const client = new Groq({ apiKey: env.GROQ_API_KEY });
  const deterministicDigest = JSON.stringify({
    headline: result.headline,
    totals: result.totals,
    confidence: result.confidence,
    isAlreadyOptimized: result.isAlreadyOptimized,
    recommendations: result.recommendations.map((r) => ({
      title: r.title,
      estimatedMonthlySavings: r.estimatedMonthlySavings,
      reasoning: r.reasoning,
    })),
    teamSize: input.teamSize,
    useCase: input.useCase,
  });

  const system = `You are Credex, an AI infrastructure finance copilot for founders.
Write a concise (~100 words) executive summary of the audit below.
Rules:
- Sound like a sharp COO, not marketing copy.
- Reference the deterministic numbers as directional, not guarantees.
- If savings are low or zero, praise discipline and suggest monitoring.
- Do NOT invent new dollar figures beyond what is implied in the JSON.
- No emojis.`;

  for (const model of MODEL_ORDER) {
    try {
      const completion = await client.chat.completions.create({
        model,
        temperature: 0.35,
        max_tokens: 220,
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: `Deterministic audit digest (JSON):\n${deterministicDigest}\n\nWrite the summary.`,
          },
        ],
      });
      const text = completion.choices[0]?.message?.content?.trim();
      if (text && text.length > 40) {
        return { text, model, source: "groq" };
      }
    } catch {
      // try next model
    }
  }

  return { text: fallback, model: "template", source: "template" };
}
