"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Sparkles, User } from "lucide-react";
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
    setUser(null);
    router.push("/");
    router.refresh();
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-white/20 bg-gradient-to-r from-[#1A222B]/92 via-[#3B6285]/88 to-[#6A9ECA]/88 backdrop-blur-md text-white transition-all duration-500 ease-out ${
        navHidden ? "-translate-y-full opacity-0 pointer-events-none" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-8 h-8 rounded-full bg-white/20 border border-white/35 text-white grid place-items-center text-xs font-editorial shadow-sm">
            I
          </span>
          <span className="font-editorial text-2xl tracking-wide text-white">
            InviteStory <span className="text-[#CFE6FA] italic text-lg">Studio</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-xs tracking-[0.18em] uppercase text-white/85">
          <Link href="/#templates" className="hover:text-white transition">
            Templates
          </Link>
          <Link href="/studio" className="hover:text-white transition">
            Studio
          </Link>
          <Link href="/dashboard" className="hover:text-white transition">
            Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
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
                className="p-2 rounded-full border border-white/20 bg-white/10 text-white/85 hover:text-white hover:bg-white/20 cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/30 bg-white/15 text-xs font-medium tracking-wider uppercase text-white hover:bg-white/25 transition"
            >
              <User className="w-3.5 h-3.5" />
              Sign In
            </Link>
          )}
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#142233] text-xs font-semibold tracking-wider uppercase hover:bg-[#EAF3FC] transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2D6FA8]" />
            Create
          </Link>
        </div>
      </div>
    </header>
  );
}
