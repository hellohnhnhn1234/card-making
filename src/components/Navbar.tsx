"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, Sparkles, User, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";

interface NavUser {
  id: string;
  name: string;
  email: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [navHidden, setNavHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!hasSupabaseEnv()) {
      setUser(null);
      return;
    }

    const supabase = createClient();
    const syncUser = () => {
      supabase.auth
        .getUser()
        .then(({ data }) => {
          const u = data.user;
          if (!u || !u.email) {
            setUser(null);
            return;
          }
          const displayName =
            (typeof u.user_metadata?.full_name === "string" &&
              u.user_metadata.full_name.trim()) ||
            (typeof u.user_metadata?.name === "string" &&
              u.user_metadata.name.trim()) ||
            u.email.split("@")[0];
          setUser({ id: u.id, name: displayName, email: u.email });
        })
        .catch(() => setUser(null));
    };

    syncUser();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncUser();
    });

    return () => subscription.unsubscribe();
  }, [pathname]);

  useEffect(() => {
    setNavHidden(false);
    const onVisibility = (e: Event) => {
      const detail = (e as CustomEvent<{ hidden?: boolean }>).detail;
      setNavHidden(Boolean(detail?.hidden));
    };
    window.addEventListener("hero-nav-visibility", onVisibility);
    return () => window.removeEventListener("hero-nav-visibility", onVisibility);
  }, [pathname]);

  const handleLogout = async () => {
    if (hasSupabaseEnv()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setMobileOpen(false);
    setUser(null);
    router.push("/");
    router.refresh();
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-white/20 bg-gradient-to-r from-[#1A222B]/94 via-[#2D4D6B]/92 to-[#4C7EA8]/92 backdrop-blur-md text-white transition-all duration-500 ease-out ${
        navHidden ? "-translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="w-8 h-8 rounded-full bg-white/20 border border-white/35 text-white grid place-items-center text-xs font-editorial shadow-sm">
            I
          </span>
          <span className="font-editorial text-xl sm:text-2xl tracking-wide text-white">
            InviteStory <span className="text-[#CFE6FA] italic text-base sm:text-lg">Studio</span>
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-xs tracking-[0.16em] uppercase text-white/90"
        >
          <Link href="/#templates" className="hover:text-white transition">
            Templates
          </Link>
          <Link href="/#how-it-works" className="hover:text-white transition">
            How It Works
          </Link>
          <Link href="/studio" className="hover:text-white transition">
            Studio
          </Link>
          <Link href="/dashboard" className="hover:text-white transition">
            Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/25 bg-white/15 text-xs text-white hover:bg-white/25 transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-[#CFE6FA]" />
                <span>{user.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex p-2 rounded-full border border-white/20 bg-white/10 text-white/85 hover:text-white hover:bg-white/20 cursor-pointer"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/30 bg-white/15 text-xs font-medium tracking-wider uppercase text-white hover:bg-white/25 transition"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </Link>
          )}
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-white text-[#142233] text-xs font-semibold tracking-wider uppercase hover:bg-[#EAF3FC] transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2D6FA8]" />
            Create
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            className="md:hidden p-2 rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25 transition cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-white/15 bg-[#162230]/98 backdrop-blur-lg px-5 py-4 space-y-2"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <Link
              href="/#templates"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs tracking-[0.16em] uppercase text-white/90 hover:bg-white/10 transition"
            >
              Templates
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs tracking-[0.16em] uppercase text-white/90 hover:bg-white/10 transition"
            >
              How It Works
            </Link>
            <Link
              href="/studio"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs tracking-[0.16em] uppercase text-white/90 hover:bg-white/10 transition"
            >
              Studio
            </Link>
            {user && (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-xs tracking-[0.16em] uppercase text-white/90 hover:bg-white/10 transition"
              >
                Dashboard ({user.name.split(" ")[0]})
              </Link>
            )}
          </nav>

          <div className="pt-2 border-t border-white/15 flex items-center justify-between gap-2">
            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 text-xs uppercase tracking-wider text-white hover:bg-white/20 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            ) : (
              <Link
                href="/auth"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 bg-white/10 text-xs uppercase tracking-wider text-white hover:bg-white/20"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
            <Link
              href="/studio"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#142233] text-xs font-semibold uppercase tracking-wider"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2D6FA8]" />
              Create Invitation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
