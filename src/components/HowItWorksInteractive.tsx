"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Pick a design",
    desc: "Open any invite live on your phone and choose the one that feels like you two.",
  },
  {
    num: "02",
    title: "Share your details",
    desc: "Names, families, events, venues and timings — through a quick form in your Studio.",
  },
  {
    num: "03",
    title: "Send one link",
    desc: "We give you one shareable link. Send it on WhatsApp with as many guests as you like.",
  },
];

export default function HowItWorksInteractive() {
  const [coupleTitle, setCoupleTitle] = useState("Ali and Ayesha");
  const [eventDate, setEventDate] = useState("26 December 2026");
  const [guestArrival, setGuestArrival] = useState("8:00 PM");
  const [eventTime, setEventTime] = useState("9:30 PM");
  const [venue, setVenue] = useState("Majestic Banquet, Karachi");
  const [dressCode, setDressCode] = useState("Ivory, Champagne & Pastel Gold");

  return (
    <section id="how-it-works" className="bg-[#FAF5ED] border-y border-[#B69558]/20 py-20 px-5">
      <div className="max-w-5xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#756B5F]">
            HOW IT WORKS
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-1 text-[#1E1B18]">
            It’s <span className="italic text-[#8D6E37]">this easy.</span>
          </h2>
          <p className="text-sm text-[#5C5349] mt-3 max-w-md mx-auto">
            Fill in a short form and we’ll turn it into an invite your guests open on their phones.
          </p>
        </div>

        {/* Interactive Split: Form vs Live iPhone Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          {/* Left: Form */}
          <div className="lg:col-span-6">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#756B5F] mb-3 text-center lg:text-left">
              ① YOU FILL IN YOUR DETAILS
            </p>
            <div className="rounded-3xl bg-white border border-[#B69558]/25 shadow-xl overflow-hidden">
              <div className="bg-[#182230] px-5 py-3 flex items-center gap-2 text-white/80 text-[11px]">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-300/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 font-mono text-[10px] text-white/70">
                  invitestory.studio/your-details
                </span>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[9px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                    COUPLE / EVENT TITLE
                  </label>
                  <input
                    type="text"
                    value={coupleTitle}
                    onChange={(e) => setCoupleTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/30 bg-[#FAF7F0]/60 text-sm text-[#1E1B18] outline-none focus:border-[#8D6E37]"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                    EVENT DATE
                  </label>
                  <input
                    type="text"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/30 bg-[#FAF7F0]/60 text-sm text-[#1E1B18] outline-none focus:border-[#8D6E37]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                      GUEST ARRIVAL
                    </label>
                    <input
                      type="text"
                      value={guestArrival}
                      onChange={(e) => setGuestArrival(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/30 bg-[#FAF7F0]/60 text-sm text-[#1E1B18] outline-none focus:border-[#8D6E37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                      DINING / MAIN EVENT
                    </label>
                    <input
                      type="text"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/30 bg-[#FAF7F0]/60 text-sm text-[#1E1B18] outline-none focus:border-[#8D6E37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                    VENUE
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/30 bg-[#FAF7F0]/60 text-sm text-[#1E1B18] outline-none focus:border-[#8D6E37]"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                    DRESS CODE
                  </label>
                  <input
                    type="text"
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/30 bg-[#FAF7F0]/60 text-sm text-[#1E1B18] outline-none focus:border-[#8D6E37]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Center Arrow */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <div className="w-10 h-10 rounded-full border border-[#B69558]/40 bg-white grid place-items-center text-[#8D6E37] shadow-sm">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Right: Live Phone Mockup */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#756B5F] mb-3">
              ② YOUR GUESTS GET THIS
            </p>
            <div className="w-[290px] rounded-[42px] bg-[#16181D] p-3 shadow-2xl border border-black/20">
              <div className="rounded-[32px] bg-[#FAF6EE] overflow-hidden text-center text-[#1E1B18]">
                {/* Dynamic Island */}
                <div className="pt-2.5 pb-1 flex justify-center">
                  <span className="w-20 h-4 rounded-full bg-[#16181D]" />
                </div>

                {/* Mini Countdown */}
                <div className="px-4 pt-3 pb-4 border-b border-[#B69558]/20">
                  <p className="font-script text-xl text-[#8D6E37]">
                    The Celebration Begins In
                  </p>
                  <p className="font-editorial text-2xl tracking-widest mt-1 text-[#1E1B18]">
                    52 : 02 : 19 : 10
                  </p>
                  <div className="grid grid-cols-4 text-[8px] uppercase tracking-wider text-[#756B5F] mt-0.5">
                    <span>Days</span>
                    <span>Hours</span>
                    <span>Mins</span>
                    <span>Secs</span>
                  </div>
                </div>

                {/* Mini Schedule */}
                <div className="px-5 py-4 bg-[#F5EFE4]/80">
                  <p className="font-script text-2xl text-[#8D6E37] mb-3">
                    Schedule of Events
                  </p>
                  <div className="space-y-2.5 text-left max-w-[200px] mx-auto text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-editorial font-semibold text-[#8D6E37]">
                        {guestArrival || "8:00 PM"}
                      </span>
                      <span className="text-[#3D352E]">Guest Arrival</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-editorial font-semibold text-[#8D6E37]">
                        {eventTime || "9:30 PM"}
                      </span>
                      <span className="text-[#3D352E]">Dining &amp; Celebration</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#B69558]/20">
                    <p className="font-script text-lg text-[#8D6E37]">Dress Code</p>
                    <p className="text-[10px] text-[#5C5349] mt-0.5">
                      {dressCode || "Ivory & Champagne"}
                    </p>
                  </div>
                </div>

                {/* Mini Closing Photo */}
                <div className="px-4 pt-3 pb-4 bg-[#FAF6EE]">
                  <p className="font-script text-xl text-[#8D6E37]">
                    Hope to see you there!
                  </p>
                  <p className="font-editorial text-sm mt-0.5 font-medium">
                    {coupleTitle || "Ali and Ayesha"}
                  </p>
                  <p className="text-[9px] text-[#756B5F] mt-0.5">
                    {eventDate} &middot; {venue}
                  </p>
                  <div className="mt-2.5 h-24 rounded-2xl overflow-hidden border border-[#B69558]/30">
                    <img
                      src="https://images.unsplash.com/photo-1771142480968-6036543055f7?auto=format&fit=crop&w=600&q=80"
                      alt="Floral wedding arrangement"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="relative overflow-hidden rounded-3xl bg-white border border-[#B69558]/20 p-7 shadow-sm hover:shadow-md transition"
            >
              <span
                className="absolute -top-6 -right-6 w-20 h-20 rounded-full border border-[#B69558]/20 pointer-events-none"
                aria-hidden="true"
              />
              <p className="font-editorial italic text-4xl text-[#C8B288] mb-3">
                {step.num}
              </p>
              <h3 className="font-editorial text-2xl text-[#1E1B18] mb-2">
                {step.title}
              </h3>
              <p className="text-xs text-[#6E655A] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#182230] text-white text-xs font-semibold tracking-[0.2em] uppercase shadow-lg hover:bg-[#233247] transition"
          >
            CHOOSE YOUR DESIGN <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
