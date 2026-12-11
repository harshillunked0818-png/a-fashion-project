"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth, MAX_OWNERS } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

export default function OwnerSignInPage() {
  const router = useRouter();
  const { hydrated, currentOwner, ownerCount, canSignUp, signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already signed in -> straight to the dashboard
  useEffect(() => {
    if (hydrated && currentOwner) router.replace("/admin");
  }, [hydrated, currentOwner, router]);

  // If both owner slots are taken, force sign-in mode
  useEffect(() => {
    if (hydrated && !canSignUp && mode === "signup") setMode("signin");
  }, [hydrated, canSignUp, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result =
      mode === "signup" ? await signUp(name, email, password) : await signIn(email, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong. Please try again.");
      return;
    }
    toast.success(
      mode === "signup" ? "Owner account created — welcome!" : "Welcome back, owner!"
    );
    router.replace("/admin");
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <p className="text-sm font-medium tracking-[0.2em] text-aqua-dark uppercase">
          Loading…
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-secondary px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-coral font-serif text-2xl font-bold text-white shadow-lg shadow-black/20">
            A
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold text-aqua-dark">
            Owner Sign In
          </h1>
          <p className="mt-2 text-sm text-foreground/60">
            The owner dashboard is private. Sign in with an owner account to
            continue.
          </p>
        </div>

        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-2xl shadow-black/10 sm:p-8">
          {canSignUp ? (
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-secondary p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                className={cn(
                  "min-h-11 rounded-full py-2.5 text-sm font-semibold transition-colors",
                  mode === "signin"
                    ? "bg-coral text-white shadow"
                    : "text-foreground/60 hover:text-aqua-dark"
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                className={cn(
                  "min-h-11 rounded-full py-2.5 text-sm font-semibold transition-colors",
                  mode === "signup"
                    ? "bg-coral text-white shadow"
                    : "text-foreground/60 hover:text-aqua-dark"
                )}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div className="mb-6 flex items-start gap-3 rounded-2xl bg-secondary px-4 py-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-coral-dark" />
              <p className="text-xs leading-relaxed text-foreground/70">
                Owner access is limited to {MAX_OWNERS} accounts and both slots
                are taken. New sign-ups are closed.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <Label htmlFor="owner-name" className="text-aqua-dark">
                  Owner name
                </Label>
                <div className="relative mt-1.5">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-aqua/60" />
                  <Input
                    id="owner-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Kapoor"
                    className="rounded-xl bg-background pl-10 text-foreground placeholder:text-foreground/40"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="owner-email" className="text-aqua-dark">
                Email
              </Label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-aqua/60" />
                <Input
                  id="owner-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@afashionproject.com"
                  className="rounded-xl bg-background pl-10 text-foreground placeholder:text-foreground/40"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="owner-password" className="text-aqua-dark">
                Password
              </Label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-aqua/60" />
                <Input
                  id="owner-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="rounded-xl bg-background pr-11 pl-10 text-foreground placeholder:text-foreground/40"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-foreground/50 transition-colors hover:text-aqua-dark"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {mode === "signup" && (
                <p className="mt-1.5 text-xs text-foreground/50">
                  At least 6 characters. {MAX_OWNERS - ownerCount} of {MAX_OWNERS} owner
                  slots remaining.
                </p>
              )}
            </div>

            {error && (
              <p className="rounded-xl bg-coral/10 px-4 py-3 text-sm font-medium text-coral-dark ring-1 ring-coral/40">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-coral py-6 text-base font-bold text-white shadow-lg shadow-black/20 transition hover:bg-coral-dark disabled:opacity-70"
            >
              {busy
                ? "Please wait…"
                : mode === "signup"
                  ? "Create Owner Account"
                  : "Sign In to Dashboard"}
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-foreground/50">
            Only {MAX_OWNERS} owner accounts can exist. Everyone else is kept out
            of the dashboard.
          </p>
        </div>

        <p className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-foreground/60 underline-offset-4 transition-colors hover:text-aqua-dark hover:underline"
          >
            ← Back to storefront
          </Link>
        </p>
      </div>
    </div>
  );
}
