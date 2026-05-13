import { ImageResponse } from "next/og";
import { loadShareBySlug } from "@/lib/audit/load-audit";

export const alt = "Credex shared AI audit";
export const size = { width: 1200, height: 630 };

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const share = await loadShareBySlug(slug);

  const title = share?.publicPayload.headline ?? "Credex — AI Spend Audit";
  const sub = share
    ? `${share.publicPayload.isAlreadyOptimized ? "Lean stack" : "Optimization signal"} · ${share.publicPayload.confidence} confidence`
    : "Founder-grade AI cost intelligence";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "linear-gradient(135deg, #05060a, #0b1220 45%, #071b1f)",
          color: "white",
          fontFamily: "ui-sans-serif, system-ui",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                letterSpacing: "-0.04em",
              }}
            >
              CX
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 22, fontWeight: 600 }}>Credex</span>
              <span style={{ fontSize: 14, color: "rgba(255,255,255,0.65)" }}>AI spend audit</span>
            </div>
          </div>
          <span style={{ fontSize: 14, letterSpacing: "0.25em", textTransform: "uppercase", color: "#7cfbf2" }}>
            Share preview
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 980 }}>
          <div
            style={{
              fontSize: 52,
              lineHeight: 1.05,
              fontWeight: 600,
              letterSpacing: "-0.03em",
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 22, color: "rgba(255,255,255,0.72)", maxWidth: 900 }}>{sub}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ fontSize: 16, color: "rgba(255,255,255,0.55)" }}>
            Deterministic benchmarks · Groq narrative on full audit
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: "#7cfbf2" }}>credex.ai</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
