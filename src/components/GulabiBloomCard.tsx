"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Calendar, Check, MapPin, Music, Pause, Share2, Sparkles } from "lucide-react";
import type { InvitationData } from "@/lib/templates";

interface GulabiBloomCardProps {
  data: InvitationData;
  previewMode?: boolean;
  replayKey?: number;
  countdown: { days: string; hours: string; minutes: string; seconds: string };
  formattedDate: { short: string; full: string; time: string };
  googleCalHref: string;
  onDownloadICS: () => void;
  onOpenRsvp: () => void;
  onShare: () => void;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  sway: number;
  color: string;
  life: number;
  decay: number;
  isBurst: boolean;
}

/**
 * Delicate botanical corner cluster of crimson roses, blush buds & sage leaves.
 */
function RoseCluster({
  className = "",
  flipX = false,
  flipY = false,
  accent = "#9E2A2B",
}: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
  accent?: string;
}) {
  const scaleX = flipX ? -1 : 1;
  const scaleY = flipY ? -1 : 1;
  return (
    <svg
      viewBox="0 0 120 120"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: `scale(${scaleX}, ${scaleY})` }}
      aria-hidden="true"
    >
      {/* Sage leaves */}
      <path d="M18 68 C6 54, 10 34, 28 38 C32 50, 28 62, 18 68Z" fill="#6B7A54" opacity="0.88" />
      <path d="M58 20 C68 6, 88 10, 82 28 C70 32, 62 28, 58 20Z" fill="#5B6946" opacity="0.88" />
      <path d="M38 56 C46 72, 68 74, 72 56 C58 50, 46 50, 38 56Z" fill="#788860" opacity="0.82" />
      {/* Stems */}
      <path d="M12 104 Q28 62 64 24" stroke="#5B6946" strokeWidth="1.6" fill="none" opacity="0.7" />
      <path d="M24 94 Q52 72 92 48" stroke="#6B7A54" strokeWidth="1.2" fill="none" opacity="0.65" />
      {/* Tiny white jasmine accents */}
      <g transform="translate(88, 44)">
        <circle cx="0" cy="-4" r="2.6" fill="#FFFDF8" />
        <circle cx="4" cy="0" r="2.6" fill="#FFFDF8" />
        <circle cx="0" cy="4" r="2.6" fill="#FFFDF8" />
        <circle cx="-4" cy="0" r="2.6" fill="#FFFDF8" />
        <circle cx="0" cy="0" r="1.5" fill="#D4A359" />
      </g>
      {/* Main Crimson Rose */}
      <g transform="translate(36, 40)">
        <circle cx="0" cy="0" r="17" fill={accent} />
        <circle cx="-4" cy="-3" r="12" fill="#B83B45" opacity="0.85" />
        <path d="M-9 -4 C-4 -12, 8 -10, 10 -1 C8 8, -4 10, -9 2" fill="#D45B64" opacity="0.7" />
        <path d="M-5 -2 C-1 -7, 6 -5, 5 1 C3 6, -4 5, -5 -2Z" fill="#821D22" opacity="0.85" />
        <circle cx="0" cy="-1" r="3" fill="#5E1115" opacity="0.8" />
      </g>
      {/* Secondary Blush/Rose Bud */}
      <g transform="translate(62, 62)">
        <circle cx="0" cy="0" r="10" fill="#C9525A" />
        <path d="M-6 -2 C-2 -8, 6 -6, 6 1 C4 6, -4 6, -6 -2Z" fill={accent} opacity="0.85" />
        <circle cx="0" cy="-1" r="2.5" fill="#7A1C21" />
      </g>
    </svg>
  );
}

/**
 * Horizontal floral divider sprig.
 */
