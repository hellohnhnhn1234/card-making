"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock } from "lucide-react";
import Navbar from "@/components/Navbar";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");
  const nextUrl =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/dashboard";
  const callbackError = searchParams.get("error");

  const isStudioDestination = nextUrl.startsWith("/studio");
  const isDashboardDestination = nextUrl.startsWith("/dashboard");

  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    callbackError === "auth_callback_failed"
      ? "Email verification link is invalid or expired. Please try signing in again."
      : ""
  );
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, next: nextUrl };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      if (data.needsEmailConfirmation) {
        setNotice(
          "Account created and saved! Please check your email for a confirmation link, then continue to your workspace."
        );
        return;
      }

      router.push(nextUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 px-5 pb-14">
      <div className="rounded-3xl border border-[#B69558]/30 bg-white/95 p-8 shadow-xl">
        <div className="text-center mb-6">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#756B5F]">
            INVITESTORY STUDIO
          </p>
          <h1 className="font-editorial text-4xl mt-1">
            {mode === "login" ? "Welcome Back" : "Create Your Account"}
          </h1>
          <p className="text-xs text-[#6E655A] mt-2">
            {isStudioDestination
              ? "Sign up or sign in first to open the Studio and design your invitation."
              : isDashboardDestination
                ? "Sign up or sign in to view your saved invitations and guest RSVPs."
                : "Save, publish, and manage your digital invitations and RSVPs."}
          </p>
        </div>

        {(isStudioDestination || isDashboardDestination) && (
          <div className="mb-5 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF7F0] border border-[#B69558]/30 text-xs text-[#5C5349]">
            <Lock className="w-3.5 h-3.5 text-[#8D6E37] shrink-0" />
            <span>
              {isStudioDestination
                ? "You'll be taken straight to the Studio after signing in."
                : "You'll be taken straight to your Dashboard after signing in."}
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F3EDE0] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
              setNotice("");
            }}
            className={`py-2 rounded-full text-xs font-semibold tracking-wider uppercase cursor-pointer transition ${
              mode === "register" ? "bg-[#1E1B18] text-white" : "text-[#4A433B]"
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
              setNotice("");
            }}
            className={`py-2 rounded-full text-xs font-semibold tracking-wider uppercase cursor-pointer transition ${
              mode === "login" ? "bg-[#1E1B18] text-white" : "text-[#4A433B]"
            }`}
          >
            Sign In
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full px-4 py-2.5 rounded-xl border border-[#B69558]/35 bg-[#FAF7F0]/50 text-sm outline-none focus:border-[#8D6E37]"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#B69558]/35 bg-[#FAF7F0]/50 text-sm outline-none focus:border-[#8D6E37]"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-2.5 pr-11 rounded-xl border border-[#B69558]/35 bg-[#FAF7F0]/50 text-sm outline-none focus:border-[#8D6E37]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#756B5F] hover:text-[#1E1B18] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#1E1B18] text-white text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer hover:bg-[#2E2924] transition disabled:opacity-60"
          >
            {loading
              ? "PLEASE WAIT..."
              : mode === "login"
                ? "SIGN IN & CONTINUE"
                : "CREATE ACCOUNT & CONTINUE"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F0]">
      <Navbar />
      <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
        <AuthFormInner />
      </Suspense>
    </div>
  );
}
