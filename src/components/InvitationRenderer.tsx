"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Check, MapPin, Share2, Sparkles, X } from "lucide-react";
import type { InvitationData } from "@/lib/templates";
import GulabiBloomCard from "@/components/GulabiBloomCard";
import ScratchRevealCard from "@/components/ScratchRevealCard";

interface InvitationRendererProps {
  data: InvitationData;
  previewMode?: boolean;
  replayKey?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  swayOffset: number;
  color: string;
  life: number;
  decay: number;
  isBurst: boolean;
}

export default function InvitationRenderer({
  data,
  previewMode = false,
  replayKey = 0,
}: InvitationRendererProps) {
  const isDark = data.templateId === "midnight-gala";
  const isBirthday = data.templateId === "confetti-bash";
  const accent = data.accentColor || "#B69558";

  const [isOpened, setIsOpened] = useState(false);
  const [curtainHidden, setCurtainHidden] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState("");
  const [toast, setToast] = useState("");

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [attending, setAttending] = useState("yes");
  const [guestCount, setGuestCount] = useState(2);
  const [message, setMessage] = useState("");

  const [countdown, setCountdown] = useState({ days: "00", hours: "00", minutes: "00", seconds: "00" });

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Reset opening curtain when replayKey changes in studio
  useEffect(() => {
    setIsOpened(false);
    setCurtainHidden(false);
  }, [replayKey]);

  // Live countdown timer
  useEffect(() => {
    const target = new Date(data.eventDate || "2027-02-14T19:00").getTime();
    const update = () => {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(d).padStart(2, "0"),
        hours: String(h).padStart(2, "0"),
        minutes: String(m).padStart(2, "0"),
        seconds: String(s).padStart(2, "0"),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [data.eventDate]);

  // Floating petals / confetti canvas
  useEffect(() => {
    if (!data.particlesEnabled) {
      particlesRef.current = [];
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = isBirthday
      ? ["rgba(200,125,85,0.6)", "rgba(218,175,105,0.6)", "rgba(230,150,145,0.55)", "rgba(170,190,175,0.55)"]
      : isDark
      ? ["rgba(214,188,136,0.55)", "rgba(255,245,220,0.45)", "rgba(182,149,88,0.5)"]
      : ["rgba(198,165,107,0.55)", "rgba(218,190,138,0.5)", "rgba(214,152,120,0.45)", "rgba(235,221,195,0.65)"];

    const resize = () => {
      const parent = containerRef.current;
      canvas.width = previewMode && parent ? parent.clientWidth : window.innerWidth;
      canvas.height = previewMode && parent ? parent.clientHeight : window.innerHeight;
    };
    resize();

    const makePetal = (burst = false): Particle => {
      if (burst) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 6;
        return {
          x: canvas.width / 2,
          y: canvas.height / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 4 + Math.random() * 5,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.14,
          swayOffset: 0,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1,
          decay: 0.01 + Math.random() * 0.008,
          isBurst: true,
        };
      }
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.35 + Math.random() * 0.65,
        size: 3.5 + Math.random() * 4.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        swayOffset: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0,
        isBurst: false,
      };
    };

    const count = previewMode ? 14 : 26;
    particlesRef.current = Array.from({ length: count }, () => makePetal(false));

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.isBurst) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.09;
          p.vx *= 0.985;
          p.rotation += p.rotSpeed;
          p.life -= p.decay;
          if (p.life <= 0) {
            list.splice(i, 1);
            continue;
          }
        } else {
          p.swayOffset += 0.015;
          p.x += p.vx + Math.sin(p.swayOffset) * 0.3;
          p.y += p.vy;
          p.rotation += p.rotSpeed;
          if (p.y > canvas.height + 16) {
            p.y = -16;
            p.x = Math.random() * canvas.width;
          }
          if (p.x > canvas.width + 16) p.x = -16;
          if (p.x < -16) p.x = canvas.width + 16;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.isBurst ? Math.max(0, p.life) : 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    render();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [data.particlesEnabled, isBirthday, isDark, previewMode]);

  const triggerBurst = (amount = 46) => {
    const canvas = canvasRef.current;
    if (!canvas || !data.particlesEnabled) return;
    const colors = isBirthday
      ? ["rgba(200,125,85,0.8)", "rgba(218,175,105,0.8)", "rgba(230,150,145,0.75)"]
      : ["rgba(198,165,107,0.85)", "rgba(218,190,138,0.8)", "rgba(214,152,120,0.75)"];
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      particlesRef.current.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 4 + Math.random() * 5.5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
        swayOffset: 0,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.01 + Math.random() * 0.008,
        isBurst: true,
      });
    }
  };

  const handleOpen = () => {
    if (isOpened) return;
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
      if (containerRef.current.parentElement) {
        containerRef.current.parentElement.scrollTop = 0;
      }
    }
    triggerBurst(52);
    setIsOpened(true);
    setTimeout(() => setCurtainHidden(true), 1050);
  };

  const formattedDate = useMemo(() => {
    const d = new Date(data.eventDate || "2027-02-14T19:00");
    if (Number.isNaN(d.getTime())) return { short: "14 . 02 . 27", full: "Sunday, 14th February 2027", time: "7:00 PM ONWARDS" };
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yy = String(d.getFullYear()).slice(-2);
    const full = d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const monthDayYear = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const weekday = d.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase();
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) + " ONWARDS";
    return { short: `${dd} . ${mm} . ${yy}`, full, monthDayYear, weekday, time };
  }, [data.eventDate]);

  const googleCalHref = useMemo(() => {
    const start = new Date(data.eventDate || "2027-02-14T19:00");
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
    const fmt = (dt: Date) => dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: `${data.title} — ${data.subtitle}`,
      dates: `${fmt(start)}/${fmt(end)}`,
      details: data.storyQuote,
      location: `${data.venueName}, ${data.venueAddress}`,
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, [data]);

  const downloadICS = () => {
    const start = new Date(data.eventDate || "2027-02-14T19:00");
    const end = new Date(start.getTime() + 4 * 60 * 60 * 1000);
    const fmt = (dt: Date) => dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${data.title} — ${data.subtitle}`,
      `DESCRIPTION:${data.storyQuote}`,
      `LOCATION:${data.venueName}, ${data.venueAddress}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.slug || "invitation"}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Calendar invite downloaded");
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: data.title, text: data.subtitle, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Invitation link copied");
    } catch {
      showToast("Copy the page URL to share");
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewMode) {
      setRsvpDone(true);
      triggerBurst(36);
      return;
    }

    setRsvpSubmitting(true);
    setRsvpError("");
    try {
      const res = await fetch(`/api/public/${encodeURIComponent(data.slug)}/rsvp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestName, email: guestEmail, attending, guestCount, message }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not submit RSVP");
      setRsvpDone(true);
      triggerBurst(40);
    } catch (err) {
      setRsvpError(err instanceof Error ? err.message : "Failed to submit RSVP");
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const initials = data.title
    .split(/&|\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join(" & ");

  const bgClass = isDark ? "bg-[#121110] text-[#FAF7F0]" : isBirthday ? "bg-[#FDF7F2] text-[#261E1B]" : "bg-[#FAF7F0] text-[#1E1B18]";
  const cardClass = isDark
    ? "bg-[#1C1A17]/90 border-[#D6BC88]/25 text-[#FAF7F0]"
    : "bg-white/90 border-[#B69558]/25 text-[#1E1B18]";
  const mutedClass = isDark ? "text-[#B8AFA2]" : "text-[#756B5F]";

  const rsvpModal = rsvpOpen ? (
    <div
      className={`${previewMode ? "absolute" : "fixed"} inset-0 z-50 bg-black/50 backdrop-blur-sm grid place-items-center p-4`}
      onClick={(e) => {
        if (e.target === e.currentTarget) setRsvpOpen(false);
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#FAF7F0] text-[#1E1B18] border border-[#B69558]/35 p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => setRsvpOpen(false)}
          className="absolute top-4 right-4 text-[#756B5F] hover:text-[#1E1B18] cursor-pointer"
          aria-label="Close RSVP modal"
        >
          <X className="w-5 h-5" />
        </button>

        {rsvpDone ? (
          <div className="text-center py-6">
            <div
              className="w-14 h-14 rounded-full mx-auto mb-4 grid place-items-center text-white"
              style={{ backgroundColor: accent }}
            >
              <Check className="w-7 h-7" />
            </div>
            <h3 className="font-editorial text-3xl">Thank You!</h3>
            <p className="text-sm text-[#4A433B] mt-2">
              {previewMode
                ? "Preview RSVP submitted! On your live link, guest responses are saved to your Dashboard."
                : "Your response has been recorded. We look forward to celebrating with you!"}
            </p>
          </div>
        ) : (
          <form onSubmit={handleRsvpSubmit} className="space-y-4">
            <div className="text-center">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#756B5F]">KINDLY RESPOND</p>
              <h3 className="font-editorial text-3xl mt-1">RSVP</h3>
            </div>

            {rsvpError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {rsvpError}
              </p>
            )}

            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#756B5F] mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g., Ananya Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm outline-none focus:border-[#8D6E37]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] tracking-[0.18em] uppercase text-[#756B5F] mb-1">
                  Attending
                </label>
                <select
                  value={attending}
                  onChange={(e) => setAttending(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm outline-none"
                >
                  <option value="yes">Joyfully Accepts</option>
                  <option value="maybe">Tentative</option>
                  <option value="no">Regretfully Declines</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] tracking-[0.18em] uppercase text-[#756B5F] mb-1">
                  Guests
                </label>
                <select
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm outline-none"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Guest" : "Guests"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#756B5F] mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm outline-none focus:border-[#8D6E37]"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#756B5F] mb-1">
                Message / Wishes
              </label>
              <textarea
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a blessing or note..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm outline-none focus:border-[#8D6E37]"
              />
            </div>

            <button
              type="submit"
              disabled={rsvpSubmitting}
              className="w-full py-3 rounded-full bg-[#1E1B18] text-white text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {rsvpSubmitting ? "SENDING..." : "CONFIRM RESPONSE"}
            </button>
          </form>
        )}
      </div>
    </div>
  ) : null;

  if (data.templateId === "gulabi-bloom") {
    return (
      <div className={previewMode ? "relative h-full" : "relative"}>
        {toast && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#1E1B18] text-white text-xs tracking-widest uppercase shadow-xl">
            {toast}
          </div>
        )}
        <GulabiBloomCard
          data={data}
          previewMode={previewMode}
          replayKey={replayKey}
          countdown={countdown}
          formattedDate={formattedDate}
          googleCalHref={googleCalHref}
          onDownloadICS={downloadICS}
          onOpenRsvp={() => setRsvpOpen(true)}
          onShare={handleShare}
        />
        {rsvpModal}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-x-hidden ${
        previewMode
          ? curtainHidden
            ? "h-full overflow-y-auto"
            : "h-full overflow-hidden"
          : "min-h-screen"
      } ${bgClass}`}
    >
      {/* Floating Petals / Confetti Canvas */}
      <canvas
        ref={canvasRef}
        className={`${previewMode ? "absolute" : "fixed"} inset-0 w-full h-full pointer-events-none z-40`}
        aria-hidden="true"
      />

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#1E1B18] text-white text-xs tracking-widest uppercase shadow-xl">
          {toast}
        </div>
      )}

      {/* =========================================================
          GATEFOLD / ENVELOPE OPENING CURTAIN
         ========================================================= */}
      {!curtainHidden && (
        <div
          className={`${previewMode ? "absolute inset-0 h-full" : "fixed inset-0"} z-30 flex flex-col ${
            isOpened ? "pointer-events-none" : ""
          }`}
        >
          <div
            className={`relative flex-1 flex items-end justify-center pb-16 transition-transform duration-1000 ease-[cubic-bezier(0.77,0,0.175,1)] ${
              isDark ? "bg-[#181614]" : "bg-gradient-to-b from-[#FCF9F2] to-[#F4EEE1]"
            } ${isOpened ? "-translate-y-[105%]" : "translate-y-0"}`}
          >
            <div className="absolute inset-4 bottom-0 border border-b-0 pointer-events-none" style={{ borderColor: `${accent}44` }} />
            <div className="text-center px-6 z-10">
              <p className={`text-[10px] tracking-[0.3em] uppercase ${mutedClass}`}>SAVE THE DATE</p>
              <h2 className="font-script text-5xl sm:text-6xl my-2" style={{ color: isDark ? "#FAF7F0" : "#1E1B18" }}>
                You’re invited
              </h2>
              <p className="text-[11px] tracking-[0.32em] uppercase font-medium" style={{ color: accent }}>
                {data.title}
              </p>
            </div>
          </div>

          {/* Center Wax Seal Button */}
          <button
            type="button"
            onClick={handleOpen}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-28 h-28 rounded-full grid place-items-center cursor-pointer transition-all duration-500 ${
              isOpened ? "scale-125 opacity-0" : "hover:scale-105"
            }`}
            aria-label="Open invitation"
          >
            <span className="absolute inset-0 rounded-full border animate-seal-pulse" style={{ borderColor: accent }} />
            <span
              className="w-24 h-24 rounded-full flex flex-col items-center justify-center text-white shadow-xl border border-white/30"
              style={{ background: `radial-gradient(circle at 32% 30%, #DFC695 0%, ${accent} 60%, #7A5E2E 100%)` }}
            >
              <span className="font-editorial text-xl tracking-wider">{initials || "★"}</span>
              <span className="text-[8px] tracking-[0.22em] font-semibold mt-1 opacity-90">TAP TO OPEN</span>
            </span>
          </button>

          <div
            className={`relative flex-1 flex items-start justify-center pt-16 transition-transform duration-1000 ease-[cubic-bezier(0.77,0,0.175,1)] ${
              isDark ? "bg-[#181614]" : "bg-gradient-to-t from-[#FCF9F2] to-[#F4EEE1]"
            } ${isOpened ? "translate-y-[105%]" : "translate-y-0"}`}
          >
            <div className="absolute inset-4 top-0 border border-t-0 pointer-events-none" style={{ borderColor: `${accent}44` }} />
            <div className="text-center px-6 z-10">
              <p className="font-editorial text-2xl tracking-[0.18em]">{formattedDate.short}</p>
              <p className={`text-[10px] tracking-[0.28em] uppercase mt-1.5 ${mutedClass}`}>{data.venueName}</p>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MAIN INVITATION CONTENT
         ========================================================= */}
      <div className="relative z-10 pb-28">
        {/* Rotating Mandala Watermark */}
        <div
          className="pointer-events-none fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] opacity-[0.055]"
          style={{ color: accent }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 200 200" fill="none" className="w-full h-full animate-spin-slow">
            <circle cx="100" cy="100" r="92" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 4" />
            <circle cx="100" cy="100" r="72" stroke="currentColor" strokeWidth="0.5" />
            <path d="M100 8 C112 36, 112 64, 100 92 C88 64, 88 36, 100 8Z" stroke="currentColor" strokeWidth="0.5" />
            <path d="M100 192 C112 164, 112 136, 100 108 C88 136, 88 164, 100 192Z" stroke="currentColor" strokeWidth="0.5" />
            <path d="M8 100 C36 88, 64 88, 92 100 C64 112, 36 112, 8 100Z" stroke="currentColor" strokeWidth="0.5" />
            <path d="M192 100 C164 88, 136 88, 108 100 C136 112, 164 112, 192 100Z" stroke="currentColor" strokeWidth="0.5" />
          </svg>
        </div>

        {/* HERO */}
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center text-center px-6 py-16">
          <p className={`text-[10px] tracking-[0.3em] uppercase ${mutedClass}`}>SAVE THE DATE</p>
          <p className="font-editorial text-3xl sm:text-4xl tracking-[0.16em] mt-2">{formattedDate.short}</p>

          {/* Arch Portrait / Cover */}
          {data.blessingText && (
            <p className="text-lg sm:text-xl mb-3 opacity-85" style={{ color: accent }}>
              {data.blessingText}
            </p>
          )}
          <div className="relative w-60 sm:w-72 my-7">
            <div
              className="rounded-t-full rounded-b-2xl overflow-hidden border p-2 shadow-lg animate-gentle-float"
              style={{ borderColor: `${accent}55`, backgroundColor: isDark ? "#1C1A17" : "#FFFFFF" }}
            >
              <img
                src={data.coverImage || "/assets/couple-hero.jpg"}
                alt={data.title}
                className="w-full aspect-[4/5] object-cover rounded-t-full rounded-b-xl"
              />
            </div>
          </div>

          <p className={`text-[10px] tracking-[0.28em] uppercase ${mutedClass}`}>{data.subtitle}</p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-normal tracking-wide mt-2 mb-5">
            {data.title}
          </h1>

          <div className={`inline-flex flex-col items-center px-7 py-3.5 rounded-2xl border shadow-sm backdrop-blur-md ${cardClass}`}>
            <span className="text-[9px] tracking-[0.25em] uppercase font-semibold" style={{ color: accent }}>
              {data.hostLine}
            </span>
            <span className="font-editorial text-xl mt-0.5">{formattedDate.full}</span>
            <span className={`text-[9px] tracking-[0.22em] uppercase mt-0.5 ${mutedClass}`}>
              {formattedDate.time}
            </span>
          </div>
        </section>

        {/* STORY / INVITATION COPY */}
        <section className="max-w-lg mx-auto px-6 py-12 text-center">
          <div className="w-24 h-px mx-auto mb-6" style={{ backgroundColor: `${accent}66` }} />
          <p className={`text-[10px] tracking-[0.28em] uppercase ${mutedClass}`}>{data.hostLine}</p>
          <p className="font-editorial text-2xl sm:text-3xl leading-relaxed mt-4 italic opacity-90">
            “{data.storyQuote}”
          </p>
        </section>

        {/* SCRATCH TO REVEAL DATE CARD */}
        <section className="max-w-lg mx-auto px-6 py-10">
          <ScratchRevealCard
            dateLabel={formattedDate.monthDayYear ?? formattedDate.full}
            weekdayLabel={formattedDate.weekday ?? "CELEBRATION"}
            timeLabel={formattedDate.time}
            accent={accent}
            isDark={isDark}
          />
        </section>

        {/* LIVE COUNTDOWN */}
        <section className="max-w-lg mx-auto px-6 py-10 text-center">
          <p className={`text-[10px] tracking-[0.28em] uppercase ${mutedClass}`}>COUNTING EVERY MOMENT</p>
          <h2 className="font-editorial text-3xl mt-1 mb-6">Until The Celebration</h2>

          <div className={`rounded-2xl border p-6 shadow-md ${cardClass}`}>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "DAYS", value: countdown.days },
                { label: "HOURS", value: countdown.hours },
                { label: "MINUTES", value: countdown.minutes },
                { label: "SECONDS", value: countdown.seconds },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center">
                  <span className="font-editorial text-3xl sm:text-4xl tabular-nums">{item.value}</span>
                  <span className={`text-[9px] tracking-[0.22em] mt-1.5 ${mutedClass}`}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MULTI-EVENT ITINERARY (TORN-PAPER TIMELINE) */}
        {data.events && data.events.length > 0 && (
          <section className="max-w-lg mx-auto px-6 py-10 text-center">
            <div
              className={`rounded-3xl border px-6 py-9 shadow-md ${cardClass}`}
              style={{
                borderStyle: "dashed",
                borderColor: `${accent}55`,
              }}
            >
              <p className={`text-[10px] tracking-[0.28em] uppercase ${mutedClass}`}>
                CELEBRATION SCHEDULE
              </p>
              <h2 className="font-script text-4xl sm:text-5xl mt-1 mb-7" style={{ color: accent }}>
                Schedule of Events
              </h2>

              <div className="relative max-w-xs mx-auto space-y-6 text-left">
                <div
                  className="absolute left-[4.3rem] top-2 bottom-2 w-px"
                  style={{ backgroundColor: `${accent}44` }}
                  aria-hidden="true"
                />
                {data.events.map((ev, idx) => (
                  <div key={`${ev.name}-${idx}`} className="relative flex items-start gap-5">
                    <div className="w-14 shrink-0 text-right pt-0.5">
                      <p className="font-editorial text-sm font-semibold" style={{ color: accent }}>
                        {ev.time.replace(/\s*Onwards/i, "")}
                      </p>
                      <p className={`text-[9px] uppercase tracking-wider ${mutedClass}`}>
                        {ev.date}
                      </p>
                    </div>
                    <span
                      className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ring-4"
                      style={{
                        backgroundColor: accent,
                        boxShadow: `0 0 0 4px ${isDark ? "#1C1A17" : "#FFFFFF"}`,
                      }}
                    />
                    <div>
                      <h3 className="font-editorial text-xl">{ev.name}</h3>
                      <p className={`text-xs mt-0.5 ${mutedClass}`}>{ev.venue}</p>
                    </div>
                  </div>
                ))}
              </div>

              {data.dressCode && (
                <div className="mt-8 pt-6 border-t" style={{ borderColor: `${accent}33` }}>
                  <p className="font-script text-3xl" style={{ color: accent }}>
                    Dress Code
                  </p>
                  <p className={`text-xs mt-1.5 leading-relaxed ${mutedClass}`}>
                    {data.dressCode}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* VENUE & STYLIZED MAP */}
        <section className="max-w-lg mx-auto px-6 py-10 text-center">
          <p className={`text-[10px] tracking-[0.28em] uppercase ${mutedClass}`}>THE VENUE</p>
          <h2 className="font-editorial text-3xl sm:text-4xl mt-1">{data.venueName}</h2>
          <p className={`font-editorial text-lg mt-2 mb-6 ${mutedClass}`}>{data.venueAddress}</p>

          <div
            className="relative rounded-2xl overflow-hidden border shadow-md mb-6"
            style={{ borderColor: `${accent}44`, backgroundColor: isDark ? "#1C1A17" : "#EFE7D6" }}
          >
            <svg viewBox="0 0 600 280" className="w-full h-auto block">
              <rect width="600" height="280" fill={isDark ? "#1B1916" : "#EFE7D6"} />
              <path d="M0 0 H190 L165 100 H0 Z" fill={isDark ? "#23201C" : "#E6DEC9"} />
              <path d="M220 0 H430 L400 85 H200 Z" fill={isDark ? "#211E1A" : "#E8E0CD"} />
              <path d="M460 0 H600 V125 H435 Z" fill={isDark ? "#24201B" : "#E3DAC4"} />
              <path
                d="M495 -10 C455 65, 535 125, 475 200 C435 245, 465 270, 445 295"
                fill="none"
                stroke={isDark ? "#2B2620" : "#D8CDB4"}
                strokeWidth="30"
              />
              <g stroke={isDark ? "#332E27" : "#FAF7F0"} strokeLinecap="round" fill="none">
                <path d="M-10 110 L610 140" strokeWidth="11" />
                <path d="M210 -10 L145 290" strokeWidth="9" />
                <path d="M445 -10 L380 290" strokeWidth="8" />
              </g>
            </svg>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid place-items-center pointer-events-none">
              <span className="absolute w-11 h-11 rounded-full animate-pin-ripple" style={{ backgroundColor: `${accent}55` }} />
              <MapPin className="w-8 h-8 relative z-10 drop-shadow" style={{ color: accent }} />
            </div>

            <a
              href={data.mapUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3.5 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full bg-white/95 text-[#1E1B18] text-[10px] font-semibold tracking-[0.2em] uppercase shadow-md hover:scale-105 transition"
            >
              OPEN IN MAPS
            </a>
          </div>

          {/* Calendar & RSVP CTAs */}
          <div className="flex flex-col gap-3 max-w-xs mx-auto">
            <button
              type="button"
              onClick={downloadICS}
              className="w-full py-3.5 px-6 rounded-full text-xs font-semibold tracking-[0.2em] uppercase text-white shadow-md cursor-pointer transition hover:-translate-y-0.5"
              style={{ backgroundColor: isDark ? accent : "#1E1B18", color: isDark ? "#121110" : "#FFFFFF" }}
            >
              ADD TO CALENDAR
            </button>
            <a
              href={googleCalHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-3.5 px-6 rounded-full text-xs font-semibold tracking-[0.2em] uppercase border transition hover:-translate-y-0.5 ${cardClass}`}
            >
              GOOGLE CALENDAR
            </a>
            <button
              type="button"
              onClick={() => {
                setRsvpDone(false);
                setRsvpOpen(true);
              }}
              className="w-full py-3.5 px-6 rounded-full text-xs font-semibold tracking-[0.2em] uppercase text-white shadow-md cursor-pointer transition hover:-translate-y-0.5"
              style={{ background: `linear-gradient(135deg, ${accent}, #8D6E37)` }}
            >
              RSVP FOR THE EVENING
            </button>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="relative py-20 px-6 text-center overflow-hidden">
          <img
            src="/assets/venue-bokeh.jpg"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-35"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? "linear-gradient(to bottom, #121110 0%, rgba(18,17,16,0.65) 100%)"
                : "linear-gradient(to bottom, #FAF7F0 0%, rgba(250,247,240,0.55) 100%)",
            }}
          />
          <div className="relative z-10">
            <p className={`text-[10px] tracking-[0.28em] uppercase ${mutedClass}`}>SEE YOU THERE</p>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-2">{data.title}</h2>
            <p className={`text-[11px] tracking-[0.26em] uppercase mt-2 ${mutedClass}`}>
              {formattedDate.short} &middot; {data.venueName}
            </p>
          </div>
        </footer>
      </div>

      {/* FLOATING BOTTOM ACTION PILL BAR */}
      {isOpened && (
        <div
          className={`${
            previewMode ? "sticky bottom-3 mx-auto w-fit" : "fixed bottom-5 left-1/2 -translate-x-1/2"
          } z-30 flex items-center gap-1.5 p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#B69558]/30 shadow-xl`}
        >
          <button
            type="button"
            onClick={downloadICS}
            className="px-4 py-2 rounded-full bg-[#1E1B18] text-white text-[10px] font-semibold tracking-[0.18em] uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3 h-3" /> SAVE DATE
          </button>
          <button
            type="button"
            onClick={() => {
              setRsvpDone(false);
              setRsvpOpen(true);
            }}
            className="px-4 py-2 rounded-full text-[10px] font-semibold tracking-[0.18em] uppercase text-white cursor-pointer"
            style={{ backgroundColor: accent }}
          >
            RSVP
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="px-3.5 py-2 rounded-full bg-[#FAF7F0] text-[#1E1B18] border border-[#1E1B18]/10 text-[10px] font-semibold tracking-[0.16em] uppercase flex items-center gap-1 cursor-pointer"
          >
            <Share2 className="w-3 h-3" /> SHARE
          </button>
        </div>
      )}

      {/* RSVP MODAL */}
      {rsvpModal}
    </div>
  );
}
