import { BarChart2, ChevronDown, LayoutDashboard, LogOut, Moon, Sun, User } from "lucide-react";
import { useState } from "react";
import type { Page } from "@/App";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { WBCLogo } from "@/components/ui/WBCLogo";

interface HeaderProps {
  page: Page;
  onNavigate: (p: Page) => void;
}

export function Header({ page, onNavigate }: HeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <WBCLogo size={42} />
            <h1 className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
              WBC Cell Classification System
            </h1>
          </div>

          {/* Nav */}
          <nav className="ml-6 hidden items-center gap-1 sm:flex">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                page === "dashboard"
                  ? "bg-primary/10 text-primary"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate("analytics")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                page === "analytics"
                  ? "bg-primary/10 text-primary"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              <BarChart2 className="h-4 w-4" />
              Analytics
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={isDark ? "Açık tema" : "Koyu tema"}
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary sm:flex">
                <User className="h-4 w-4" />
              </span>
              <span className="hidden text-xs font-semibold text-slate-900 dark:text-white sm:inline">
                {user?.name}
              </span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-card py-1 shadow-elevated dark:border-slate-600 dark:bg-slate-900">
                <div className="px-4 py-3 border-b border-border dark:border-slate-700">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-slate-500">{user?.email}</p>
                </div>
                <hr className="my-1 border-border dark:border-slate-700" />
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  onClick={() => { setMenuOpen(false); logout(); }}
                >
                  <LogOut className="h-4 w-4" />
                  Çıkış Yap
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
