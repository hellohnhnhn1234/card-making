"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#121923] text-white/85 pt-16 pb-10 px-5 border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-white/15 border border-white/25 text-white grid place-items-center text-xs font-editorial">
                I
              </span>
              <span className="font-editorial text-2xl tracking-wide text-white">
                InviteStory <span className="text-[#CFE6FA] italic text-lg">Studio</span>
              </span>
            </Link>
            <p className="text-xs text-white/60 leading-relaxed mt-4 max-w-sm">
              Animated wedding &amp; celebration invitation websites, crafted with interactive wax seals,
              scratch-to-reveal dates, live countdowns, and instant RSVP tracking.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/20 bg-white/10 text-[10px] tracking-[0.2em] uppercase text-white hover:bg-white/20 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#CFE6FA]" /> Open Studio
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/20 text-[10px] tracking-[0.2em] uppercase text-white/80 hover:text-white hover:border-white/40 transition"
              >
                Dashboard
              </Link>
            </div>
          </div>

          {/* Studio Links */}
          <div className="md:col-span-3">
            <p className="text-[10px] tracking-[0.24em] uppercase text-white/45 mb-4">
              THE STUDIO
            </p>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>
                <Link href="/#templates" className="hover:text-white transition">
                  All designs
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/#faqs" className="hover:text-white transition">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/studio" className="hover:text-white transition">
                  Create invitation
                </Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div className="md:col-span-2">
            <p className="text-[10px] tracking-[0.24em] uppercase text-white/45 mb-4">
              EXPERIENCE
            </p>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>Wax-seal opening</li>
              <li>Scratch-to-reveal date</li>
              <li>Live countdown</li>
              <li>RSVP dashboard</li>
            </ul>
          </div>

          {/* Account */}
          <div className="md:col-span-2">
            <p className="text-[10px] tracking-[0.24em] uppercase text-white/45 mb-4">
              ACCOUNT
            </p>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>
                <Link href="/auth" className="hover:text-white transition">
                  Sign in / Sign up
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition">
                  My invitations
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/45">
          <p>&copy; {new Date().getFullYear()} InviteStory Studio &middot; Crafted with love</p>
          <p>Protected by Supabase Auth</p>
        </div>
      </div>
    </footer>
  );
}
