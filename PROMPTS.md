# Prompts (Groq)

## Role

Groq generates a **~100-word founder-style summary** after the audit engine has already computed recommendations and savings. It must **not** invent new dollar figures.

## System prompt (summary)

Defined in `src/lib/ai/groq-summary.ts` (paraphrased here for docs):

- Persona: **Credex**, AI infrastructure finance copilot for founders.  
- Output: concise executive summary (~100 words).  
- Tone: sharp COO, not marketing.  
- Constraints: treat deterministic JSON as directional; praise discipline if savings are low; **no new dollar amounts** beyond what the JSON implies; no emojis.

## User payload

A **JSON digest** containing: headline, totals, confidence, `isAlreadyOptimized`, trimmed recommendations (title, savings, reasoning), team size, use case string.

## Models (fallback order)

Implementation tries, in order: `llama-3.3-70b-versatile`, `llama-3.1-8b-instant`, `mixtral-8x7b-32768`. On total failure or missing API key, `buildTemplateSummary()` returns a deterministic paragraph.

## Testing prompts

See `src/lib/ai/groq-summary.test.ts` for contract tests around fallback behavior.
