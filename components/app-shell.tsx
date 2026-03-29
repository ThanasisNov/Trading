import Link from "next/link";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div>
          <p className="eyebrow">Personal Trading Lab</p>
          <h1 className="site-title">Small Budget Stock Dashboard</h1>
        </div>
        <nav className="site-nav">
          <Link href="/">Dashboard</Link>
          <Link href="/journal">Journal</Link>
          <Link href="/analytics">Analytics</Link>
          <Link href="/paper">Paper</Link>
          <Link href="/replay">Replay</Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
