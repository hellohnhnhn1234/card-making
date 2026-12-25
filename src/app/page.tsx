"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Eye, MapPin, Sparkles, Users, X } from "lucide-react";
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

  const filtered =
    activeCategory === "all"
      ? TEMPLATE_PRESETS
      : TEMPLATE_PRESETS.filter((t) => t.category === activeCategory);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#DCEBFB] via-[#EDF5FC] to-[#F8FBFF] text-[#142233]">
      <Navbar />

      {/* AIRPLANE WINDOW SCROLL-INTO-CLOUDS HERO */}
      <AirplaneCloudHero />

      {/* INTERACTIVE HOW IT WORKS + PHONE MOCKUP (2ND SECTION) */}
      <HowItWorksInteractive />

      {/* 3D CURVED INTERACTIVE CARD CAROUSEL */}
      <CardShowcaseCarousel onSelectPreset={(preset) => setPreviewPreset(preset)} />

      {/* TEMPLATE GALLERY */}
      <section id="templates" className="max-w-6xl mx-auto px-5 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#4B6884]">CURATED COLLECTION</p>
            <h2 className="font-editorial text-4xl sm:text-5xl mt-1 text-[#142233]">Choose Your Template</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs tracking-wider uppercase cursor-pointer transition ${
                  activeCategory === cat.id
                    ? "bg-[#142233] text-white shadow-sm"
                    : "bg-white/80 backdrop-blur-sm border border-[#7EB0D8]/35 text-[#364F6B] hover:border-[#2D6FA8]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((preset) => (
            <article
              key={preset.id}
              className="group rounded-3xl border border-[#B69558]/25 bg-white/90 overflow-hidden shadow-sm hover:shadow-xl transition duration-300 flex flex-col"
            >
              {/* Visual Card Preview */}
              <div
                className="relative h-72 p-5 flex flex-col items-center justify-center text-center overflow-hidden"
                style={{ backgroundColor: preset.palette.bg, color: preset.palette.ink }}
              >
                <span
                  className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] tracking-[0.18em] uppercase font-semibold border"
                  style={{
                    borderColor: `${preset.palette.accent}55`,
                    color: preset.palette.accent,
                    backgroundColor: preset.palette.surface,
                  }}
                >
                  {preset.badge}
                </span>

                <div
                  className="w-28 h-36 rounded-t-full rounded-b-xl overflow-hidden border p-1 mb-3 shadow-sm group-hover:scale-105 transition duration-500"
                  style={{ borderColor: `${preset.palette.accent}66` }}
                >
                  <img
                    src={preset.defaults.coverImage}
                    alt={preset.name}
                    className="w-full h-full object-cover rounded-t-full rounded-b-lg"
                  />
                </div>

                <p className="text-[9px] tracking-[0.24em] uppercase opacity-70">
                  {preset.defaults.subtitle}
                </p>
                <h3 className="font-editorial text-2xl mt-0.5">{preset.defaults.title}</h3>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-editorial text-2xl text-[#1E1B18]">{preset.name}</h4>
                    <div className="flex items-center gap-1">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.palette.bg }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/10"
                        style={{ backgroundColor: preset.palette.accent }}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-[#6E655A] leading-relaxed mt-2">
                    {preset.description}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreviewPreset(preset)}
                    className="py-2.5 px-3 rounded-full border border-[#1E1B18]/15 text-[11px] font-semibold tracking-wider uppercase flex items-center justify-center gap-1.5 hover:border-[#8D6E37] cursor-pointer transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <Link
                    href={`/studio?template=${preset.id}`}
                    className="py-2.5 px-3 rounded-full bg-[#1E1B18] text-white text-[11px] font-semibold tracking-wider uppercase flex items-center justify-center gap-1.5 hover:bg-[#2E2924] transition"
                  >
                    Customize
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-6xl mx-auto px-5 py-16 border-t border-[#7EB0D8]/25">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Sparkles,
              title: "Gatefold & Scratch-to-Reveal",
              desc: "Every card opens with a tactile wax-seal gatefold curtain, drifting gold petals, and an interactive foil scratch-to-reveal date.",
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
            <div key={feat.title} className="p-6 rounded-2xl bg-white/80 backdrop-blur-md border border-[#9CC2E6]/35 shadow-xs">
              <feat.icon className="w-6 h-6 text-[#2D6FA8] mb-3" />
              <h3 className="font-editorial text-2xl text-[#142233] mb-2">{feat.title}</h3>
              <p className="text-sm text-[#425870] leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQS */}
      <section id="faqs" className="max-w-4xl mx-auto px-5 py-16">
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
              a: "Every invitation includes a gold-foil canvas card guests can scratch with their finger or mouse to uncover your wedding date and time.",
            },
          ].map((item) => (
            <div
              key={item.q}
              className="rounded-2xl bg-white/85 border border-[#B69558]/25 p-6 shadow-xs"
            >
              <h3 className="font-editorial text-xl text-[#1E1B18] mb-2">{item.q}</h3>
              <p className="text-xs text-[#5C5349] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <Footer />

      {/* LIVE TEMPLATE PREVIEW MODAL */}
      {previewPreset && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewPreset(null);
          }}
        >
          <div className="relative w-full max-w-[420px] h-[85vh] rounded-[2.25rem] border-[6px] border-[#1E1B18] bg-[#FAF7F0] overflow-hidden shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#1E1B18] text-white text-xs">
              <span className="tracking-wider uppercase font-medium">
                {previewPreset.name} Preview
              </span>
              <div className="flex items-center gap-2">
                <Link
                  href={`/studio?template=${previewPreset.id}`}
                  className="px-3 py-1 rounded-full bg-[#B69558] text-white text-[10px] tracking-wider uppercase font-semibold"
                >
                  Use Template
                </Link>
                <button
                  type="button"
                  onClick={() => setPreviewPreset(null)}
                  className="p-1 hover:opacity-75 cursor-pointer"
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
