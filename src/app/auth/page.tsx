"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/dashboard";

  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "login" ? { email, password } : { name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");
      router.push(nextUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-14 px-5">
      <div className="rounded-3xl border border-[#B69558]/30 bg-white/90 p-8 shadow-xl">
        <div className="text-center mb-6">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#756B5F]">
            INVITESTORY STUDIO
          </p>
          <h1 className="font-editorial text-4xl mt-1">
            {mode === "login" ? "Welcome Back" : "Create Your Account"}
          </h1>
          <p className="text-xs text-[#6E655A] mt-2">
            Save, publish, and manage your digital invitations and RSVPs.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#F3EDE0] mb-6">
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`py-2 rounded-full text-xs font-semibold tracking-wider uppercase cursor-pointer transition ${
              mode === "register" ? "bg-[#1E1B18] text-white" : "text-[#4A433B]"
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => setMode("login")}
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
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-4 py-2.5 rounded-xl border border-[#B69558]/35 bg-[#FAF7F0]/50 text-sm outline-none focus:border-[#8D6E37]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-[#1E1B18] text-white text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer hover:bg-[#2E2924] transition disabled:opacity-60"
          >
            {loading ? "PLEASE WAIT..." : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
          </button>
        </form>

        <p className="text-center text-xs text-[#756B5F] mt-5">
          Just exploring?{" "}
          <Link href="/studio" className="text-[#8D6E37] underline">
            Try the Studio first
          </Link>
        </p>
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
