import { AuditForm } from "@/components/audit/audit-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Run audit",
  description: "Model your AI stack and get a deterministic spend audit with savings and shareable output.",
};

export default function AuditPage() {
  return <AuditForm />;
}
