"use client";

import { motion } from "framer-motion";
import { Check, Download, Mail, Share2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { createShareAction, ensureAiSummaryAction } from "@/actions/audit";
import { submitLeadAction } from "@/actions/lead";
import type { LoadedAudit } from "@/lib/audit/load-audit";
import { toolLabel } from "@/lib/audit/pricing";
import type { ToolId } from "@/lib/audit/types";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

function confidenceToProgress(c: string) {
  if (c === "high") return 92;
  if (c === "medium") return 68;
  return 44;
}

export function ResultsClient({ initial }: { initial: LoadedAudit }) {
  const [summary, setSummary] = useState(initial.aiSummary ?? "");
  const [summaryMeta, setSummaryMeta] = useState<{ model: string; source: string } | null>(
    initial.aiSummary ? { model: "saved", source: "cached" } : null
  );
  const [shareUrl, setShareUrl] = useState<string | null>(initial.shareUrl ?? null);
  const [busy, setBusy] = useState<"ai" | "share" | "lead" | null>(null);

  const savingsMonthly = initial.result.totals.potentialMonthlySavings;
  const savingsYearly = initial.result.totals.potentialYearlySavings;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (initial.aiSummary) return;
      setBusy("ai");
      const res = await ensureAiSummaryAction(initial.id);
      setBusy(null);
      if (cancelled) return;
      if (res.ok) {
        setSummary(res.data.summary);
        setSummaryMeta({ model: res.data.model, source: res.data.source });
      } else {
        toast.message("Summary will use offline template", { description: res.error });
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [initial.aiSummary, initial.id]);

  const comparison = useMemo(() => {
    const reported = initial.result.totals.reportedMonthly;
    const bench = initial.result.totals.benchmarkMonthly;
    const pct = reported > 0 ? Math.min(100, Math.round((bench / reported) * 100)) : 0;
    return { reported, bench, pct };
  }, [initial.result.totals]);

  async function onShare() {
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Public link copied");
      return;
    }
    setBusy("share");
    const res = await createShareAction(initial.id);
    setBusy(null);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setShareUrl(res.data.url);
    await navigator.clipboard.writeText(res.data.url);
    toast.success("Public link copied");
  }

  function onExport() {
    const blob = new Blob([JSON.stringify({ id: initial.id, input: initial.input, result: initial.result }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `credex-audit-${initial.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Exported JSON");
  }

  async function onLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy("lead");
    const res = await submitLeadAction({
      email: fd.get("email"),
      companyName: fd.get("companyName"),
      role: fd.get("role"),
      teamSize: fd.get("teamSize"),
      auditId: initial.id,
      website: fd.get("website"),
    });
    setBusy(null);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Saved — check your inbox");
    (e.target as HTMLFormElement).reset();
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] as const }}
        className="glass relative overflow-hidden rounded-[32px] px-8 py-10 md:px-12 md:py-12"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/15 via-transparent to-indigo-500/25" />
        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-4">
            <Badge variant={initial.result.isAlreadyOptimized ? "muted" : "success"}>
              {initial.result.isAlreadyOptimized ? "Lean stack" : "Optimization signal"}
            </Badge>
            <h1 className="font-display text-4xl text-white md:text-5xl">{initial.result.headline}</h1>
            <p className="text-[var(--muted)]">
              Reported monthly AI spend across modeled lines:{" "}
              <span className="text-white">{formatCurrency(initial.result.totals.reportedMonthly)}</span>. Benchmark
              band: <span className="text-white">{formatCurrency(initial.result.totals.benchmarkMonthly)}</span>.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Modeled monthly savings</p>
              <p className="mt-2 font-display text-4xl text-white">{formatCurrency(savingsMonthly)}</p>
              <p className="text-sm text-[var(--muted)]">~{formatCurrency(savingsYearly)} / yr if sustained</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Audit confidence</p>
              <p className="mt-2 text-sm capitalize text-white">{initial.result.confidence}</p>
              <Progress className="mt-3" value={confidenceToProgress(initial.result.confidence)} />
            </div>
          </div>
        </div>
      </motion.section>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="glass">
          <CardHeader>
            <div className="flex items-center gap-2 text-[var(--accent)]">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs uppercase tracking-[0.2em]">AI insight (Groq)</span>
            </div>
            <CardTitle>Founder summary</CardTitle>
            <CardDescription>
              Narrative only—math lives in the recommendation cards. {summaryMeta && `Model: ${summaryMeta.model}`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm leading-relaxed text-[var(--muted)]">
              {summary || (busy === "ai" ? "Composing summary…" : "Summary unavailable.")}
            </div>
            {summaryMeta?.source === "template" && (
              <p className="text-xs text-[var(--muted)]">Groq unavailable — showing deterministic template summary.</p>
            )}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Benchmark vs. reported</CardTitle>
            <CardDescription>Visualizes how far your self-reported stack sits from list-price heuristics.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-end justify-between text-sm">
              <div>
                <p className="text-[var(--muted)]">Benchmark / reported</p>
                <p className="text-2xl text-white">{comparison.pct}%</p>
              </div>
              <p className="max-w-[220px] text-right text-xs text-[var(--muted)]">
                Not a target—just a directional ratio using the plans and seats you entered.
              </p>
            </div>
            <Progress value={comparison.pct} />
            <Separator />
            <div className="grid grid-cols-2 gap-3 text-xs text-[var(--muted)]">
              <div className="rounded-2xl border border-white/10 p-3">
                <p className="uppercase tracking-wide">Reported</p>
                <p className="mt-2 text-base text-white">{formatCurrency(comparison.reported)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 p-3">
                <p className="uppercase tracking-wide">Benchmark</p>
                <p className="mt-2 text-base text-white">{formatCurrency(comparison.bench)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <section className="mt-10 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-white">Recommendations</h2>
            <p className="text-sm text-[var(--muted)]">Each item is deterministic and auditable.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={onExport}>
              <Download className="h-4 w-4" /> Export JSON
            </Button>
            <Button onClick={onShare} disabled={busy === "share"}>
              <Share2 className="h-4 w-4" /> {shareUrl ? "Copy share link" : "Create share link"}
            </Button>
          </div>
        </div>

        {initial.result.recommendations.length === 0 ? (
          <Card className="glass">
            <CardContent className="py-10 text-center text-sm text-[var(--muted)]">
              No material recommendations surfaced—nice work keeping the stack honest.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {initial.result.recommendations.map((r) => (
              <Card key={r.id} className="glass">
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-lg">{r.title}</CardTitle>
                    <Badge variant="accent">{formatCurrency(r.estimatedMonthlySavings)}/mo</Badge>
                  </div>
                  <CardDescription className="text-xs uppercase tracking-wide">
                    Confidence: {r.confidence}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-[var(--muted)]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Current</p>
                    <p>{r.currentSetup}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Recommended</p>
                    <p>{r.recommendedSetup}</p>
                  </div>
                  <Separator />
                  <p>{r.reasoning}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <Card className="glass">
          <CardHeader>
            <CardTitle>Optimization breakdown</CardTitle>
            <CardDescription>Line-level notes from the audit engine.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {initial.result.lineItems.map((l, idx) => (
              <div key={`${l.toolId}-${l.planId}-${idx}`} className="rounded-2xl border border-white/10 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">
                    {toolLabel(l.toolId as ToolId)} · {l.planId}
                  </p>
                  <span className="text-xs text-[var(--muted)]">
                    {(l.varianceVsBenchmark * 100).toFixed(0)}% vs benchmark
                  </span>
                </div>
                <p className="mt-2 text-[var(--muted)]">
                  Spend {formatCurrency(l.reportedMonthlySpend)} vs benchmark {formatCurrency(l.benchmarkMonthlySpend)}
                </p>
                {l.notes.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-[var(--muted)]">
                    {l.notes.map((n) => (
                      <li key={n} className="flex gap-2">
                        <Check className="mt-0.5 h-3 w-3 text-emerald-300" />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Get the Credex memo + credits consult</CardTitle>
            <CardDescription>
              Value first, inbox second. We will only use this to follow up on procurement—not spam sequences.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={onLead}>
              <input
                tabIndex={-1}
                autoComplete="off"
                name="website"
                className="hidden"
                aria-hidden="true"
              />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email">Work email</Label>
                  <Input id="email" name="email" type="email" required placeholder="you@company.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company</Label>
                  <Input id="companyName" name="companyName" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input id="role" name="role" required placeholder="Founder, CFO, Eng lead…" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="teamSize">Team size (for context)</Label>
                  <Input id="teamSize" name="teamSize" type="number" defaultValue={initial.input.teamSize} required />
                </div>
              </div>
              <Button type="submit" disabled={busy === "lead"}>
                <Mail className="h-4 w-4" /> Save + email me the report
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <Card className="glass mt-10 border-[var(--accent)]/20">
        <CardContent className="flex flex-col gap-4 py-8 text-center md:flex-row md:items-center md:justify-between md:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">Credex</p>
            <p className="mt-2 font-display text-xl text-white">Negotiated AI credits and renewal leverage</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Bring this audit—we will pressure-test vendors with receipts, not vibes.</p>
          </div>
          <Button asChild variant="secondary">
            <a href="mailto:hello@credex.ai?subject=Credex%20AI%20spend%20consultation">Book consultation</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
