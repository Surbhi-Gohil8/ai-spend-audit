"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { createAuditAction } from "@/actions/audit";
import { TOOL_CATALOG } from "@/lib/audit/pricing";
import type { ToolId } from "@/lib/audit/types";
import { auditFormSchema, type AuditFormValues } from "@/lib/validation/audit-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const USE_CASES = [
  { value: "product_engineering", label: "Product & engineering" },
  { value: "growth_marketing", label: "Growth & marketing" },
  { value: "data_science", label: "Data & research" },
  { value: "executive_ops", label: "Executive & ops" },
  { value: "agency_studio", label: "Agency / studio" },
  { value: "other", label: "Other" },
] as const;

function getClientSessionId() {
  if (typeof window === "undefined") return "";
  let s = sessionStorage.getItem("credex_sid");
  if (!s) {
    s = crypto.randomUUID();
    sessionStorage.setItem("credex_sid", s);
  }
  return s;
}

export function AuditForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const defaultLine = useMemo(
    () => ({
      toolId: "cursor" as ToolId,
      planId: "business",
      seats: 6,
      monthlySpend: 480,
    }),
    []
  );

  const form = useForm<AuditFormValues>({
    resolver: zodResolver(auditFormSchema),
    defaultValues: {
      teamSize: 6,
      useCase: "product_engineering",
      lines: [defaultLine],
    },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "lines" });
  const watchedLines = useWatch({ control: form.control, name: "lines" });

  async function onSubmit(values: AuditFormValues) {
    setSubmitting(true);
    const res = await createAuditAction({
      ...values,
      clientSessionId: getClientSessionId(),
    });
    setSubmitting(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success("Audit ready");
    router.push(`/results/${res.data.id}`);
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <div className="mb-10 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[var(--muted)]">Credex audit</p>
        <h1 className="font-display text-4xl text-white">Tell us how you buy AI today.</h1>
        <p className="text-[var(--muted)]">
          Numbers can be approximate—directionally correct beats perfectly wrong. We never ask for API keys.
        </p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="glass">
          <CardHeader>
            <CardTitle>Team context</CardTitle>
            <CardDescription>Grounds the heuristics in how decisions actually get made.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="teamSize">Team size</Label>
              <Input id="teamSize" type="number" {...form.register("teamSize")} />
              {form.formState.errors.teamSize && (
                <p className="text-xs text-rose-300">{form.formState.errors.teamSize.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="useCase">Primary use case</Label>
              <select
                id="useCase"
                className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                {...form.register("useCase")}
              >
                {USE_CASES.map((u) => (
                  <option key={u.value} value={u.value} className="bg-[#0b1020]">
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl text-white">Stack & spend</h2>
              <p className="text-sm text-[var(--muted)]">Add a row per vendor or product line.</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => append({ ...defaultLine, toolId: "chatgpt", planId: "team", monthlySpend: 150 })}
            >
              <Plus className="h-4 w-4" /> Add line
            </Button>
          </div>

          {fields.map((field, index) => {
            const toolId = (watchedLines?.[index]?.toolId ?? "cursor") as ToolId;
            const tool = TOOL_CATALOG.find((t) => t.id === toolId) ?? TOOL_CATALOG[0];

            return (
              <Card key={field.id} className="glass">
                <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
                  <div>
                    <CardTitle className="text-lg">Line {index + 1}</CardTitle>
                    <CardDescription>Select tool, plan, seats, and approximate monthly spend.</CardDescription>
                  </div>
                  {fields.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label>Tool</Label>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.toolId`}
                      render={({ field: f }) => (
                        <select
                          className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                          value={f.value}
                          onChange={(e) => {
                            const next = e.target.value as ToolId;
                            f.onChange(next);
                            const nextTool = TOOL_CATALOG.find((t) => t.id === next);
                            if (nextTool?.plans[0]) {
                              form.setValue(`lines.${index}.planId`, nextTool.plans[0].id);
                            }
                          }}
                        >
                          {TOOL_CATALOG.map((t) => (
                            <option key={t.id} value={t.id} className="bg-[#0b1020]">
                              {t.name}
                            </option>
                          ))}
                        </select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Plan</Label>
                    <Controller
                      control={form.control}
                      name={`lines.${index}.planId`}
                      render={({ field: f }) => (
                        <select
                          className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.03] px-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                          value={f.value}
                          onChange={(e) => f.onChange(e.target.value)}
                        >
                          {tool.plans.map((p) => (
                            <option key={p.id} value={p.id} className="bg-[#0b1020]">
                              {p.label}
                            </option>
                          ))}
                        </select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Seats / builders</Label>
                    <Input type="number" {...form.register(`lines.${index}.seats`)} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Monthly spend (USD)</Label>
                    <Input type="number" step="1" {...form.register(`lines.${index}.monthlySpend`)} />
                    {form.formState.errors.lines?.[index]?.monthlySpend && (
                      <p className="text-xs text-rose-300">
                        {form.formState.errors.lines[index]?.monthlySpend?.message}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-4">
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? "Running audit…" : "Run audit"}
          </Button>
          <Button type="button" variant="secondary" size="lg" onClick={() => form.reset()}>
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
}
