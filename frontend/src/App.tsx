import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { MainLayout } from "@/components/layout/MainLayout";
import { Login } from "@/pages/Login";
import { Dashboard } from "@/pages/Dashboard";
import { Analytics } from "@/pages/Analytics";

export type Page = "dashboard" | "analytics";

function AppInner() {
  const { user } = useAuth();
  const [page, setPage] = useState<Page>("dashboard");

  if (!user) return <Login />;

  return (
    <MainLayout page={page} onNavigate={setPage}>
      {page === "dashboard" ? <Dashboard /> : <Analytics />}
    </MainLayout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInner />
        <Toaster
          position="top-right"
          toastOptions={{
            className: "dark:!bg-slate-800 dark:!text-white",
            duration: 4000,
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  );
}