function FloralSprigDivider({ accent = "#9E2A2B" }: { accent?: string }) {
  return (
    <svg viewBox="0 0 220 44" className="w-44 h-9 mx-auto my-2 pointer-events-none select-none" aria-hidden="true">
      <path d="M22 22 Q70 20 110 22 Q150 24 198 22" stroke="#6B7A54" strokeWidth="1.2" fill="none" opacity="0.7" />
      <path d="M72 21 C64 11, 52 13, 56 22 C62 24, 68 23, 72 21Z" fill="#6B7A54" opacity="0.8" />
      <path d="M148 23 C156 13, 168 15, 164 24 C158 26, 152 25, 148 23Z" fill="#6B7A54" opacity="0.8" />
      <path d="M88 22 C82 31, 70 30, 74 21Z" fill="#7E8D65" opacity="0.75" />
      <path d="M132 22 C138 31, 150 30, 146 21Z" fill="#7E8D65" opacity="0.75" />
      <g transform="translate(110, 21)">
        <circle cx="0" cy="0" r="10.5" fill={accent} />
        <circle cx="-2" cy="-2" r="7" fill="#C84B53" opacity="0.85" />
        <circle cx="0" cy="-1" r="3" fill="#6E161B" />
      </g>
      <circle cx="42" cy="21" r="3" fill="#E8B4B8" />
      <circle cx="178" cy="22" r="3" fill="#E8B4B8" />
    </svg>
  );
}

/**
 * Interactive HTML5 Canvas Scratch-to-Reveal Foil Card.
 */
