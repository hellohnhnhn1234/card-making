"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";

interface ScratchRevealCardProps {
  dateLabel: string;
  weekdayLabel: string;
  timeLabel: string;
  accent?: string;
  isDark?: boolean;
}

export default function ScratchRevealCard({
  dateLabel,
  weekdayLabel,
  timeLabel,
  accent = "#B69558",
  isDark = false,
}: ScratchRevealCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const strokesRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 360;
    const h = 210;
    canvas.width = w;
    canvas.height = h;

    // Gold foil metallic gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#B79652");
    grad.addColorStop(0.35, "#E8D299");
    grad.addColorStop(0.65, accent);
    grad.addColorStop(1, "#9E7D3E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer sheen
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.55, 0);
    ctx.lineTo(w * 0.25, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Prompt text
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "500 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  Scratch to Reveal  ✦", w / 2, h / 2);

    strokesRef.current = 0;
    setRevealed(false);
  }, [accent, dateLabel]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    strokesRef.current += 1;
    if (strokesRef.current > 38) {
      setRevealed(true);
    }
  };

  return (
    <div className="max-w-sm mx-auto">
      <div className="mb-4 text-center">
        <p className="font-script text-3xl sm:text-4xl" style={{ color: accent }}>
          Scratch to Reveal
        </p>
        <span className="inline-block text-[10px] opacity-60 mt-0.5">♥</span>
      </div>

      <div
        className={`relative w-full aspect-[360/210] rounded-2xl overflow-hidden border shadow-xl select-none ${
          isDark
            ? "bg-[#1C1A17] border-[#D6BC88]/40 text-[#FAF7F0]"
            : "bg-white border-[#B69558]/40 text-[#1E1B18]"
        }`}
      >
        {/* Revealed Date Layer */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <p className="font-editorial italic text-sm opacity-75">You’re Invited!</p>
          <p className="font-editorial text-2xl sm:text-3xl mt-1.5 tracking-wide">
            {dateLabel}
          </p>
          <p className="text-[11px] tracking-[0.26em] uppercase opacity-70 mt-2">
            {weekdayLabel}
          </p>
          <p
            className="text-xs tracking-[0.2em] uppercase font-semibold mt-1"
            style={{ color: accent }}
          >
            {timeLabel}
          </p>
        </div>

        {/* Gold Foil Scratch Canvas */}
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            isDrawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
          }}
          className={`absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-700 ${
            revealed ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />
      </div>

      <div className="mt-3 flex items-center justify-center gap-3">
        <p className="text-[10px] tracking-[0.24em] uppercase opacity-60">
          {revealed ? "Date Revealed!" : "Scratch the card to reveal your date"}
        </p>
        {!revealed && (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1 text-[10px] tracking-[0.16em] uppercase underline opacity-75 hover:opacity-100 cursor-pointer"
            style={{ color: accent }}
          >
            <Sparkles className="w-3 h-3" /> Tap to reveal
          </button>
        )}
      </div>
    </div>
  );
}
