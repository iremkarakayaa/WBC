import type { ReactNode } from "react";
import type { Page } from "@/App";
import { Header } from "./Header";

interface MainLayoutProps {
  children: ReactNode;
  page: Page;
  onNavigate: (p: Page) => void;
}

export function MainLayout({ children, page, onNavigate }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-surface dark:bg-slate-950">
      <Header page={page} onNavigate={onNavigate} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-border py-4 text-center text-xs text-slate-500 dark:border-slate-800">
        WBC Classification System © {new Date().getFullYear()} — Research &amp; Laboratory Use
      </footer>
    </div>
  );
}
