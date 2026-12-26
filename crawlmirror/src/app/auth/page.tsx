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
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
        className="mx-auto max-w-md pt-4"
      >
        <div className="surface-elevated rounded-2xl p-7 sm:p-8">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111111]">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1.5 text-[14px] leading-[1.6] text-[#57534E]">
            Save client checks, sync unlocked fix kits across devices, and store your white-label
            branding.
          </p>

          {!IS_CONVEX_CONNECTED && (
            <div className="mt-5 rounded-xl border border-[#F3D8A8] bg-[#FEF7EA] p-3.5 text-[12.5px] leading-relaxed text-[#9A4A06]">
              <strong>Local preview:</strong>{" "}
              <code className="font-code">NEXT_PUBLIC_CONVEX_URL</code> isn&apos;t connected yet.
              Run <code className="font-code">npx convex dev</code> to enable cloud sign-in.
            </div>
          )}

          {/* Smooth Animated Mode Switch */}
          <div className="mt-6 grid grid-cols-2 rounded-full border border-[#E2E2DF] bg-[#F2EFE9] p-1 text-[13px] font-medium">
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
                  className={`relative cursor-pointer rounded-full py-2 transition-colors ${
                    active ? "text-[#111111]" : "text-[#57534E] hover:text-[#111111]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[#FFFFFF] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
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
                <label className="block text-[13px] font-medium text-[#292524]">Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#8E8983] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[13px] font-medium text-[#292524]">Work email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@agency.com"
                className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#8E8983] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-[#292524]">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full rounded-xl border border-[#E2E2DF] bg-[#F9F9F8] px-3.5 py-2.5 text-[14px] text-[#111111] placeholder:text-[#8E8983] focus:border-[#0055FF] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-[#F5C5BC] bg-[#FFF2EF] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl border border-[#BFE6C8] bg-[#EEFAF1] px-3.5 py-2.5 text-[13px] text-[#14832B]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14832B]" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-3 text-[14px] font-medium text-white transition-all hover:bg-[#292524] active:scale-[0.985] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {mode === "signin" ? "Sign in with email" : "Create account"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#E5E4E1] pt-6">
            <div className="text-center text-[12.5px] text-[#78736F]">Or continue with</div>
            <div className="mt-3.5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void handleOAuth("github")}
                className="cursor-pointer rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-3 py-2.5 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4]"
              >
                GitHub
              </button>
              <button
                type="button"
                onClick={() => void handleOAuth("google")}
                className="cursor-pointer rounded-full border border-[#E2E2DF] bg-[#FFFFFF] px-3 py-2.5 text-[13px] font-medium text-[#111111] transition-colors hover:bg-[#F6F5F4]"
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
