"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface RsvpItem {
  id: string;
  guestName: string;
  email: string;
  attending: string;
  guestCount: number;
  message: string;
  createdAt: string;
}

export interface DashboardInvitation {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  templateId: string;
  eventDate: string;
  venueName: string;
  views: number;
  rsvps: RsvpItem[];
}

export default function DashboardClient({
  userName,
  initialInvitations,
}: {
  userName: string;
  initialInvitations: DashboardInvitation[];
}) {
  const router = useRouter();
  const [invitations, setInvitations] = useState(initialInvitations);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedRsvpInv, setSelectedRsvpInv] = useState<DashboardInvitation | null>(null);

  const copyShareUrl = async (inv: DashboardInvitation) => {
    const url = `${window.location.origin}/invite/${inv.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(inv.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this invitation and all its RSVPs?")) return;
    const res = await fetch(`/api/invitations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setInvitations((prev) => prev.filter((i) => i.id !== id));
      router.refresh();
    }
  };

  const exportCsv = (inv: DashboardInvitation) => {
    const header = ["Guest Name", "Email", "Attending", "Guests", "Message", "Submitted"];
    const rows = inv.rsvps.map((r) => [
      `"${r.guestName.replace(/"/g, '""')}"`,
      `"${r.email.replace(/"/g, '""')}"`,
      r.attending,
      String(r.guestCount),
      `"${r.message.replace(/"/g, '""')}"`,
      new Date(r.createdAt).toLocaleDateString(),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.slug}-rsvps.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-6xl mx-auto px-5 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#756B5F]">
            WELCOME BACK, {userName.toUpperCase()}
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl mt-1">Your Invitations</h1>
        </div>
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E1B18] text-white text-xs font-semibold tracking-[0.18em] uppercase hover:bg-[#2E2924] transition"
        >
          <Plus className="w-4 h-4 text-[#D6BC88]" />
          New Invitation
        </Link>
      </div>

      {invitations.length === 0 ? (
        <div className="rounded-3xl border border-[#B69558]/30 bg-white/85 p-12 text-center">
          <h2 className="font-editorial text-3xl">No invitations yet</h2>
          <p className="text-sm text-[#6E655A] mt-2 mb-6">
            Pick a template in the Studio and publish your first shareable event website in minutes.
          </p>
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E1B18] text-white text-xs font-semibold tracking-[0.18em] uppercase"
          >
            Open Studio
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invitations.map((inv) => {
            const totalGuests = inv.rsvps
              .filter((r) => r.attending === "yes")
              .reduce((sum, r) => sum + r.guestCount, 0);

            return (
              <article
                key={inv.id}
                className="rounded-3xl border border-[#B69558]/25 bg-white/90 p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-[#F3EDE0] text-[#8D6E37] text-[10px] font-semibold tracking-wider uppercase">
                      {inv.category}
                    </span>
                    <span className="text-xs text-[#756B5F] flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> {inv.views} views
                    </span>
                  </div>

                  <h2 className="font-editorial text-3xl text-[#1E1B18]">{inv.title}</h2>
                  <p className="text-xs text-[#6E655A] mt-1">{inv.subtitle}</p>
                  <p className="text-xs text-[#756B5F] mt-2">{inv.venueName}</p>

                  <div className="mt-4 p-3 rounded-2xl bg-[#FAF7F0] border border-[#B69558]/20 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#756B5F]">RSVPs</p>
                      <p className="text-sm font-semibold text-[#1E1B18]">
                        {inv.rsvps.length} responses ({totalGuests} attending)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRsvpInv(inv)}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#B69558]/35 text-[10px] font-semibold tracking-wider uppercase cursor-pointer hover:border-[#8D6E37] flex items-center gap-1"
                    >
                      <Users className="w-3 h-3" /> Guest List
                    </button>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#B69558]/15 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => copyShareUrl(inv)}
                    className="flex-1 py-2 px-3 rounded-full border border-[#1E1B18]/15 text-[10px] font-semibold tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer hover:border-[#8D6E37]"
                  >
                    {copiedId === inv.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Link
                      </>
                    )}
                  </button>

                  <Link
                    href={`/studio/${inv.id}`}
                    className="p-2 rounded-full border border-[#1E1B18]/15 hover:border-[#8D6E37]"
                    title="Edit in Studio"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/invite/${inv.slug}`}
                    target="_blank"
                    className="p-2 rounded-full border border-[#1E1B18]/15 hover:border-[#8D6E37]"
                    title="Open Live Invitation"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(inv.id)}
                    className="p-2 rounded-full border border-[#1E1B18]/15 text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* RSVP GUEST LIST MODAL */}
      {selectedRsvpInv && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm grid place-items-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedRsvpInv(null);
          }}
        >
          <div className="w-full max-w-2xl rounded-3xl bg-[#FAF7F0] border border-[#B69558]/35 p-6 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#B69558]/20">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#756B5F]">
                  RSVP GUEST LIST
                </p>
                <h2 className="font-editorial text-3xl">{selectedRsvpInv.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                {selectedRsvpInv.rsvps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => exportCsv(selectedRsvpInv)}
                    className="px-3.5 py-2 rounded-full bg-[#1E1B18] text-white text-[10px] font-semibold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedRsvpInv(null)}
                  className="p-2 text-[#756B5F] hover:text-[#1E1B18] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto mt-4 space-y-3">
              {selectedRsvpInv.rsvps.length === 0 ? (
                <p className="text-center text-sm text-[#756B5F] py-10">
                  No RSVPs yet. Share your link to start collecting responses!
                </p>
              ) : (
                selectedRsvpInv.rsvps.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-2xl bg-white border border-[#B69558]/20 flex items-start justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#1E1B18]">{r.guestName}</p>
                      {r.email && <p className="text-xs text-[#756B5F]">{r.email}</p>}
                      {r.message && (
                        <p className="text-xs italic text-[#4A433B] mt-1.5">“{r.message}”</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                          r.attending === "yes"
                            ? "bg-emerald-50 text-emerald-700"
                            : r.attending === "maybe"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {r.attending === "yes"
                          ? "Attending"
                          : r.attending === "maybe"
                          ? "Tentative"
                          : "Declined"}
                      </span>
                      <p className="text-xs text-[#756B5F] mt-1">{r.guestCount} guests</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
