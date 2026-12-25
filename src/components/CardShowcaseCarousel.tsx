"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { TEMPLATE_PRESETS, type TemplatePreset } from "@/lib/templates";

interface ShowcaseCard {
  id: string;
  preset: TemplatePreset;
  title: string;
  subtitle: string;
  dateLabel: string;
  bg: string;
  ink: string;
  accent: string;
  image: string;
  styleTag: string;
  isEnvelope?: boolean;
}

const SHOWCASE_CARDS: ShowcaseCard[] = [
  {
    id: "card-ivory",
    preset: TEMPLATE_PRESETS[0],
    title: "Aarav & Meera",
    subtitle: "Wedding Celebration",
    dateLabel: "14.02.27",
    bg: "#FAF7F0",
    ink: "#1E1B18",
    accent: "#B69558",
    image: "/assets/couple-hero.jpg",
    styleTag: "Watercolor Gatefold",
  },
  {
    id: "card-wax-bronze",
    preset: TEMPLATE_PRESETS[0],
    title: "You're Invited",
    subtitle: "Royal Wax Seal",
    dateLabel: "TAP TO OPEN",
    bg: "#3B281E",
    ink: "#FAF7F0",
    accent: "#D6BC88",
    image: "/assets/venue-bokeh.jpg",
    styleTag: "Embossed Wax Seal",
    isEnvelope: true,
  },
  {
    id: "card-noor",
    preset: TEMPLATE_PRESETS[1],
    title: "Aaliya & Ibrahim",
    subtitle: "Nikah Ceremony",
    dateLabel: "19.02.27",
    bg: "#FBF8F1",
    ink: "#231F1A",
    accent: "#A88444",
    image: "/assets/floral-corner.jpg",
    styleTag: "Botanical Arch",
  },
  {
    id: "card-midnight",
    preset: TEMPLATE_PRESETS[2],
    title: "Rohan & Tanya",
    subtitle: "Cocktail & Gala",
    dateLabel: "06.03.27",
    bg: "#151311",
    ink: "#FAF7F0",
    accent: "#D6BC88",
    image: "/assets/venue-bokeh.jpg",
    styleTag: "Midnight Gala",
  },
  {
    id: "card-velvet",
    preset: TEMPLATE_PRESETS[2],
    title: "Tap to Reveal",
    subtitle: "Velvet Curtain",
    dateLabel: "EVENING GALA",
    bg: "#4A1219",
    ink: "#FAF7F0",
    accent: "#E2C38B",
    image: "/assets/venue-bokeh.jpg",
    styleTag: "Crimson Velvet",
    isEnvelope: true,
  },
  {
    id: "card-gulabi",
    preset: TEMPLATE_PRESETS[4],
    title: "Milan & Zoe",
    subtitle: "Gulabi · Scratch & Bloom",
    dateLabel: "16.10.27",
    bg: "#F4EBDC",
    ink: "#2C221E",
    accent: "#9E2A2B",
    image: "/assets/floral-corner.jpg",
    styleTag: "Rose Bloom & Scratch",
  },
  {
    id: "card-birthday",
    preset: TEMPLATE_PRESETS[3],
    title: "Maya's 25th",
    subtitle: "Birthday Soirée",
    dateLabel: "10.04.27",
    bg: "#FDF7F2",
    ink: "#261E1B",
    accent: "#C87D55",
    image: "/assets/floral-corner.jpg",
    styleTag: "Golden Soirée",
  },
];

