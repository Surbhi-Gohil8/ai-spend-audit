import { z } from "zod";
import type { ToolId } from "@/lib/audit/types";

export const toolIdSchema = z.enum([
  "cursor",
  "github_copilot",
  "claude",
  "chatgpt",
  "anthropic_api",
  "openai_api",
  "gemini",
  "windsurf",
  "v0",
]) satisfies z.ZodType<ToolId>;

export const auditLineSchema = z.object({
  toolId: toolIdSchema,
  planId: z.string().min(1),
  seats: z.coerce.number().int().min(0).max(50000),
  monthlySpend: z.coerce.number().min(0).max(5_000_000),
});

export const auditFormSchema = z.object({
  teamSize: z.coerce.number().int().min(1).max(50000),
  useCase: z.string().min(2).max(200),
  lines: z.array(auditLineSchema).min(1).max(24),
  clientSessionId: z.string().max(120).optional(),
});

export type AuditFormValues = z.infer<typeof auditFormSchema>;

export const leadFormSchema = z.object({
  email: z.string().email(),
  companyName: z.string().min(1).max(120),
  role: z.string().min(1).max(80),
  teamSize: z.coerce.number().int().min(1).max(50000),
  auditId: z.string().min(8).max(64),
  website: z.string().max(200).optional(), // honeypot
});

export type LeadFormValues = z.infer<typeof leadFormSchema>;
