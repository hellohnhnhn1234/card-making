"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Eye, Monitor, Smartphone, Sparkles, Users, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import AirplaneCloudHero from "@/components/AirplaneCloudHero";
import CardShowcaseCarousel from "@/components/CardShowcaseCarousel";
import InvitationRenderer from "@/components/InvitationRenderer";
import HowItWorksInteractive from "@/components/HowItWorksInteractive";
import Footer from "@/components/Footer";
import { TEMPLATE_PRESETS, type TemplatePreset } from "@/lib/templates";

const CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "wedding", label: "Wedding" },
  { id: "engagement", label: "Nikah & Engagement" },
  { id: "birthday", label: "Birthday" },
  { id: "celebration", label: "Gala & Party" },
];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [previewPreset, setPreviewPreset] = useState<TemplatePreset | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const modalRef = useRef<HTMLDivElement>(null);

  const filtered =
    activeCategory === "all"
      ? TEMPLATE_PRESETS
      : TEMPLATE_PRESETS.filter((t) => t.category === activeCategory);

  // Lock body scroll, handle Escape key, and move focus into modal
  useEffect(() => {
    if (!previewPreset) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modalRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPreviewPreset(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewPreset]);

  return (
    <div className="min-h-screen bg-[#EDF5FC] text-[#142233]">
      <Navbar />

      {/* 1. AIRPLANE WINDOW SCROLL-INTO-CLOUDS HERO */}
      <AirplaneCloudHero />

      {/* 2. EXPLORE INVITATIONS (3D CAROUSEL IN SKY ATMOSPHERE) */}
      <div className="bg-gradient-to-b from-[#DCEBFB] via-[#EDF5FC] to-[#F7F2E9]">
        <CardShowcaseCarousel
          onSelectPreset={(preset) => {
            setPreviewDevice("mobile");
            setPreviewPreset(preset);
          }}
        />
      </div>

      {/* 3. INTERACTIVE HOW IT WORKS + LIVE PHONE PREVIEW */}
      <HowItWorksInteractive />

      {/* 4. TEMPLATE GALLERY (WARM IVORY STATIONERY WORLD) */}
      <section id="templates" className="bg-[#F7F2E9] py-16 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#756B5F]">
                THE INVITATION COLLECTION
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl mt-1 text-[#252321]">
                Find the design that <span className="italic text-[#8D6E37]">feels like you.</span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter templates by event">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs tracking-wider uppercase cursor-pointer transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6FA8] ${
                    activeCategory === cat.id
                      ? "bg-[#252321] text-white shadow-sm"
                      : "bg-white/85 border border-[#D9C7AD] text-[#4A4239] hover:border-[#8D6E37]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white/90 border border-[#D9C7AD]/60 p-12 text-center">
              <p className="font-editorial text-2xl text-[#252321]">
                No templates in this category yet
              </p>
              <p className="text-sm text-[#5C5349] mt-2">
                Try another event category or start with any design in the Studio.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className="mt-5 px-5 py-2.5 rounded-full bg-[#252321] text-white text-xs uppercase tracking-wider cursor-pointer"
              >
                Show All Templates
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((preset) => {
                const imgSrc = failedImages[preset.id]
                  ? "/assets/couple-hero.jpg"
                  : preset.defaults.coverImage;

                return (
                  <article
                    key={preset.id}
                    className="group rounded-3xl border border-[#D9C7AD]/70 bg-white overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col"
                  >
                    {/* Visual Card Preview */}
                    <div
                      className="relative aspect-[4/4.2] p-6 flex flex-col items-center justify-center text-center overflow-hidden"
                      style={{ backgroundColor: preset.palette.bg, color: preset.palette.ink }}
                    >
                      <span
                        className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[10px] tracking-[0.16em] uppercase font-semibold border"
                        style={{
                          borderColor: `${preset.palette.accent}55`,
                          color: preset.palette.accent,
                          backgroundColor: preset.palette.surface,
                        }}
                      >
                        {preset.badge}
                      </span>

                      <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase bg-black/5 text-current opacity-80">
                        {preset.category}
                      </span>

                      <div
                        className="w-32 h-40 rounded-t-full rounded-b-xl overflow-hidden border p-1 mb-3.5 shadow-sm group-hover:scale-[1.03] transition duration-500"
                        style={{ borderColor: `${preset.palette.accent}66` }}
                      >
                        <img
                          src={imgSrc}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [preset.id]: true }))
                          }
                          alt={`${preset.name} invitation preview`}
                          className="w-full h-full object-cover rounded-t-full rounded-b-lg"
                        />
                      </div>

                      <p className="text-[10px] tracking-[0.22em] uppercase opacity-75">
                        {preset.defaults.subtitle}
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl mt-0.5">
                        {preset.defaults.title}
                      </h3>
                    </div>

                    {/* Card Body */}
                    <div className="p-6 flex-1 flex flex-col justify-between bg-white">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-editorial text-2xl text-[#252321]">{preset.name}</h4>
                          <div className="flex items-center gap-1.5" aria-label="Color palette">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.palette.bg }}
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: preset.palette.accent }}
                            />
                          </div>
                        </div>
                        <p className="text-xs text-[#5C5349] leading-relaxed mt-2">
                          {preset.description}
                        </p>
                      </div>

                      <div className="mt-5 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewDevice("mobile");
                            setPreviewPreset(preset);
                          }}
                          className="py-2.5 px-3 rounded-full border border-[#252321]/20 text-[11px] font-semibold tracking-wider uppercase flex items-center justify-center gap-1.5 hover:border-[#8D6E37] text-[#252321] cursor-pointer transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Live Preview
                        </button>
                        <Link
                          href={`/studio?template=${preset.id}`}
                          className="py-2.5 px-3 rounded-full bg-[#252321] text-white text-[11px] font-semibold tracking-wider uppercase flex items-center justify-center gap-1.5 hover:bg-[#3A3531] transition"
                        >
                          Customize
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. FEATURES */}
      <section className="bg-gradient-to-b from-[#F7F2E9] to-[#EDF5FC] py-16 px-5 border-t border-[#D9C7AD]/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#4B6884]">
              BUILT FOR EVERY CELEBRATION
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-1 text-[#142233]">
              More than an invitation.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {[
              {
                icon: Sparkles,
                title: "Gatefold & Scratch-to-Reveal",
                desc: "Every card opens with a tactile wax-seal gatefold curtain, drifting petals, and an interactive foil scratch-to-reveal date.",
              },
              {
                icon: Calendar,
                title: "Live Countdown & Calendar Sync",
                desc: "Guests can add your event to Apple, Outlook (.ics), or Google Calendar in one tap with a day-before reminder.",
              },
              {
                icon: Users,
                title: "Real-Time RSVP & Guest Dashboard",
                desc: "Share your custom /invite/your-name link on WhatsApp and track guest counts, attendance, and wishes live.",
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="p-7 rounded-2xl bg-white/85 backdrop-blur-md border border-[#9CC2E6]/35 shadow-xs"
              >
                <feat.icon className="w-6 h-6 text-[#2D6FA8] mb-3" />
                <h3 className="font-editorial text-2xl text-[#142233] mb-2">{feat.title}</h3>
                <p className="text-sm text-[#425870] leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FAQS */}
      <section id="faqs" className="bg-[#EDF5FC] py-16 px-5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#4B6884]">
              QUESTIONS &amp; ANSWERS
            </p>
            <h2 className="font-editorial text-4xl mt-1 text-[#142233]">
              Frequently Asked
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                q: "Do I need an account before creating?",
                a: "Yes — signing up or signing in takes seconds and ensures your invitations, custom URLs, and guest RSVPs are safely saved to your Dashboard.",
              },
              {
                q: "How do guests open the invitation?",
                a: "Share your single custom link on WhatsApp or anywhere else. Guests open it directly in their phone browser — no app install required.",
              },
              {
                q: "Can I edit details after publishing?",
                a: "Anytime! Open any saved invitation from your Dashboard to update timings, venue maps, dress code, or cover photos.",
              },
              {
                q: "How does the Scratch-to-Reveal card work?",
                a: "Every invitation includes a gold-foil canvas card guests can scratch with their finger or mouse to uncover your event date and time.",
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-2xl bg-white/90 border border-[#D9C7AD]/50 p-6 shadow-xs"
              >
                <h3 className="font-editorial text-xl text-[#252321] mb-2">{item.q}</h3>
                <p className="text-xs text-[#5C5349] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FINAL CTA */}
      <section className="bg-gradient-to-b from-[#EDF5FC] to-[#DCEBFB] py-16 px-5 border-t border-[#9CC2E6]/35">
        <div className="max-w-3xl mx-auto text-center rounded-3xl bg-white/85 backdrop-blur-md border border-white p-10 shadow-lg">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#4B6884]">
            READY TO BEGIN
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-2 text-[#142233]">
            Your next celebration <span className="italic text-[#2D6FA8]">starts here.</span>
          </h2>
          <p className="text-sm text-[#425870] mt-3 max-w-md mx-auto">
            Pick a design, personalize your details in minutes, and share an unforgettable invitation link.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/studio"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#142233] text-white text-xs font-semibold tracking-[0.2em] uppercase shadow-lg hover:bg-[#1E3550] transition"
            >
              Create Your Invitation
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#templates"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#2D6FA8]/35 bg-white text-[#142233] text-xs font-semibold tracking-[0.18em] uppercase hover:border-[#2D6FA8] transition"
            >
              Browse Templates
            </a>
          </div>
        </div>
      </section>

      <Footer />

      {/* LIVE TEMPLATE PREVIEW MODAL */}
      {previewPreset && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${previewPreset.name} live preview`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPreset(null);
          }}
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            className={`relative w-full h-[88vh] rounded-[2rem] border-[6px] border-[#1E1B18] bg-[#FAF7F0] overflow-hidden shadow-2xl flex flex-col outline-none transition-all duration-300 ${
              previewDevice === "desktop" ? "max-w-4xl" : "max-w-[420px]"
            }`}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#1E1B18] text-white text-xs">
              <span className="tracking-wider uppercase font-medium truncate">
                {previewPreset.name} Preview
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center rounded-full bg-white/10 p-0.5 border border-white/15">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    aria-label="Mobile preview"
                    className={`p-1.5 rounded-full cursor-pointer transition ${
                      previewDevice === "mobile" ? "bg-white text-[#1E1B18]" : "text-white/75 hover:text-white"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    aria-label="Desktop preview"
                    className={`p-1.5 rounded-full cursor-pointer transition ${
                      previewDevice === "desktop" ? "bg-white text-[#1E1B18]" : "text-white/75 hover:text-white"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                </div>

                <Link
                  href={`/studio?template=${previewPreset.id}`}
                  className="px-3.5 py-1.5 rounded-full bg-[#B69558] hover:bg-[#a38348] text-white text-[10px] tracking-wider uppercase font-semibold transition"
                >
                  Use This Template
                </Link>
                <button
                  type="button"
                  onClick={() => setPreviewPreset(null)}
                  className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden relative">
              <InvitationRenderer
                data={{ ...previewPreset.defaults, slug: "preview" }}
                previewMode
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
