"use server";

import { headers } from "next/headers";
import { connectDb, isDbConfigured } from "@/lib/db/connect";
import { sendLeadConfirmationEmail } from "@/lib/email/send-lead-confirm";
import { getAppUrl } from "@/lib/env";
import { assertLeadRateLimit, hashIp } from "@/lib/security/rate-limit";
import { leadFormSchema } from "@/lib/validation/audit-form";
import { AuditModel } from "@/models/Audit";
import { LeadModel } from "@/models/Lead";
import { AnalyticsEventModel } from "@/models/AnalyticsEvent";
import type { ActionResult } from "./audit";

export async function submitLeadAction(
  raw: unknown
): Promise<ActionResult<{ id: string }>> {
  const parsed = leadFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Please check your details." };
  }
  if (parsed.data.website) {
    return { ok: true, data: { id: "ignored" } };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip");
  const ipHash = hashIp(ip ?? null);
  const ua = h.get("user-agent") ?? "";

  try {
    await assertLeadRateLimit(ipHash);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Rate limited" };
  }

  try {
    if (isDbConfigured()) {
      await connectDb();
      const audit = await AuditModel.findById(parsed.data.auditId);
      if (!audit) return { ok: false, error: "Audit not found" };

      const lead = await LeadModel.create({
        email: parsed.data.email,
        companyName: parsed.data.companyName,
        role: parsed.data.role,
        teamSize: parsed.data.teamSize,
        auditId: audit._id,
        ipHash,
        userAgent: ua,
        honeypot: parsed.data.website ?? "",
      });

      const auditUrl = `${getAppUrl()}/results/${audit._id.toString()}`;
      const email = await sendLeadConfirmationEmail({
        to: parsed.data.email,
        companyName: parsed.data.companyName,
        auditUrl,
      });
      if (email.ok) {
        lead.emailSentAt = new Date();
        await lead.save();
      }

      await AnalyticsEventModel.create({
        type: "lead_submitted",
        sessionId: audit.clientSessionId,
        metadata: { auditId: String(audit._id) },
      });

      return { ok: true, data: { id: String(lead._id) } };
    }

    return {
      ok: false,
      error: "Lead capture requires MongoDB in production. Add MONGODB_URI.",
    };
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Could not save lead" };
  }
}
