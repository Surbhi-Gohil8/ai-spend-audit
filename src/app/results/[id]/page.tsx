import { ResultsClient } from "@/components/results/results-client";
import { loadAuditById } from "@/lib/audit/load-audit";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const audit = await loadAuditById(id);
  if (!audit) return { title: "Audit" };
  return {
    title: "Your AI spend audit",
    description: audit.result.headline,
    openGraph: {
      title: "Credex — AI spend audit",
      description: audit.result.headline,
    },
    twitter: {
      card: "summary_large_image",
      title: "Credex — AI spend audit",
      description: audit.result.headline,
    },
  };
}

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audit = await loadAuditById(id);
  if (!audit) notFound();
  return <ResultsClient initial={audit} />;
}
