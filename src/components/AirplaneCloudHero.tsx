"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, Plane, SkipForward, Sparkles } from "lucide-react";

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export default function AirplaneCloudHero() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const inViewRef = useRef(true);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        targetRef.current = 1;
        smoothRef.current = 1;
        setProgress(1);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause rAF work when hero is scrolled out of view
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Track raw scroll target
  useEffect(() => {
    if (reducedMotion) return;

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
  }, [reducedMotion]);

  // Performance-aware LERP animation loop for scroll + video scrubbing
  useEffect(() => {
    if (reducedMotion) {
      window.dispatchEvent(
        new CustomEvent("hero-nav-visibility", { detail: { hidden: false } })
      );
      return;
    }

    let rafId = 0;
    let lastHidden: boolean | null = null;

    const tick = () => {
      if (inViewRef.current) {
        const diff = targetRef.current - smoothRef.current;
        if (Math.abs(diff) > 0.001) {
          smoothRef.current += diff * 0.085;
          setProgress(smoothRef.current);
        } else if (Math.abs(smoothRef.current - targetRef.current) > 0.0002) {
          smoothRef.current = targetRef.current;
          setProgress(smoothRef.current);
        }

        const p = smoothRef.current;
        const shouldHideNav = p > 0.06 && p < 0.7;
        if (shouldHideNav !== lastHidden) {
          lastHidden = shouldHideNav;
          window.dispatchEvent(
            new CustomEvent("hero-nav-visibility", { detail: { hidden: shouldHideNav } })
          );
        }

        // Scroll-scrub the airplane-to-clouds video across 0% -> 65% scroll.
        const video = videoRef.current;
        if (
          video &&
          !videoFailed &&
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
      } else if (lastHidden) {
        lastHidden = false;
        window.dispatchEvent(
          new CustomEvent("hero-nav-visibility", { detail: { hidden: false } })
        );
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
  }, [reducedMotion, videoFailed]);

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

  const handleSkipIntro = () => {
    const target = document.getElementById("explore-invitations") ?? document.getElementById("templates");
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  // Phase curves
  const cabinOpacity = reducedMotion ? 0 : 1 - clamp(progress / 0.28, 0, 1);
  const sideShift = reducedMotion ? 0 : clamp(progress / 0.3, 0, 1) * 48;
  const cloudMistOpacity = reducedMotion ? 1 : clamp((progress - 0.42) / 0.38, 0, 1);
  const cardP = reducedMotion ? 1 : clamp((progress - 0.38) / 0.26, 0, 1);
  const flapOpenP = reducedMotion ? 1 : clamp((progress - 0.48) / 0.24, 0, 1);

  return (
    <section
      ref={wrapperRef}
      className={`relative w-full ${reducedMotion ? "h-[92vh]" : "h-[250vh]"}`}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-gradient-to-b from-[#16283D] via-[#2D5780] to-[#DCEBFB]">
        {/* Fallback sky-cloud gradient / poster if video is loading or fails */}
        {!videoFailed && (
          <video
            ref={videoRef}
            src="/assets/hero-airplane-clouds.mp4"
            poster="/assets/venue-bokeh.jpg"
            muted
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        )}

        {/* Subtle dark radial vignette during cabin phase for crisp white text contrast */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: cabinOpacity * 0.72,
            background:
              "radial-gradient(circle at 50% 50%, rgba(12,18,28,0.18) 20%, rgba(10,16,24,0.74) 80%)",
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

        {/* Skip Intro Button (always accessible during the scroll sequence) */}
        {!reducedMotion && cardP < 0.85 && (
          <button
            type="button"
            onClick={handleSkipIntro}
            className="absolute top-20 right-5 z-40 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/45 hover:bg-black/65 text-white/90 text-[11px] tracking-wider uppercase backdrop-blur-md border border-white/20 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Skip intro</span>
            <SkipForward className="w-3 h-3" />
          </button>
        )}

        {/* CABIN HERO TEXT (Left & Right of Airplane Window) */}
        <div
          className="absolute inset-0 z-20 max-w-6xl mx-auto px-6 sm:px-10 flex flex-col justify-between py-20 pointer-events-none"
          style={{ opacity: cabinOpacity }}
          aria-hidden={cabinOpacity < 0.1}
        >
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
            {/* Left Cabin Copy (Desktop) */}
            <div
              className="text-left text-white hidden md:block"
              style={{ transform: `translateX(-${sideShift}px)` }}
            >
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#CFE6FA] mb-3">
                DIGITAL INVITATIONS, REIMAGINED
              </p>
              <h1 className="font-editorial text-5xl lg:text-6xl font-medium leading-[1.04] tracking-tight drop-shadow-sm">
                Your Story <br />
                <span className="italic text-[#CFE6FA]">In The Clouds</span>
              </h1>
              <p className="mt-4 text-sm text-white/85 max-w-xs leading-relaxed">
                Create beautiful animated invitations that turn every special moment into an experience worth remembering.
              </p>
            </div>

            {/* Center Spacer for Airplane Window */}
            <div className="hidden md:block" />

            {/* Right / Mobile Cabin Copy */}
            <div
              className="text-center md:text-right text-white mt-auto md:mt-0"
              style={{ transform: `translateX(${sideShift}px)` }}
            >
              <p className="md:hidden text-[10px] tracking-[0.28em] uppercase text-[#CFE6FA] mb-2">
                DIGITAL INVITATIONS, REIMAGINED
              </p>
              <p className="font-editorial text-4xl sm:text-5xl lg:text-5xl font-medium leading-[1.06] tracking-tight drop-shadow-sm">
                Every celebration <br />
                <span className="italic text-[#CFE6FA]">deserves an entrance.</span>
              </p>
              <div className="mt-6 inline-flex items-center gap-2 text-[10px] tracking-[0.26em] uppercase text-white/85">
                <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                Scroll down to enter the clouds
              </div>
            </div>
          </div>

          {/* Bottom-Center Consistent Primary CTA */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4 pointer-events-auto">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#142233] text-xs font-semibold tracking-[0.18em] uppercase shadow-xl hover:bg-[#EAF3FC] transition duration-300"
            >
              <span>Create Your Invitation</span>
              <span className="w-6 h-6 rounded-full bg-[#2D6FA8] text-white grid place-items-center">
                <Plane className="w-3 h-3" />
              </span>
            </Link>
            <a
              href="#templates"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-black/40 border border-white/30 text-white text-xs font-semibold tracking-[0.16em] uppercase backdrop-blur-md hover:bg-black/55 transition duration-300"
            >
              Explore Templates
            </a>
          </div>
        </div>

        {/* OPENING INVITATION CARD INSIDE THE CLOUDS */}
        <div
          className="absolute inset-0 z-30 flex items-center justify-center px-5"
          style={{
            opacity: cardP,
            pointerEvents: cardP > 0.35 ? "auto" : "none",
            transform: `translateY(${(1 - cardP) * 40}px) scale(${0.92 + cardP * 0.08})`,
          }}
          aria-hidden={cardP <= 0.35}
        >
          <div className="relative w-full max-w-2xl rounded-[32px] bg-white/88 backdrop-blur-xl border border-white/90 shadow-[0_32px_90px_rgba(20,34,51,0.22)] overflow-hidden text-center p-8 sm:p-12">
            {/* Animated top seal bar */}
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
              Digital Invitations, Reimagined
            </div>

            <h2 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight text-[#142233] leading-[1.08]">
              Every celebration <br />
              <span className="italic text-[#2D6FA8]">deserves an entrance.</span>
            </h2>

            <p className="max-w-lg mx-auto mt-5 text-sm sm:text-base text-[#3E556D] leading-relaxed">
              Create beautiful animated invitations that turn every special moment into an experience worth remembering — with live countdowns and real-time RSVPs.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#142233] text-white text-xs font-semibold tracking-[0.2em] uppercase shadow-lg hover:bg-[#1E3550] transition duration-300"
              >
                Create Your Invitation
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#templates"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#2D6FA8]/35 bg-white/95 text-[#142233] text-xs font-semibold tracking-[0.2em] uppercase hover:border-[#2D6FA8] transition duration-300"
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
