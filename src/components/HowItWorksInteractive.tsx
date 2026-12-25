"use client";

import React, { useEffect, useMemo, useState } from "react";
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

function pad2(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function formatReadableDate(isoDate: string) {
  if (!isoDate) return "Select an event date";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatTime12h(time24: string) {
  if (!time24 || !time24.includes(":")) return time24;
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${pad2(m)} ${suffix}`;
}

export default function HowItWorksInteractive() {
  const [coupleTitle, setCoupleTitle] = useState("Ali and Ayesha");
  const [eventDate, setEventDate] = useState("2027-02-14");
  const [guestArrival, setGuestArrival] = useState("20:00");
  const [eventTime, setEventTime] = useState("21:30");
  const [venue, setVenue] = useState("Pearl Heritage Courtyard, Karachi");
  const [dressCode, setDressCode] = useState("Ivory, Champagne & Pastel Gold");
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [imgSrc, setImgSrc] = useState(
    "https://images.unsplash.com/photo-1771142480968-6036543055f7?auto=format&fit=crop&w=600&q=80"
  );

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const countdown = useMemo(() => {
    if (!eventDate) {
      return { status: "invalid" as const, text: "-- : -- : -- : --" };
    }
    const timePart = guestArrival && guestArrival.includes(":") ? guestArrival : "19:00";
    const targetMs = new Date(`${eventDate}T${timePart}:00`).getTime();
    if (Number.isNaN(targetMs)) {
      return { status: "invalid" as const, text: "-- : -- : -- : --" };
    }
    const diff = targetMs - nowMs;
    if (diff <= 0) {
      return { status: "passed" as const, text: "Event date passed" };
    }
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return {
      status: "active" as const,
      text: `${pad2(days)} : ${pad2(hours)} : ${pad2(mins)} : ${pad2(secs)}`,
    };
  }, [eventDate, guestArrival, nowMs]);

  return (
    <section id="how-it-works" className="bg-[#F7F2E9] border-y border-[#D9C7AD]/50 py-20 px-5">
      <div className="max-w-5xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#756B5F]">
            HOW IT WORKS
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-1 text-[#252321]">
            A beautiful invitation, <span className="italic text-[#8D6E37]">in three simple steps.</span>
          </h2>
          <p className="text-sm text-[#5C5349] mt-3 max-w-md mx-auto">
            Choose a design, add your event details, and share one beautiful link with your guests.
          </p>
        </div>

        {/* Interactive Split: Form vs Live iPhone Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          {/* Left: Form */}
          <div className="lg:col-span-6">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#756B5F] mb-3 text-center lg:text-left">
              1. YOU FILL IN YOUR DETAILS
            </p>
            <div className="rounded-3xl bg-white border border-[#D9C7AD]/60 shadow-xl overflow-hidden">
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
                  <label
                    htmlFor="demo-couple-title"
                    className="block text-[10px] tracking-[0.18em] uppercase text-[#6E655A] mb-1"
                  >
                    COUPLE / EVENT TITLE
                  </label>
                  <input
                    id="demo-couple-title"
                    type="text"
                    value={coupleTitle}
                    onChange={(e) => setCoupleTitle(e.target.value)}
                    placeholder="e.g. Ali and Ayesha"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C7AD] bg-[#FAF7F0]/60 text-sm text-[#252321] outline-none focus:border-[#8D6E37]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-event-date"
                    className="block text-[10px] tracking-[0.18em] uppercase text-[#6E655A] mb-1"
                  >
                    EVENT DATE
                  </label>
                  <input
                    id="demo-event-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C7AD] bg-[#FAF7F0]/60 text-sm text-[#252321] outline-none focus:border-[#8D6E37]"
                  />
                  <p className="text-[11px] text-[#756B5F] mt-1">
                    Updates the live countdown in the phone preview.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="demo-guest-arrival"
                      className="block text-[10px] tracking-[0.18em] uppercase text-[#6E655A] mb-1"
                    >
                      GUEST ARRIVAL
                    </label>
                    <input
                      id="demo-guest-arrival"
                      type="time"
                      value={guestArrival}
                      onChange={(e) => setGuestArrival(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C7AD] bg-[#FAF7F0]/60 text-sm text-[#252321] outline-none focus:border-[#8D6E37]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="demo-main-event"
                      className="block text-[10px] tracking-[0.18em] uppercase text-[#6E655A] mb-1"
                    >
                      DINING / MAIN EVENT
                    </label>
                    <input
                      id="demo-main-event"
                      type="time"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C7AD] bg-[#FAF7F0]/60 text-sm text-[#252321] outline-none focus:border-[#8D6E37]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-venue"
                    className="block text-[10px] tracking-[0.18em] uppercase text-[#6E655A] mb-1"
                  >
                    VENUE
                  </label>
                  <input
                    id="demo-venue"
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Venue name and city"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C7AD] bg-[#FAF7F0]/60 text-sm text-[#252321] outline-none focus:border-[#8D6E37]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="demo-dress-code"
                    className="block text-[10px] tracking-[0.18em] uppercase text-[#6E655A] mb-1"
                  >
                    DRESS CODE
                  </label>
                  <input
                    id="demo-dress-code"
                    type="text"
                    value={dressCode}
                    onChange={(e) => setDressCode(e.target.value)}
                    placeholder="Optional attire note"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C7AD] bg-[#FAF7F0]/60 text-sm text-[#252321] outline-none focus:border-[#8D6E37]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Center Arrow */}
          <div className="hidden lg:flex lg:col-span-1 justify-center">
            <div className="w-10 h-10 rounded-full border border-[#D9C7AD] bg-white grid place-items-center text-[#8D6E37] shadow-sm">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Right: Live Phone Mockup */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#756B5F] mb-3">
              2. YOUR GUESTS GET THIS
            </p>
            <div className="w-[290px] rounded-[42px] bg-[#16181D] p-3 shadow-2xl border border-black/20">
              <div className="rounded-[32px] bg-[#FAF6EE] overflow-hidden text-center text-[#252321]">
                {/* Dynamic Island */}
                <div className="pt-2.5 pb-1 flex justify-center">
                  <span className="w-20 h-4 rounded-full bg-[#16181D]" />
                </div>

                {/* Live Dynamic Countdown */}
                <div className="px-4 pt-3 pb-4 border-b border-[#D9C7AD]/45">
                  <p className="font-script text-xl text-[#8D6E37]">
                    The Celebration Begins In
                  </p>
                  {countdown.status === "passed" ? (
                    <p className="font-editorial text-lg mt-1.5 text-[#8D6E37] italic">
                      Event date passed
                    </p>
                  ) : (
                    <>
                      <p className="font-editorial text-2xl tracking-widest mt-1 text-[#252321]">
                        {countdown.text}
                      </p>
                      <div className="grid grid-cols-4 text-[8px] uppercase tracking-wider text-[#756B5F] mt-0.5">
                        <span>Days</span>
                        <span>Hours</span>
                        <span>Mins</span>
                        <span>Secs</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Mini Schedule */}
                <div className="px-5 py-4 bg-[#F5EFE4]/80">
                  <p className="font-script text-2xl text-[#8D6E37] mb-3">
                    Schedule of Events
                  </p>
                  <div className="space-y-2.5 text-left max-w-[200px] mx-auto text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-editorial font-semibold text-[#8D6E37]">
                        {formatTime12h(guestArrival) || "8:00 PM"}
                      </span>
                      <span className="text-[#3D352E]">Guest Arrival</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-editorial font-semibold text-[#8D6E37]">
                        {formatTime12h(eventTime) || "9:30 PM"}
                      </span>
                      <span className="text-[#3D352E]">Dining &amp; Celebration</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#D9C7AD]/45">
                    <p className="font-script text-lg text-[#8D6E37]">Dress Code</p>
                    <p className="text-[10px] text-[#5C5349] mt-0.5">
                      {dressCode.trim() || "Ivory & Champagne"}
                    </p>
                  </div>
                </div>

                {/* Mini Closing Photo */}
                <div className="px-4 pt-3 pb-4 bg-[#FAF6EE]">
                  <p className="font-script text-xl text-[#8D6E37]">
                    Hope to see you there!
                  </p>
                  <p className="font-editorial text-sm mt-0.5 font-medium">
                    {coupleTitle.trim() || "Ali and Ayesha"}
                  </p>
                  <p className="text-[9px] text-[#756B5F] mt-0.5">
                    {formatReadableDate(eventDate)} &middot; {venue.trim() || "Karachi"}
                  </p>
                  <div className="mt-2.5 h-24 rounded-2xl overflow-hidden border border-[#D9C7AD]/60">
                    <img
                      src={imgSrc}
                      onError={() => setImgSrc("/assets/floral-corner.jpg")}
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
              className="relative overflow-hidden rounded-3xl bg-white border border-[#D9C7AD]/50 p-7 shadow-sm hover:shadow-md transition"
            >
              <span
                className="absolute -top-6 -right-6 w-20 h-20 rounded-full border border-[#D9C7AD]/40 pointer-events-none"
                aria-hidden="true"
              />
              <p className="font-editorial italic text-4xl text-[#C8B288] mb-3">
                {step.num}
              </p>
              <h3 className="font-editorial text-2xl text-[#252321] mb-2">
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
