"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Plane, Sparkles } from "lucide-react";

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export default function AirplaneCloudHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const [progress, setProgress] = useState(0);

  // Track raw scroll target
  useEffect(() => {
    const updateTarget = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const scrolled = clamp(-rect.top, 0, scrollable);
      targetRef.current = scrolled / scrollable;
    };

    updateTarget();
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
    };
  }, []);

  // Medium-paced LERP animation loop for silky scroll + video scrubbing
  useEffect(() => {
    let rafId = 0;
    let lastHidden: boolean | null = null;

    const tick = () => {
      const diff = targetRef.current - smoothRef.current;
      // 0.075 damping = smooth, medium-paced inertia without feeling sluggish or abrupt
      if (Math.abs(diff) > 0.0004) {
        smoothRef.current += diff * 0.075;
        setProgress(smoothRef.current);
      } else if (smoothRef.current !== targetRef.current) {
        smoothRef.current = targetRef.current;
        setProgress(smoothRef.current);
      }

      // Temporarily hide navbar while zooming into the window (4% -> 72%)
      const p = smoothRef.current;
      const shouldHideNav = p > 0.04 && p < 0.72;
      if (shouldHideNav !== lastHidden) {
        lastHidden = shouldHideNav;
        window.dispatchEvent(
          new CustomEvent("hero-nav-visibility", { detail: { hidden: shouldHideNav } })
        );
      }

      // Scroll-scrub the airplane-to-clouds video across 0% -> 65% scroll.
      // Guard with !video.seeking so consecutive rAF ticks don't cancel in-flight frame decodes.
      const video = videoRef.current;
      if (
        video &&
        !video.seeking &&
        video.readyState >= 1 &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        const videoP = clamp(p / 0.65, 0, 1);
        const desiredTime = videoP * Math.max(0, video.duration - 0.04);
        if (Math.abs(video.currentTime - desiredTime) > 0.03) {
          video.currentTime = desiredTime;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.dispatchEvent(
        new CustomEvent("hero-nav-visibility", { detail: { hidden: false } })
      );
    };
  }, []);

  // Prime video metadata at frame 0 without auto-playing
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onLoaded = () => {
      video.pause();
      if (video.currentTime === 0) {
        video.currentTime = 0.001;
      }
    };
    video.addEventListener("loadedmetadata", onLoaded);
    return () => video.removeEventListener("loadedmetadata", onLoaded);
  }, []);

  // Medium-paced phase curves
  // 1) Cabin side copy fades & drifts out gently between 0% and 28%
  const cabinOpacity = 1 - clamp(progress / 0.28, 0, 1);
  const sideShift = clamp(progress / 0.3, 0, 1) * 56;

  // 2) Soft cloudy atmosphere overlay blends bottom edge into the page theme
  const cloudMistOpacity = clamp((progress - 0.45) / 0.4, 0, 1);

  // 3) Invitation card rises & opens smoothly as the camera exits the window into the clouds (42% -> 68%)
  const cardP = clamp((progress - 0.42) / 0.26, 0, 1);
  const flapOpenP = clamp((progress - 0.52) / 0.24, 0, 1);

  return (
    <section ref={wrapperRef} className="relative h-[380vh] w-full">
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#121110]">
        {/* =======================================================
            USER AIRPLANE-WINDOW TO CLOUDS VIDEO (SCROLL-SCRUBBED)
           ======================================================= */}
        <video
          ref={videoRef}
          src="/assets/hero-airplane-clouds.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />

        {/* Subtle dark radial vignette during cabin phase for crisp white text contrast */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: cabinOpacity * 0.65,
            background:
              "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 24%, rgba(12,11,10,0.68) 78%)",
          }}
        />

        {/* Soft sky-cloud mist at the bottom to blend seamlessly into the cloudy page */}
        <div
          className="absolute inset-x-0 bottom-0 h-44 pointer-events-none"
          style={{
            opacity: 0.35 + cloudMistOpacity * 0.65,
            background: "linear-gradient(to top, #DCEBFB 0%, rgba(220,235,251,0) 100%)",
          }}
        />

        {/* =======================================================
            CABIN HERO TEXT (Left & Right of Airplane Window)
           ======================================================= */}
        <div
          className="absolute inset-0 z-20 max-w-6xl mx-auto px-6 sm:px-10 flex flex-col justify-between py-20 pointer-events-none"
          style={{ opacity: cabinOpacity }}
        >
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
            {/* Left Cabin Copy */}
            <div
              className="text-left text-white hidden md:block"
              style={{ transform: `translateX(-${sideShift}px)` }}
            >
              <h1 className="font-editorial text-5xl lg:text-6xl font-medium leading-[1.04] tracking-tight drop-shadow-sm">
                Your Story <br />
                <span className="italic text-[#CFE6FA]">In The Clouds</span>
              </h1>
              <p className="mt-5 text-sm font-medium text-white/95">
                Crafted to elevate every celebration
              </p>
              <p className="mt-3 text-xs text-white/75 max-w-xs leading-relaxed">
                Design animated wedding, engagement, and birthday invitations that open with wonder — and share effortlessly with every guest.
              </p>
            </div>

            {/* Center Spacer for Airplane Window */}
            <div className="hidden md:block" />

            {/* Right Cabin Copy */}
            <div
              className="text-center md:text-right text-white mt-auto md:mt-0"
              style={{ transform: `translateX(${sideShift}px)` }}
            >
              <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.04] tracking-tight drop-shadow-sm">
                Invitations <br />
                <span className="italic text-[#CFE6FA]">Redefined</span>
              </h2>
              <div className="mt-8 inline-flex items-center gap-2 text-[10px] tracking-[0.26em] uppercase text-white/85">
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                Scroll down to enter the clouds
              </div>
            </div>
          </div>

          {/* Bottom-Center Floating CTA */}
          <div className="flex justify-center pt-4 pointer-events-auto">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#142233] text-xs font-semibold tracking-[0.18em] uppercase shadow-xl hover:bg-[#EAF3FC] transition duration-300"
            >
              <span>Create Your Invite</span>
              <span className="w-6 h-6 rounded-full bg-[#2D6FA8] text-white grid place-items-center">
                <Plane className="w-3 h-3" />
              </span>
            </Link>
          </div>
        </div>

        {/* =======================================================
            OPENING INVITATION CARD INSIDE THE CLOUDS
           ======================================================= */}
        <div
          className="absolute inset-0 z-30 flex items-center justify-center px-5"
          style={{
            opacity: cardP,
            pointerEvents: cardP > 0.35 ? "auto" : "none",
            transform: `translateY(${(1 - cardP) * 48}px) scale(${0.9 + cardP * 0.1})`,
          }}
        >
          <div className="relative w-full max-w-2xl rounded-[32px] bg-white/82 backdrop-blur-xl border border-white/85 shadow-[0_32px_90px_rgba(20,34,51,0.22)] overflow-hidden text-center p-8 sm:p-12">
            {/* Animated top seal bar that opens smoothly */}
            <div
              className="w-24 h-1 rounded-full mx-auto mb-6 transition-transform duration-700 ease-out"
              style={{
                backgroundColor: "#2D6FA8",
                transform: `scaleX(${0.35 + flapOpenP * 0.65})`,
                opacity: 0.45 + flapOpenP * 0.55,
              }}
            />

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAF3FC] border border-[#9CC2E6]/50 text-[10px] tracking-[0.25em] uppercase text-[#1E4E79] mb-5">
              <Sparkles className="w-3.5 h-3.5 text-[#2D6FA8]" />
              You Are Invited &middot; Sky Edition
            </div>

            <h2 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight text-[#142233] leading-[1.08]">
              Invite Users. <br />
              <span className="italic text-[#2D6FA8]">Celebrate Above The Clouds.</span>
            </h2>

            <p className="max-w-lg mx-auto mt-5 text-sm sm:text-base text-[#3E556D] leading-relaxed">
              Craft heirloom digital invitations with blooming rose curtains, scratch-to-reveal dates, live countdowns, and real-time RSVP tracking.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#142233] text-white text-xs font-semibold tracking-[0.2em] uppercase shadow-lg hover:bg-[#1E3550] transition duration-300"
              >
                Start Designing
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#templates"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#2D6FA8]/35 bg-white/90 text-[#142233] text-xs font-semibold tracking-[0.2em] uppercase hover:border-[#2D6FA8] transition duration-300"
              >
                Explore Templates
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
