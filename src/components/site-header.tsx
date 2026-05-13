import Link from "next/link";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#05060a]/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-br from-white/15 to-white/5 text-xs font-semibold tracking-tight ring-1 ring-white/15">
            CX
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold">Credex</p>
            <p className="text-[11px] text-[var(--muted)]">AI spend intelligence</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-[var(--muted)] md:flex">
          <Link className="hover:text-white" href="/#product">
            Product
          </Link>
          <Link className="hover:text-white" href="/#how">
            How it works
          </Link>
          <Link className="hover:text-white" href="/#faq">
            FAQ
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex">
            <Link href="/audit">Run audit</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/audit">Start</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