function ScratchRevealCard({
  title,
  dateFull,
  dateShort,
  timeStr,
  venueName,
  accent,
  replayKey,
  onRevealed,
}: {
  title: string;
  dateFull: string;
  dateShort: string;
  timeStr: string;
  venueName: string;
  accent: string;
  replayKey: number;
  onRevealed: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [revealed, setRevealed] = useState(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = "source-over";

    // Rose-gold metallic foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#F3D6D8");
    grad.addColorStop(0.32, "#E4B2B6");
    grad.addColorStop(0.55, "#F7E2E3");
    grad.addColorStop(0.82, "#D99CA2");
    grad.addColorStop(1, "#ECC5C8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed foil lines
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.45, h);
      ctx.stroke();
    }

    // Inner hairline border
    ctx.strokeStyle = "rgba(158, 42, 43, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Center prompt text
    ctx.fillStyle = "rgba(92, 42, 46, 0.72)";
    ctx.font = "600 11px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S C R A T C H   T O   R E V E A L", w / 2, h / 2);
  }, []);

  useEffect(() => {
    setRevealed(false);
    paintFoil();
  }, [replayKey, paintFoil]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    const step = 16; // sample every 4th pixel (4 channels * 4)
    for (let i = 3; i < pixels.length; i += step) {
      if (pixels[i] < 40) transparent++;
    }
    const totalSampled = pixels.length / step;
    if (transparent / totalSampled > 0.42) {
      setRevealed(true);
      onRevealed();
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 38;

    if (lastPtRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 19, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPtRef.current = { x, y };
  };

  return (
    <div className="relative w-full max-w-[310px] mx-auto my-4">
      {/* Four-corner crimson rose clusters framing the scratch card */}
      <RoseCluster className="w-16 h-16 absolute -top-5 -left-5 z-20" accent={accent} />
      <RoseCluster className="w-16 h-16 absolute -top-5 -right-5 z-20" flipX accent={accent} />
      <RoseCluster className="w-16 h-16 absolute -bottom-5 -left-5 z-20" flipY accent={accent} />
      <RoseCluster className="w-16 h-16 absolute -bottom-5 -right-5 z-20" flipX flipY accent={accent} />

      {/* Inner revealed Save the Date card */}
      <div
        className="relative rounded-2xl border bg-[#FCF8F2] px-5 py-7 text-center shadow-[0_12px_32px_rgba(44,34,30,0.12)] overflow-hidden"
        style={{ borderColor: `${accent}44` }}
      >
        <p className="text-[9px] tracking-[0.26em] uppercase text-[#7A6B60]">
          THE WEDDING OF {title.toUpperCase()}
        </p>
        <p className="font-script text-3xl sm:text-4xl mt-2" style={{ color: accent }}>
          {dateFull}
        </p>
        <p className="font-editorial italic text-sm text-[#6B5D53] mt-1">{dateShort}</p>
        <div className="w-14 h-px mx-auto my-3" style={{ backgroundColor: `${accent}44` }} />
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#5C4E45]">
          {timeStr} &middot; {venueName}
        </p>

        {/* Scratchable Rose-Gold Foil Canvas */}
        <canvas
          ref={canvasRef}
          width={310}
          height={176}
          onPointerDown={(e) => {
            if (revealed) return;
            isDrawingRef.current = true;
            lastPtRef.current = null;
            (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current || revealed) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            if (!isDrawingRef.current) return;
            isDrawingRef.current = false;
            lastPtRef.current = null;
            checkProgress();
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            lastPtRef.current = null;
          }}
          style={{ touchAction: "none" }}
          className={`absolute inset-0 w-full h-full rounded-2xl cursor-crosshair transition-opacity duration-700 z-10 ${
            revealed ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={() => {
            setRevealed(true);
            onRevealed();
          }}
          className="mt-2.5 text-[10px] tracking-[0.22em] uppercase text-[#8B7A6E] hover:text-[#9E2A2B] underline underline-offset-4 cursor-pointer"
        >
          Or tap to reveal
        </button>
      )}
    </div>
  );
}

export default function GulabiBloomCard({
  data,
  previewMode = false,
  replayKey = 0,
  countdown,
  formattedDate,
  googleCalHref,
  onDownloadICS,
  onOpenRsvp,
  onShare,
}: GulabiBloomCardProps) {
  const accent = data.accentColor || "#9E2A2B";
  const [introDone, setIntroDone] = useState(false);
  const [bloomStage, setBloomStage] = useState<0 | 1 | 2>(0);
  const [musicOn, setMusicOn] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Petal[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Replay reset
  useEffect(() => {
    setIntroDone(false);
    setBloomStage(0);
    const t1 = setTimeout(() => setBloomStage(1), 450);
    const t2 = setTimeout(() => setBloomStage(2), 1450);
    const t3 = setTimeout(() => setIntroDone(true), 3400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [replayKey]);

  // Ambient falling crimson & blush rose petals
  useEffect(() => {
    if (!data.particlesEnabled) {
      particlesRef.current = [];
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = [
      "rgba(158, 42, 43, 0.72)",
      "rgba(196, 75, 85, 0.65)",
      "rgba(235, 180, 184, 0.72)",
      "rgba(255, 245, 236, 0.85)",
    ];

    const resize = () => {
      const parent = containerRef.current;
      canvas.width = previewMode && parent ? parent.clientWidth : window.innerWidth;
      canvas.height = previewMode && parent ? parent.clientHeight : window.innerHeight;
    };
    resize();

    const makePetal = (): Petal => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 0.45 + Math.random() * 0.75,
      size: 4 + Math.random() * 4.5,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      sway: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
      life: 1,
      decay: 0,
      isBurst: false,
    });

    particlesRef.current = Array.from({ length: previewMode ? 14 : 24 }, makePetal);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.isBurst) {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.08;
          p.vx *= 0.985;
          p.rotation += p.rotSpeed;
          p.life -= p.decay;
          if (p.life <= 0) {
            list.splice(i, 1);
            continue;
          }
        } else {
          p.sway += 0.018;
          p.x += p.vx + Math.sin(p.sway) * 0.35;
          p.y += p.vy;
          p.rotation += p.rotSpeed;
          if (p.y > canvas.height + 16) {
            p.y = -16;
            p.x = Math.random() * canvas.width;
          }
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.isBurst ? Math.max(0, p.life) : 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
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
  }, [data.particlesEnabled, previewMode]);

  const triggerPetalBurst = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data.particlesEnabled) return;
    const colors = [
      "rgba(158, 42, 43, 0.88)",
      "rgba(208, 92, 102, 0.85)",
      "rgba(235, 180, 184, 0.85)",
    ];
    for (let i = 0; i < 42; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 5.8;
      particlesRef.current.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 4 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
        sway: 0,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.012 + Math.random() * 0.008,
        isBurst: true,
      });
    }
  }, [data.particlesEnabled]);

  // Gentle synthesized piano chime loop when user toggles audio button
  const toggleMusic = () => {
    if (musicOn) {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
      musicTimerRef.current = null;
      setMusicOn(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23];
      let step = 0;
      const playNote = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length];
        step++;
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.05, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.35);
      };
      playNote();
      musicTimerRef.current = setInterval(playNote, 680);
      setMusicOn(true);
    } catch {
      setMusicOn(false);
    }
  };

  useEffect(() => {
    return () => {
      if (musicTimerRef.current) clearInterval(musicTimerRef.current);
    };
  }, []);

  const eventDateRange = useMemo(() => {
    if (data.events && data.events.length > 1) {
      return `${data.events[0].date} — ${data.events[data.events.length - 1].date}`;
    }
    return formattedDate.full;
  }, [data.events, formattedDate.full]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-x-hidden bg-[#EFE3CF] text-[#2C221E] ${
        previewMode ? (introDone ? "h-full overflow-y-auto" : "h-full overflow-hidden") : "min-h-screen"
      }`}
    >
      {/* Floating Rose Petals Canvas */}
      <canvas
        ref={canvasRef}
        className={`${previewMode ? "absolute" : "fixed"} inset-0 w-full h-full pointer-events-none z-40`}
        aria-hidden="true"
      />

      {/* =========================================================
          OPENING BOTANICAL ROSE-BLOOM CURTAIN
         ========================================================= */}
      {!introDone && (
        <div
          onClick={() => setIntroDone(true)}
          className={`${
            previewMode ? "absolute inset-0 h-full" : "fixed inset-0"
          } z-30 flex items-center justify-center bg-[#EFE3CF]/95 backdrop-blur-sm cursor-pointer transition-opacity duration-700`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIntroDone(true);
            }}
            className="absolute top-4 right-4 z-40 px-3.5 py-1.5 rounded-full bg-white/85 border border-[#9E2A2B]/25 text-[10px] tracking-[0.22em] uppercase text-[#5C4E45] hover:text-[#9E2A2B] shadow-sm cursor-pointer"
          >
            Skip &rsaquo;
          </button>

          {/* Parchment Wreath Card */}
          <div className="relative w-[300px] sm:w-[340px] h-[510px] sm:h-[560px] rounded-xl bg-gradient-to-b from-[#F4E8D4] via-[#EFE0C7] to-[#E6D4B7] shadow-[0_28px_70px_rgba(44,34,30,0.22)] border border-[#D4BFA0] flex flex-col items-center justify-center overflow-hidden p-6">
            {/* Botanical Jasmine Oval Wreath & Blooming Rose */}
            <svg viewBox="0 0 260 400" className="w-full h-full" aria-hidden="true">
              {/* Subtle oval wreath branch */}
              <ellipse
                cx="130"
                cy="185"
                rx="88"
                ry="128"
                fill="none"
                stroke="#6C7A54"
                strokeWidth="1.4"
                strokeDasharray="4 3"
                opacity="0.6"
              />
              {/* Jasmine blossoms around wreath */}
              {[
                [130, 56],
                [172, 68],
                [202, 102],
                [216, 150],
                [214, 208],
                [192, 260],
                [146, 304],
                [95, 70],
              ].map(([cx, cy], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy})`}>
                  <circle cx="0" cy="-6" r="4.5" fill="#FFFDF8" />
                  <circle cx="6" cy="0" r="4.5" fill="#FFFDF8" />
                  <circle cx="0" cy="6" r="4.5" fill="#FFFDF8" />
                  <circle cx="-6" cy="0" r="4.5" fill="#FFFDF8" />
                  <circle cx="0" cy="0" r="2.2" fill="#D4A359" />
                </g>
              ))}

              {/* Main thorny rose stem on left */}
              <path d="M92 385 Q76 290 88 188" stroke="#5B6946" strokeWidth="2.8" fill="none" />
              <path d="M84 310 C60 302, 52 286, 68 278 C78 286, 84 298, 84 310Z" fill="#6B7A54" />
              <path d="M84 265 C108 258, 118 242, 102 234 C92 242, 86 254, 84 265Z" fill="#5B6946" />
              <path d="M86 225 C64 216, 56 200, 72 194 C82 200, 86 212, 86 225Z" fill="#788860" />

              {/* Animated Blooming Rose */}
              <g
                transform="translate(88, 175)"
                className="transition-all duration-1000 ease-out"
                style={{
                  transform: `translate(88px, 175px) scale(${bloomStage === 0 ? 0.52 : bloomStage === 1 ? 0.85 : 1.18})`,
                }}
              >
                {/* Outer petals expand */}
                <circle
                  cx="0"
                  cy="0"
                  r={bloomStage === 2 ? 32 : 20}
                  fill="#C84B53"
                  className="transition-all duration-1000"
                />
                <circle
                  cx="-5"
                  cy="-4"
                  r={bloomStage === 2 ? 24 : 15}
                  fill="#DE6B72"
                  opacity="0.9"
                  className="transition-all duration-1000"
                />
                <path
                  d="M-16 -6 C-8 -22, 16 -20, 18 -2 C14 16, -10 18, -16 4"
                  fill={accent}
                  opacity="0.88"
                />
                <path
                  d="M-8 -3 C-2 -12, 10 -10, 9 2 C5 10, -7 8, -8 -3Z"
                  fill="#7A1C21"
                />
              </g>
            </svg>

            <p className="font-script text-3xl text-[#7A1C21] -mt-4">{data.title}</p>
            <p className="text-[9px] tracking-[0.26em] uppercase text-[#6B5D53] mt-1">
              Tap anywhere to open
            </p>
          </div>
        </div>
      )}

      {/* =========================================================
          CENTERED PARCHMENT STATIONERY SCROLL
         ========================================================= */}
      <div className="relative z-10 max-w-[460px] mx-auto my-0 sm:my-6 bg-[#FAF4EA] shadow-[0_20px_60px_rgba(44,34,30,0.14)] border-x border-[#E2D3BC] overflow-hidden">
        {/* Top & Side Subtle Botanical Corner Sprigs */}
        <RoseCluster className="w-24 h-24 absolute -top-4 -left-4 opacity-80" accent={accent} />
        <RoseCluster className="w-24 h-24 absolute -top-4 -right-4 opacity-80" flipX accent={accent} />

        {/* HERO */}
        <section className="relative px-7 pt-20 pb-12 text-center">
          <p className="text-[9px] tracking-[0.3em] uppercase text-[#7A6B60]">
            {data.subtitle || "TOGETHER WITH THEIR FAMILIES"}
          </p>
          <p className="font-editorial italic text-sm text-[#5C4E45] mt-2">
            joyfully invite you to celebrate the wedding of
          </p>

          <h1 className="font-script text-5xl sm:text-6xl my-5 leading-tight" style={{ color: "#2C221E" }}>
            {data.title}
          </h1>

          <div className="w-16 h-px mx-auto my-4" style={{ backgroundColor: `${accent}55` }} />

          <p className="font-editorial text-lg tracking-wide text-[#3D312B]">{eventDateRange}</p>
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#7A6B60] mt-1.5">
            {data.venueName}
          </p>
        </section>

        {/* PARENTS & STORY */}
        <section className="px-7 py-10 text-center border-t border-[#E6D8C3]/60">
          <FloralSprigDivider accent={accent} />
          <p className="text-[10px] tracking-[0.24em] uppercase text-[#5C4E45] mt-4">
            {data.hostLine}
          </p>
          <p className="font-editorial italic text-xl leading-relaxed text-[#3D312B] mt-4">
            “{data.storyQuote}”
          </p>
        </section>

        {/* INTERACTIVE SCRATCH-TO-REVEAL SAVE THE DATE */}
        <section className="px-7 py-12 text-center border-t border-[#E6D8C3]/60 bg-[#F7EFE1]/60">
          <p className="text-[9px] tracking-[0.28em] uppercase text-[#7A6B60]">THE MOST SPECIAL DAY</p>
          <h2 className="font-script text-4xl sm:text-5xl mt-1" style={{ color: "#2C221E" }}>
            Save the Date
          </h2>
          <FloralSprigDivider accent={accent} />
          <p className="font-editorial italic text-sm text-[#6B5D53] mt-1 mb-5">
            Scratch the card to reveal the date
          </p>

          <ScratchRevealCard
            title={data.title}
            dateFull={formattedDate.full}
            dateShort={formattedDate.short}
            timeStr={formattedDate.time}
            venueName={data.venueName}
            accent={accent}
            replayKey={replayKey}
            onRevealed={triggerPetalBurst}
          />

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={googleCalHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#9E2A2B]/30 bg-white/85 text-[10px] tracking-[0.2em] uppercase text-[#3D312B] hover:border-[#9E2A2B] transition shadow-xs"
            >
              <Calendar className="w-3.5 h-3.5" style={{ color: accent }} />
              Add to Calendar
            </a>
            <button
              type="button"
              onClick={onDownloadICS}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#D4BFA0] bg-transparent text-[10px] tracking-[0.18em] uppercase text-[#6B5D53] hover:text-[#2C221E] cursor-pointer"
            >
              .ICS
            </button>
          </div>
        </section>

        {/* COUNTDOWN SECTION IN BOTANICAL FRAME */}
        <section className="px-6 py-12 text-center border-t border-[#E6D8C3]/60">
          <div
            className="relative rounded-[28px] border px-5 py-10 bg-[#FCF8F2]/80"
            style={{ borderColor: `${accent}35` }}
          >
            <RoseCluster className="w-16 h-16 absolute -top-5 -right-4" flipX accent={accent} />
            <RoseCluster className="w-16 h-16 absolute -bottom-5 -left-4" flipY accent={accent} />

            <p className="text-[9px] tracking-[0.28em] uppercase text-[#7A6B60]">UNTIL WE SAY I DO</p>
            <h2 className="font-script text-4xl mt-1 mb-6" style={{ color: "#2C221E" }}>
              Counting the days
            </h2>

            <div className="grid grid-cols-4 divide-x divide-[#D4BFA0]/60">
              {[
                { label: "DAYS", value: countdown.days },
                { label: "HOURS", value: countdown.hours },
                { label: "MINUTES", value: countdown.minutes },
                { label: "SECONDS", value: countdown.seconds },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center px-1">
                  <span className="font-editorial text-3xl sm:text-4xl tabular-nums text-[#2C221E]">
                    {item.value}
                  </span>
                  <span className="text-[8px] tracking-[0.2em] uppercase text-[#7A6B60] mt-1">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* THE CELEBRATIONS (MULTI-EVENT ITINERARY) */}
        {data.events && data.events.length > 0 && (
          <section className="px-6 py-12 text-center border-t border-[#E6D8C3]/60">
            <p className="text-[9px] tracking-[0.28em] uppercase text-[#7A6B60]">JOIN US FOR</p>
            <h2 className="font-script text-4xl sm:text-5xl mt-1 mb-7" style={{ color: "#2C221E" }}>
              The Celebrations
            </h2>

            <div
              className="relative rounded-[32px] border px-5 py-8 space-y-8 bg-[#FCF8F2]/75"
              style={{ borderColor: `${accent}35` }}
            >
              <RoseCluster className="w-14 h-14 absolute -top-4 -left-4" accent={accent} />
              <RoseCluster className="w-14 h-14 absolute -bottom-4 -right-4" flipX flipY accent={accent} />

              {data.events.map((ev, idx) => (
                <div
                  key={`${ev.name}-${idx}`}
                  className={idx > 0 ? "pt-7 border-t border-[#E2D3BC]/70" : ""}
                >
                  <p className="text-[9px] tracking-[0.24em] uppercase text-[#7A6B60]">{ev.date}</p>
                  <h3 className="font-script text-3xl sm:text-4xl mt-1" style={{ color: accent }}>
                    {ev.name}
                  </h3>
                  <p className="font-editorial text-sm text-[#3D312B] mt-1">{ev.time}</p>
                  <p className="text-xs text-[#6B5D53] mt-0.5">{ev.venue}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <a
                      href={data.mapUrl || "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D4BFA0] bg-white/90 text-[9px] tracking-[0.18em] uppercase text-[#3D312B] hover:border-[#9E2A2B] transition"
                    >
                      <MapPin className="w-3 h-3" style={{ color: accent }} />
                      Venue Location
                    </a>
                    <a
                      href={googleCalHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D4BFA0] bg-white/90 text-[9px] tracking-[0.18em] uppercase text-[#3D312B] hover:border-[#9E2A2B] transition"
                    >
                      <Calendar className="w-3 h-3" style={{ color: accent }} />
                      Add to Calendar
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* RSVP & CLOSING GARLAND FOOTER */}
        <section className="px-7 pt-10 pb-16 text-center border-t border-[#E6D8C3]/60 bg-gradient-to-b from-[#FAF4EA] to-[#F3E7D5]">
          <FloralSprigDivider accent={accent} />

          <p className="font-editorial italic text-xl text-[#3D312B] mt-4">
            Two hearts, one beautiful journey.
          </p>
          <p className="text-xs text-[#6B5D53] mt-1">We look forward to celebrating with you</p>

          <h2 className="font-script text-4xl sm:text-5xl mt-4" style={{ color: "#2C221E" }}>
            {data.title}
          </h2>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenRsvp}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-white text-[10px] tracking-[0.22em] uppercase font-semibold shadow-md hover:opacity-95 transition cursor-pointer"
              style={{ backgroundColor: accent }}
            >
              <Check className="w-3.5 h-3.5" />
              Confirm RSVP
            </button>
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#D4BFA0] bg-white/80 text-[10px] tracking-[0.2em] uppercase text-[#3D312B] hover:border-[#9E2A2B] transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E2D3BC]/70">
            <Sparkles className="w-4 h-4 mx-auto mb-1.5 opacity-70" style={{ color: accent }} />
            <p className="font-script text-2xl" style={{ color: accent }}>
              Gulabi
            </p>
            <p className="text-[8px] tracking-[0.28em] uppercase text-[#7A6B60] mt-0.5">
              ROMANCE IN EVERY PETAL
            </p>
          </div>
        </section>
      </div>

      {/* Floating Crimson Audio / Music Toggle Button (bottom-right) */}
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={musicOn ? "Pause background melody" : "Play background melody"}
        className={`${
          previewMode ? "sticky bottom-4 float-right mr-4" : "fixed bottom-5 right-5"
        } z-40 w-11 h-11 rounded-full text-white shadow-lg grid place-items-center cursor-pointer transition hover:scale-105`}
        style={{ backgroundColor: accent }}
      >
        {musicOn ? <Pause className="w-4 h-4" /> : <Music className="w-4 h-4" />}
      </button>
    </div>
  );
}
