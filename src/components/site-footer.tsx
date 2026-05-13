import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 py-10 text-sm text-[var(--muted)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-md">
          Credex helps teams buy AI infrastructure like finance operators—clear benchmarks, disciplined seats, and
          credits that compound.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link className="hover:text-white" href="/audit">
            Audit
          </Link>
          <a className="hover:text-white" href="mailto:hello@credex.ai">
            hello@credex.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