export default function CardShowcaseCarousel({
  onSelectPreset,
}: {
  onSelectPreset: (preset: TemplatePreset) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState(0);
  const [cardSpacing, setCardSpacing] = useState(260);
  const [reducedMotion, setReducedMotion] = useState(false);
  const inViewRef = useRef(true);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const startXRef = useRef(0);
  const lastXRef = useRef(0);
  const movedDistRef = useRef(0);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause carousel loop when off-screen
  useEffect(() => {
    const el = sectionRef.current;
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

  // Responsive card spacing for mobile vs desktop
  useEffect(() => {
    const updateSpacing = () => {
      setCardSpacing(window.innerWidth < 640 ? 195 : 265);
    };
    updateSpacing();
    window.addEventListener("resize", updateSpacing);
    return () => window.removeEventListener("resize", updateSpacing);
  }, []);

  // Smooth animation loop: auto-drift + inertia momentum (only when visible)
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      if (inViewRef.current && !isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.001) {
          offsetRef.current += velocityRef.current;
          velocityRef.current *= 0.94;
          setOffset(offsetRef.current);
        } else if (!isHoveredRef.current && !reducedMotion) {
          offsetRef.current += 0.0038; // gentle continuous glide
          setOffset(offsetRef.current);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    movedDistRef.current = 0;
    velocityRef.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    movedDistRef.current += Math.abs(dx);
    lastXRef.current = e.clientX;

    const deltaCards = -dx / cardSpacing;
    offsetRef.current += deltaCards;
    velocityRef.current = deltaCards * 1.15;
    setOffset(offsetRef.current);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const nudge = (dir: number) => {
    velocityRef.current += dir * 0.14;
  };

  const total = SHOWCASE_CARDS.length;

  return (
    <section
      id="explore-invitations"
      ref={sectionRef}
      className="relative py-10 sm:py-14 overflow-hidden select-none"
    >
      <div className="max-w-5xl mx-auto px-5 text-center mb-4">
        <p className="text-[10px] tracking-[0.28em] uppercase text-[#4B6884]">
          EXPLORE INVITATIONS
        </p>
        <h2 className="font-editorial text-3xl sm:text-4xl text-[#142233] mt-1">
          Signature Designs, <span className="italic text-[#2D6FA8]">In Motion</span>
        </h2>
        <p className="text-xs text-[#4B6884] mt-1.5">
          Drag, use arrows, or select any card to preview live
        </p>
      </div>

      {/* 3D Curved Stage */}
      <div
        className="relative h-[370px] sm:h-[440px] w-full flex items-center justify-center cursor-grab active:cursor-grabbing"
        style={{ perspective: "1200px", touchAction: "pan-y" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
      >
        {SHOWCASE_CARDS.map((card, i) => {
          // Wrap index smoothly into [-total/2, total/2]
          let rel = (i - offset) % total;
          if (rel < -total / 2) rel += total;
          if (rel > total / 2) rel -= total;

          const absRel = Math.abs(rel);
          const visible = absRel <= 2.85;
          if (!visible) return null;

          const translateX = rel * cardSpacing;
          const translateZ = -absRel * absRel * 55;
          const rotateY = -rel * 16;
          const scale = Math.max(0.76, 1 - absRel * 0.09);
          const opacity = Math.max(0, 1 - Math.max(0, absRel - 1.8) * 0.9);
          const zIndex = Math.round(50 - absRel * 10);

          return (
            <div
              key={card.id}
              role="button"
              tabIndex={0}
              aria-label={`Preview ${card.title} — ${card.subtitle}`}
              onClick={() => {
                if (movedDistRef.current < 8) {
                  onSelectPreset(card.preset);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectPreset(card.preset);
                }
              }}
              style={{
                transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex,
                backgroundColor: card.bg,
                color: card.ink,
              }}
              className="absolute w-[210px] sm:w-[250px] h-[330px] sm:h-[395px] rounded-[24px] border border-[#B69558]/35 shadow-[0_24px_50px_rgba(30,27,24,0.18)] overflow-hidden flex flex-col items-center justify-between p-5 text-center transition-shadow hover:shadow-[0_28px_60px_rgba(30,27,24,0.28)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2D6FA8]"
            >
              {card.isEnvelope ? (
                <>
                  <div
                    className="absolute inset-3 rounded-[18px] border pointer-events-none"
                    style={{ borderColor: `${card.accent}55` }}
                  />
                  <span
                    className="text-[9px] tracking-[0.24em] uppercase z-10 mt-2"
                    style={{ color: card.accent }}
                  >
                    {card.subtitle}
                  </span>
                  <div
                    className="w-20 h-20 rounded-full grid place-items-center shadow-xl border border-white/30 z-10"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, #E5CE9E, ${card.accent} 65%, #735728 100%)`,
                    }}
                  >
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="z-10 mb-2">
                    <p className="font-script text-3xl">{card.title}</p>
                    <p className="text-[9px] tracking-[0.24em] uppercase opacity-75 mt-1">
                      {card.dateLabel}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[9px] tracking-[0.24em] uppercase opacity-70 mt-1">
                    {card.dateLabel}
                  </p>
                  <div
                    className="w-28 sm:w-32 h-36 sm:h-44 rounded-t-full rounded-b-xl overflow-hidden border p-1 shadow-sm"
                    style={{ borderColor: `${card.accent}66` }}
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      className="w-full h-full object-cover rounded-t-full rounded-b-lg pointer-events-none"
                      draggable={false}
                    />
                  </div>
                  <div className="mb-1">
                    <p className="text-[9px] tracking-[0.2em] uppercase opacity-70">
                      {card.subtitle}
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl leading-tight mt-0.5">
                      {card.title}
                    </h3>
                  </div>
                </>
              )}
            </div>
          );
        })}

        {/* Quick Left / Right Controls */}
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Previous card"
          className="absolute left-3 sm:left-8 z-40 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-[#B69558]/30 shadow-md grid place-items-center text-[#1E1B18] hover:scale-105 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Next card"
          className="absolute right-3 sm:right-8 z-40 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-[#B69558]/30 shadow-md grid place-items-center text-[#1E1B18] hover:scale-105 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Subtle Style Marquee Strip */}
      <div className="mt-4 border-y border-[#7EB0D8]/25 py-3 bg-white/60 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] font-editorial italic text-[#364F6B]">
          <span>Ivory Watercolor</span>
          <span className="text-[#2D6FA8]">&bull;</span>
          <span>Royal Wax Seal</span>
          <span className="text-[#2D6FA8]">&bull;</span>
          <span>Botanical Arch</span>
          <span className="text-[#2D6FA8]">&bull;</span>
          <span>Midnight Gala</span>
          <span className="text-[#2D6FA8]">&bull;</span>
          <span>Golden Soirée</span>
          <span className="text-[#2D6FA8]">&bull;</span>
          <span>Gulabi Rose &amp; Scratch</span>
          <span className="text-[#2D6FA8]">&bull;</span>
          <span>Drag or swipe cards to explore</span>
        </div>
      </div>
    </section>
  );
}
