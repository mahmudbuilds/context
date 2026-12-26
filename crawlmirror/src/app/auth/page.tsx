"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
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
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-12">
      {/* Left Diagnostic Identity Panel */}
      <aside className="hidden flex-col justify-between bg-[#0B1120] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/15">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4.5 w-4.5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="7" height="16" rx="1.2" />
              <rect x="14" y="4" width="7" height="16" rx="1.2" strokeDasharray="2.5 2.5" />
              <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#60A5FA" />
            </svg>
          </div>
          <span className="text-[16px] font-bold tracking-[-0.025em]">CrawlMirror</span>
        </Link>

        <div className="space-y-6">
          <div>
            <h1 className="text-[28px] font-bold leading-[1.15] tracking-[-0.03em] text-white">
              Sync your audits, fix kits, and agency brand settings.
            </h1>
            <p className="mt-3 text-[14.5px] leading-[1.6] text-[#94A3B8]">
              Keep every client scan, unlocked .zip patch bundle, and white-label PDF configuration
              accessible across devices.
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111827] p-5 font-code text-[12px] leading-[1.75]">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[#94A3B8]">
              <span>nordicbrew.example.com</span>
              <span className="text-[#F87171]">Score 34/100</span>
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="text-[#CBD5E1]">Human rendered: 1,180 words</div>
              <div className="text-[#FCA5A5]">AI raw HTML: 460 words (-61%)</div>
              <div className="text-[#34D399]">5 fix kit files generated</div>
            </div>
          </div>
        </div>

        <div className="text-[12.5px] text-[#64748B]">
          AI-crawler visibility checks &amp; ready-to-paste fix kits
        </div>
      </aside>

      {/* Right Auth Form Column */}
      <main className="flex flex-col justify-between bg-[#FAFAFB] px-5 py-8 sm:px-10 lg:col-span-7 lg:bg-white">
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#475569] transition-colors hover:text-[#0F172A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to scanner
          </Link>
          <Link href="/" className="text-[14px] font-bold tracking-[-0.02em] text-[#0F172A] lg:hidden">
            CrawlMirror
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-[380px] py-10">
          <h2 className="text-[24px] font-bold tracking-[-0.025em] text-[#0F172A]">
            {mode === "signin" ? "Sign in to CrawlMirror" : "Create your account"}
          </h2>
          <p className="mt-1.5 text-[14px] text-[#475569]">
            {mode === "signin"
              ? "Access your saved audits, fix kits, and agency reports."
              : "Start saving live audits and client PDF configurations."}
          </p>

          {!IS_CONVEX_CONNECTED && (
            <div className="mt-5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-[12.5px] leading-relaxed text-[#92400E]">
              <strong>Local preview:</strong>{" "}
              <code className="font-code">NEXT_PUBLIC_CONVEX_URL</code> isn&apos;t connected yet.
              Run <code className="font-code">npx convex dev</code> to enable cloud sign-in.
            </div>
          )}

          {/* Mode Toggle */}
          <div className="mt-6 grid grid-cols-2 rounded-lg border border-[#E2E8F0] bg-[#F2F4F7] p-1 text-[13px] font-semibold">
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
                  className={`cursor-pointer rounded-md py-1.5 transition-colors ${
                    active
                      ? "bg-white text-[#0F172A] shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {tab === "signin" ? "Sign in" : "Create account"}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-[12.5px] font-semibold text-[#334155]">
                  Full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[12.5px] font-semibold text-[#334155]">Work email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@agency.com"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-semibold text-[#334155]">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-[13px] text-[#047857]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <div className="text-center text-[12.5px] text-[#64748B]">Or continue with</div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void handleOAuth("github")}
                className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                GitHub
              </button>
              <button
                type="button"
                onClick={() => void handleOAuth("google")}
                className="cursor-pointer rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
              >
                Google
              </button>
            </div>
          </div>
        </div>

        <div className="text-center text-[12.5px] text-[#94A3B8] lg:text-left">
          No account is required to run free site audits.
        </div>
      </main>
    </div>
  );
}
