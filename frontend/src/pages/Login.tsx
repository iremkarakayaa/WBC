import { Eye, EyeOff, Loader2, Lock, Mail, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { WBCLogo } from "@/components/ui/WBCLogo";

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("E-posta ve şifre zorunludur."); return; }
    setLoading(true);
    const res = await login(email, password);
    if (!res.ok) setError(res.error ?? "Giriş başarısız.");
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-surface dark:bg-slate-950">
      {/* Sol panel */}
      <div className="relative hidden flex-1 lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a8a] via-[#1d4ed8] to-[#2563eb]" />
        <div className="absolute inset-0 overflow-hidden">
          {[
            { top: "10%", left: "15%", size: 120, opacity: 0.08 },
            { top: "55%", left: "60%", size: 200, opacity: 0.06 },
            { top: "75%", left: "10%", size: 90, opacity: 0.1 },
            { top: "20%", left: "70%", size: 150, opacity: 0.07 },
            { top: "40%", left: "30%", size: 70, opacity: 0.09 },
          ].map((c, i) => (
            <div key={i} className="absolute rounded-full border border-white"
              style={{ top: c.top, left: c.left, width: c.size, height: c.size, opacity: c.opacity }} />
          ))}
        </div>
        <div className="relative z-10 flex flex-col items-start justify-center px-16 text-white">
          <div className="mb-6 flex items-center gap-4">
            <WBCLogo size={56} />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">WBC Cell Classification</h1>
              <p className="text-blue-200">System</p>
            </div>
          </div>
          <h2 className="mb-4 text-4xl font-bold leading-tight">
            Yapay Zeka Destekli<br />Kan Hücresi Analizi
          </h2>
          <p className="mb-10 max-w-md text-lg text-blue-100">
            ResNet50 tabanlı derin öğrenme modeliyle Neutrophil, Eosinophil,
            Basophil, Lymphocyte ve Monocyte sınıflandırması yapın.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "WBC Sınıfı", value: "5 Kategori" },
              { label: "Model", value: "ResNet50" },
              { label: "Grad-CAM", value: "Destekleniyor" },
              { label: "Batch Tahmin", value: "Max 20 Görüntü" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-sm">
                <p className="text-xs text-blue-200">{s.label}</p>
                <p className="font-semibold">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sağ panel */}
      <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-[460px] lg:shrink-0">
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <WBCLogo size={40} />
          <span className="text-lg font-bold text-slate-900 dark:text-white">WBC Classification System</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sisteme Giriş</h2>
            <p className="mt-1 text-sm text-slate-500">Yetkili kullanıcı kimlik bilgilerinizi girin</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">E-posta</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@wbc.lab" autoComplete="email"
                  className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Şifre</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type={showPass ? "text" : "password"} value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" autoComplete="current-password"
                  className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-10 text-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500" />
                <button type="button" onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60">
              {loading
                ? <><Loader2 className="h-4 w-4 animate-spin" />Giriş yapılıyor...</>
                : "Giriş Yap"}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            WBC Classification System © {new Date().getFullYear()} — Yalnızca araştırma amaçlıdır
          </p>
        </div>
      </div>
    </div>
  );
}
