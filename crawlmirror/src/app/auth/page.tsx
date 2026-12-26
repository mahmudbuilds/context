"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { EASE_OUT_EXPO, SPRING_SNAPPY } from "@/components/ScrollReveal";
import { authClient } from "@/lib/auth-client";

const IS_CONVEX_CONNECTED = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);

export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === "signup") {
        const res = await authClient.signUp.email({
          name: name.trim() || email.split("@")[0],
          email: email.trim(),
          password,
        });
        if (res.error) {
          throw new Error(res.error.message || "Could not create account.");
        }
        setSuccess("Account created and signed in.");
      } else {
        const res = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (res.error) {
          throw new Error(res.error.message || "Invalid email or password.");
        }
        setSuccess("Signed in successfully.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Check your Convex and Better Auth environment variables."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: "github" | "google") => {
    setError(null);
    try {
      await authClient.signIn.social({
        provider,
        callbackURL: "/dashboard",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not start ${provider} sign-in. Ensure OAuth keys are set in Convex.`
      );
    }
  };

  return (
    <DashboardShell
      pageTitle="Sign in"
      pageSubtitle="Sync your audit history, unlocked fix kits, and agency branding"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
        className="mx-auto max-w-md pt-4"
      >
        <div className="surface-card rounded-2xl p-7 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-white">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-400">
            Save client checks, sync unlocked fix kits across devices, and store your white-label
            branding.
          </p>

          {!IS_CONVEX_CONNECTED && (
            <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-[12.5px] leading-relaxed text-amber-200">
              <strong>Local preview:</strong>{" "}
              <code className="font-code">NEXT_PUBLIC_CONVEX_URL</code> isn&apos;t connected yet.
              Run <code className="font-code">npx convex dev</code> to enable cloud sign-in.
            </div>
          )}

          {/* Smooth Animated Mode Switch */}
          <div className="mt-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-[#101013] p-1 text-[13px] font-medium">
            {(["signin", "signup"] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setError(null);
                  }}
                  className={`relative cursor-pointer rounded-lg py-2 transition-colors ${
                    active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-[#222229]"
                    />
                  )}
                  <span className="relative z-10">
                    {tab === "signin" ? "Sign in" : "Create account"}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-[13px] font-medium text-zinc-300">Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#101013] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zinc-600 focus:border-[#FF6B2C]/60 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[13px] font-medium text-zinc-300">Work email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@agency.com"
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#101013] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zinc-600 focus:border-[#FF6B2C]/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-zinc-300">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#101013] px-3.5 py-2.5 text-[14px] text-white placeholder:text-zinc-600 focus:border-[#FF6B2C]/60 focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#FF6B2C]/30 bg-[#FF6B2C]/10 px-3.5 py-2.5 text-[13px] text-[#FF9B6E]">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-[13px] text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-3 text-[14px] font-semibold text-[#0C0C0E] transition-all hover:bg-[#FF7E47] active:scale-[0.985] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {mode === "signin" ? "Sign in with email" : "Create account"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.07] pt-6">
            <div className="text-center text-[12.5px] text-zinc-500">Or continue with</div>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void handleOAuth("github")}
                className="cursor-pointer rounded-xl border border-white/[0.11] bg-[#1C1C22] px-3 py-2.5 text-[13px] font-medium text-white transition-colors hover:border-white/25"
              >
                GitHub
              </button>
              <button
                type="button"
                onClick={() => void handleOAuth("google")}
                className="cursor-pointer rounded-xl border border-white/[0.11] bg-[#1C1C22] px-3 py-2.5 text-[13px] font-medium text-white transition-colors hover:border-white/25"
              >
                Google
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </DashboardShell>
  );
}
