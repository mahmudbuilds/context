"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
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
        setSuccess("Account created and signed in via Convex + Better Auth.");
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
          : "Authentication failed. Verify Convex + Better Auth environment variables."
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
      pageTitle="Account & Cloud Sync"
      pageSubtitle="Better Auth + Convex authentication for synced scan history & agency branding"
    >
      <div className="mx-auto max-w-md pt-4">
        <div className="rounded-lg border border-[#443F3D] bg-[#1E1B19] p-6 sm:p-8">
          <div className="flex items-center gap-2 font-code text-[11px] uppercase tracking-[0.14em] text-[#FF6600]">
            <ShieldCheck className="h-4 w-4" />
            BETTER AUTH + CONVEX
          </div>

          <h2 className="mt-2.5 text-2xl font-normal tracking-tight text-white">
            {mode === "signin" ? "Sign in to CrawlMirror" : "Create your workspace"}
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-white/60">
            Save client audits, sync unlocked Fix Kits across devices, and persist your white-label
            agency profile in Convex.
          </p>

          {!IS_CONVEX_CONNECTED && (
            <div className="mt-4 rounded-md border border-[#FFB020]/30 bg-[#282115] p-3 text-xs text-[#FFD380]">
              <strong>Local Preview Mode:</strong>{" "}
              <code className="font-code">NEXT_PUBLIC_CONVEX_URL</code> is not configured yet. Run{" "}
              <code className="font-code">npx convex dev</code> to activate cloud authentication.
            </div>
          )}

          {/* Mode Toggle */}
          <div className="mt-5 grid grid-cols-2 rounded-md border border-white/[0.08] bg-[#161514] p-1 font-code text-xs">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className={`cursor-pointer rounded py-1.5 transition-colors ${
                mode === "signin"
                  ? "bg-[#272320] text-white"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`cursor-pointer rounded py-1.5 transition-colors ${
                mode === "signup"
                  ? "bg-[#272320] text-white"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            {mode === "signup" && (
              <div>
                <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1.5 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
                Work Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@agency.com"
                className="mt-1.5 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-code text-[10px] uppercase tracking-[0.14em] text-white/50">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1.5 w-full rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#FF6600] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-md border border-[#FF6600]/40 bg-[#2A1910] px-3 py-2 text-xs text-[#FF9955]">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-md border border-[#66F646]/35 bg-[#1B2618] px-3 py-2 text-xs text-[#9DFB8A]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#66F646]" />
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#FF6600] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#111010] transition-colors hover:bg-[#FF7B24] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {mode === "signin" ? "Sign In with Email" : "Create Workspace"}
            </button>
          </form>

          <div className="mt-5 border-t border-white/[0.08] pt-5">
            <div className="text-center font-code text-[10px] uppercase tracking-wider text-white/45">
              Or continue with OAuth
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void handleOAuth("github")}
                className="cursor-pointer rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-white/35"
              >
                GitHub
              </button>
              <button
                type="button"
                onClick={() => void handleOAuth("google")}
                className="cursor-pointer rounded-md border border-[#443F3D] bg-[#272320] px-3 py-2 text-xs font-medium text-white transition-colors hover:border-white/35"
              >
                Google
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
