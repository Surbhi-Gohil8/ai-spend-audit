import { loadShareBySlug } from "@/lib/audit/load-audit";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const share = await loadShareBySlug(slug);
  if (!share) return { title: "Shared audit" };
  const title = share.publicPayload.isAlreadyOptimized
    ? "This AI stack looks disciplined"
    : `~${formatCurrency(share.publicPayload.monthlySavings)}/mo modeled savings`;
  return {
    title,
    description: share.publicPayload.headline,
    openGraph: {
      title: "Credex — Shared AI audit",
      description: share.publicPayload.headline,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "Credex — Shared AI audit",
      description: share.publicPayload.headline,
    },
  };
}

export default async function SharePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const share = await loadShareBySlug(slug);
  if (!share) notFound();

  const p = share.publicPayload;

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Badge variant="accent">Public Credex audit</Badge>
        <Button asChild variant="secondary" size="sm">
          <Link href="/audit">Run your own</Link>
        </Button>
      </div>

      <div className="glass relative overflow-hidden rounded-[32px] px-8 py-10 md:px-12 md:py-12">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-transparent to-cyan-300/15" />
        <div className="relative space-y-4">
          <h1 className="font-display text-4xl text-white md:text-5xl">{p.headline}</h1>
          <p className="text-sm uppercase tracking-[0.25em] text-[var(--muted)]">
            {p.toolLabels.join(" · ")}
          </p>
          <div className="grid gap-4 pt-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Monthly</p>
              <p className="mt-2 font-display text-3xl text-white">{formatCurrency(p.monthlySavings)}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Annualized</p>
              <p className="mt-2 font-display text-3xl text-white">{formatCurrency(p.yearlySavings)}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-black/30 p-4">
              <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Confidence</p>
              <p className="mt-2 font-display text-3xl capitalize text-white">{p.confidence}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Card className="glass md:col-span-3">
          <CardHeader>
            <CardTitle>Snapshot</CardTitle>
            <CardDescription>
              {p.recommendationCount} modeled recommendations ·{" "}
              {p.isAlreadyOptimized ? "Stack reads efficient." : "Headroom worth a finance conversation."}
            </CardDescription>
          </CardHeader>
        </Card>
        {(p.topRecommendations ?? []).map((r, idx) => (
          <Card key={`${r.title}-${idx}`} className="glass">
            <CardHeader>
              <CardTitle className="text-base">{r.title}</CardTitle>
              <CardDescription>{formatCurrency(r.estimatedMonthlySavings)} / mo</CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-[var(--muted)]">{r.reasoning}</CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center">
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/audit">Run a private audit</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href="mailto:hello@credex.ai?subject=Credex%20consultation">Book consultation</a>
          </Button>
        </div>
        <p className="mt-4 text-xs text-[var(--muted)]">
          Public links intentionally omit team size and free-text inputs. Numbers are modeled, not invoices.
        </p>
      </div>
    </div>
  );
}
