import { Resend } from "resend";
import { env, getAppUrl } from "@/lib/env";

export async function sendLeadConfirmationEmail(opts: {
  to: string;
  companyName: string;
  auditUrl: string;
}) {
  if (!env.RESEND_API_KEY) return { ok: false as const, reason: "missing_api_key" };
  const from = env.RESEND_FROM_EMAIL;
  if (!from || !from.includes("@")) {
    return { ok: false as const, reason: "missing_from" };
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const app = getAppUrl();

  await resend.emails.send({
    from,
    to: opts.to,
    subject: "Your Credex AI spend audit is saved",
    html: `
      <div style="font-family: ui-sans-serif, system-ui; line-height:1.6; color:#0b1220;">
        <p>Hi ${escapeHtml(opts.companyName)} team,</p>
        <p>Thanks for trusting Credex with a first-pass read on your AI stack economics.</p>
        <p><a href="${opts.auditUrl}">Open your audit</a> · <a href="${app}">Learn about discounted AI credits</a></p>
        <p style="color:#5c6575;font-size:13px;">This note confirms we received your details. Reply with invoices if you want a deeper pass.</p>
      </div>
    `,
  });

  return { ok: true as const };
}

function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
