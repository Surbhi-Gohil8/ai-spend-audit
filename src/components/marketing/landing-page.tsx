"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, LineChart, Shield, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const fade = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

export function LandingPage() {
  return (
    <div className="relative">
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-24">
        <motion.div {...fade} className="max-w-3xl space-y-8">
          <Badge variant="accent" className="tracking-[0.2em]">
            Credex · AI finance layer
          </Badge>
          <h1 className="font-display text-4xl leading-[1.05] text-white md:text-6xl">
            The calmest way to <span className="text-gradient">audit AI spend</span> before it audits you.
          </h1>
          <p className="max-w-2xl text-lg text-[var(--muted)] md:text-xl">
            Credex is “Mint for AI infrastructure.” Drop in your stack—Cursor, Copilot, Claude, ChatGPT, Gemini,
            API bills—and get defensible savings, not vibes.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/audit">
                Run a free audit <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="#preview">See sample output</Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-[var(--muted)]">
            <p className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[var(--accent)]" /> No login. No dashboard debt.
            </p>
            <p className="flex items-center gap-2">
              <LineChart className="h-4 w-4 text-[var(--accent)]" /> Deterministic math, AI for narrative only.
            </p>
          </div>
        </motion.div>

        <motion.div
          {...fade}
          transition={{ ...fade.transition, delay: 0.08 }}
          className="mt-16 grid gap-6 lg:grid-cols-3"
        >
          {[
            {
              title: "Benchmarks that finance trusts",
              body: "Every recommendation pairs current vs. proposed state with estimated savings and explicit reasoning.",
            },
            {
              title: "Honest when you are winning",
              body: "If your stack is already lean, we say so. Credex is built for credibility, not manufactured deltas.",
            },
            {
              title: "Shareable by design",
              body: "Public links strip operational noise, keep the story crisp, and look sharp in screenshots.",
            },
          ].map((c) => (
            <Card key={c.title} className="glass">
              <CardHeader>
                <CardTitle className="text-xl">{c.title}</CardTitle>
                <CardDescription className="text-base leading-relaxed">{c.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </motion.div>
      </section>

      <section id="product" className="border-y border-white/5 bg-white/[0.02] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div {...fade} className="grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-center">
            <div className="space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted)]">Social proof</p>
              <h2 className="font-display text-3xl text-white md:text-4xl">Built with operators, not tourists.</h2>
              <p className="text-lg text-[var(--muted)]">
                Teams ship faster when AI tools are obvious, measured, and renewed intentionally. Credex gives founders a
                single narrative for what AI costs should be doing on the P&amp;L.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { k: "Median time to first insight", v: "< 4 minutes" },
                  { k: "Tools modeled", v: "Cursor, Copilot, Claude, ChatGPT, APIs, Gemini, Windsurf, v0" },
                  { k: "AI used for", v: "Executive summary only" },
                  { k: "AI not used for", v: "Arithmetic, savings, or compliance claims" },
                ].map((s) => (
                  <div key={s.k} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-xs uppercase tracking-wide text-[var(--muted)]">{s.k}</p>
                    <p className="mt-2 text-sm text-white">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>
            <Card className="glass">
              <CardHeader>
                <div className="flex items-center gap-2 text-[var(--accent)]">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.2em]">What you get</span>
                </div>
                <CardTitle>Finance-grade audit trail</CardTitle>
                <CardDescription>
                  Oversized enterprise seats, duplicate coverage, API routing slack, and upgrade paths that match how
                  you actually build.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-[var(--muted)]">
                <Separator />
                <ul className="space-y-3">
                  {[
                    "Deterministic recommendations with confidence levels",
                    "Monthly and annual savings with caps to avoid fantasy math",
                    "Shareable public report + OG cards tuned for Twitter",
                    "Lead capture only after value delivery",
                  ].map((t) => (
                    <li key={t} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <motion.div {...fade} className="max-w-2xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted)]">How it works</p>
          <h2 className="font-display text-3xl text-white md:text-4xl">Three quiet minutes. One loud P&amp;L story.</h2>
          <p className="text-lg text-[var(--muted)]">
            You bring invoices and intuition—we bring benchmarks, guardrails, and language your CFO will not argue with.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { step: "01", title: "Model your stack", body: "Tools, plans, seats, and monthly spend—no integrations required." },
            { step: "02", title: "Run the audit engine", body: "Rule-based heuristics tuned for realistic founder stacks." },
            { step: "03", title: "Share & save", body: "Export, public link, and optional Credex consult when you want leverage." },
          ].map((s) => (
            <motion.div key={s.step} {...fade} className="rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-transparent p-6">
              <p className="text-xs font-semibold text-[var(--accent)]">{s.step}</p>
              <h3 className="mt-3 font-display text-xl text-white">{s.title}</h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="preview" className="border-y border-white/5 bg-white/[0.02] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <motion.div {...fade} className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted)]">Sample audit preview</p>
              <h2 className="font-display text-3xl text-white md:text-4xl">What founders screenshot.</h2>
            </div>
            <Button asChild variant="secondary">
              <Link href="/audit">Run yours</Link>
            </Button>
          </motion.div>
          <motion.div {...fade} className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <Card className="glass overflow-hidden">
              <CardHeader>
                <Badge variant="success">Headline</Badge>
                <CardTitle className="text-3xl text-white">~$2.4k / yr in credible optimizations</CardTitle>
                <CardDescription>Illustrative output — your audit is personalized to inputs.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
                  <p className="text-xs uppercase tracking-wide text-[var(--muted)]">Top recommendation</p>
                  <p className="mt-2 text-sm text-white">
                    Cursor Business for a 3-person pod is likely overkill. Cursor Pro preserves velocity while
                    reducing seat tax.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl border border-white/10 p-3">
                    <p className="text-[var(--muted)]">Monthly savings</p>
                    <p className="text-xl text-white">$180</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 p-3">
                    <p className="text-[var(--muted)]">Confidence</p>
                    <p className="text-xl text-white">High</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="glass">
              <CardHeader>
                <CardTitle>AI summary (Groq)</CardTitle>
                <CardDescription>Short, operator-tone narrative layered on top of deterministic math.</CardDescription>
              </CardHeader>
              <CardContent className="text-sm leading-relaxed text-[var(--muted)]">
                Your frontier spend is concentrated in two vendors with overlapping coverage. Tightening enterprise
                tiers and adding routing discipline should recover meaningful runway without slowing shipping cadence—
                especially if API traffic is mostly eval workloads, not production inference.
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <motion.div
          {...fade}
          className="glass relative overflow-hidden rounded-[32px] px-8 py-12 md:px-14 md:py-16"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/15 via-transparent to-indigo-500/20" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-3">
              <h3 className="font-display text-3xl text-white md:text-4xl">Ready when your cap table is asking.</h3>
              <p className="text-[var(--muted)]">
                Run the audit, share the link, and if you want negotiated AI credits—we will show up with receipts.
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link href="/audit">
                Start free audit <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-6 pb-24">
        <motion.div {...fade} className="mb-8 space-y-3 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted)]">FAQ</p>
          <h2 className="font-display text-3xl text-white">Straight answers.</h2>
        </motion.div>
        <Accordion type="single" collapsible className="w-full">
          {[
            {
              q: "Do you connect to our billing systems?",
              a: "No. Credex is intentionally lightweight: you enter what you know, we benchmark against public pricing patterns and realistic founder stacks.",
            },
            {
              q: "Why not use AI for the savings math?",
              a: "LLMs are brilliant narrators and terrible auditors of money. Deterministic rules keep outputs defensible; Groq only writes the executive summary.",
            },
            {
              q: "Is my data public?",
              a: "Audits are private by default. Shared links only expose a stripped snapshot designed for screenshots and Twitter cards—no emails or internal notes.",
            },
            {
              q: "What is Credex actually selling?",
              a: "Discounted AI infrastructure credits and hands-on procurement for teams that have graduated from ‘swipe the card and hope.’",
            },
          ].map((item, idx) => (
            <AccordionItem value={`item-${idx}`} key={item.q}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
}
