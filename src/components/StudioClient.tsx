"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  ImagePlus,
  Laptop,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import InvitationRenderer from "@/components/InvitationRenderer";
import {
  getPresetById,
  slugifyTitle,
  TEMPLATE_PRESETS,
  type InvitationData,
} from "@/lib/templates";

interface StudioClientProps {
  initialTemplateId?: string;
  existingInvitation?: InvitationData | null;
}

const ACCENT_SWATCHES = ["#B69558", "#9E2A2B", "#A88444", "#C87D55", "#8B5E6B", "#4F6D5E", "#D6BC88"];

export default function StudioClient({
  initialTemplateId,
  existingInvitation,
}: StudioClientProps) {
  const router = useRouter();
  const preset = getPresetById(existingInvitation?.templateId || initialTemplateId);

  const [data, setData] = useState<InvitationData>(
    existingInvitation || {
      ...preset.defaults,
      slug: slugifyTitle(preset.defaults.title),
      published: true,
    }
  );

  const [activeTab, setActiveTab] = useState<"details" | "events" | "design">("details");
  const [deviceView, setDeviceView] = useState<"mobile" | "desktop">("mobile");
  const [replayKey, setReplayKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Restore unsaved draft if returning from /auth
  useEffect(() => {
    if (existingInvitation) return;
    const draft = localStorage.getItem("invitestory_draft");
    if (draft) {
      try {
        const parsed = JSON.parse(draft);
        if (parsed && parsed.title) setData(parsed);
        localStorage.removeItem("invitestory_draft");
      } catch {
        // ignore invalid draft
      }
    }
  }, [existingInvitation]);

  const switchTemplate = (templateId: InvitationData["templateId"]) => {
    const next = getPresetById(templateId);
    setData((prev) => ({
      ...prev,
      templateId: next.id,
      accentColor: next.defaults.accentColor,
      animationStyle: next.defaults.animationStyle,
      coverImage: prev.coverImage.startsWith("/uploads/") ? prev.coverImage : next.defaults.coverImage,
    }));
    setReplayKey((k) => k + 1);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (res.status === 401) {
        localStorage.setItem("invitestory_draft", JSON.stringify(data));
        router.push("/auth?next=/studio");
        return;
      }
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setData((prev) => ({ ...prev, coverImage: json.url }));
      setStatusMsg("Image uploaded!");
      setTimeout(() => setStatusMsg(""), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const isEditing = Boolean(data.id);
      const url = isEditing ? `/api/invitations/${data.id}` : "/api/invitations";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.status === 401) {
        localStorage.setItem("invitestory_draft", JSON.stringify(data));
        router.push(`/auth?next=${encodeURIComponent(isEditing ? `/studio/${data.id}` : "/studio")}`);
        return;
      }

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save invitation");

      const saved = json.invitation;
      setData((prev) => ({ ...prev, id: saved.id, slug: saved.slug }));
      setStatusMsg("Saved & Published!");
      if (!isEditing) {
        router.replace(`/studio/${saved.id}`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const addEventRow = () => {
    setData((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        { name: "Reception Dinner", date: "15 Feb 2027", time: "7:30 PM", venue: prev.venueName },
      ],
    }));
  };

  const updateEventRow = (idx: number, field: string, value: string) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((ev, i) => (i === idx ? { ...ev, [field]: value } : ev)),
    }));
  };

  const removeEventRow = (idx: number) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0]">
      <Navbar />

      {/* Studio Top Bar */}
      <div className="border-b border-[#B69558]/20 bg-white/80 backdrop-blur-sm px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#8D6E37]">
            Invitation Studio
          </span>
          {statusMsg && (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs">
              <Check className="w-3.5 h-3.5" /> {statusMsg}
            </span>
          )}
          {errorMsg && (
            <span className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs">
              {errorMsg}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {data.id && data.slug && (
            <Link
              href={`/invite/${data.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#B69558]/40 bg-white text-xs font-medium text-[#1E1B18] hover:border-[#8D6E37]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Live
            </Link>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1E1B18] text-white text-xs font-semibold tracking-wider uppercase cursor-pointer hover:bg-[#2E2924] disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5 text-[#D6BC88]" />
            {saving ? "Saving..." : data.id ? "Save Changes" : "Save & Publish"}
          </button>
        </div>
      </div>

      {/* Split-Screen Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* LEFT: EDITOR CONTROLS */}
        <aside className="lg:col-span-5 xl:col-span-4 border-r border-[#B69558]/20 bg-white/75 p-5 overflow-y-auto max-h-[calc(100vh-120px)]">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-[#F3EDE0] mb-6">
            {[
              { id: "details", label: "Details" },
              { id: "events", label: "Events" },
              { id: "design", label: "Design" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`py-2 rounded-full text-[11px] font-semibold tracking-wider uppercase cursor-pointer transition ${
                  activeTab === t.id ? "bg-[#1E1B18] text-white" : "text-[#4A433B]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "details" && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Event Category
                </label>
                <select
                  value={data.category}
                  onChange={(e) =>
                    setData((p) => ({ ...p, category: e.target.value as InvitationData["category"] }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                >
                  <option value="wedding">Wedding</option>
                  <option value="engagement">Nikah / Engagement</option>
                  <option value="birthday">Birthday</option>
                  <option value="celebration">Gala / Celebration</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Couple / Event Title
                </label>
                <input
                  type="text"
                  value={data.title}
                  onChange={(e) => setData((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Subtitle / Ceremony Label
                </label>
                <input
                  type="text"
                  value={data.subtitle}
                  onChange={(e) => setData((p) => ({ ...p, subtitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Host / Blessing Line
                </label>
                <input
                  type="text"
                  value={data.hostLine}
                  onChange={(e) => setData((p) => ({ ...p, hostLine: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Event Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  value={data.eventDate}
                  onChange={(e) => setData((p) => ({ ...p, eventDate: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Venue Name
                </label>
                <input
                  type="text"
                  value={data.venueName}
                  onChange={(e) => setData((p) => ({ ...p, venueName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Venue Address
                </label>
                <textarea
                  rows={2}
                  value={data.venueAddress}
                  onChange={(e) => setData((p) => ({ ...p, venueAddress: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Google Maps Link
                </label>
                <input
                  type="url"
                  value={data.mapUrl}
                  onChange={(e) => setData((p) => ({ ...p, mapUrl: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Invitation Quote / Message
                </label>
                <textarea
                  rows={3}
                  value={data.storyQuote}
                  onChange={(e) => setData((p) => ({ ...p, storyQuote: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === "events" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#5C5349]">Add ceremonies or party schedule items.</p>
                <button
                  type="button"
                  onClick={addEventRow}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1E1B18] text-white text-[10px] font-semibold tracking-wider uppercase cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add Event
                </button>
              </div>

              {data.events.map((ev, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-[#B69558]/30 bg-white space-y-2.5 relative"
                >
                  <button
                    type="button"
                    onClick={() => removeEventRow(idx)}
                    className="absolute top-3 right-3 text-[#756B5F] hover:text-red-600 cursor-pointer"
                    aria-label="Remove event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={ev.name}
                    onChange={(e) => updateEventRow(idx, "name", e.target.value)}
                    placeholder="Event Name"
                    className="w-full px-3 py-2 rounded-lg border border-[#B69558]/25 text-sm font-medium"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ev.date}
                      onChange={(e) => updateEventRow(idx, "date", e.target.value)}
                      placeholder="14 Feb 2027"
                      className="px-3 py-2 rounded-lg border border-[#B69558]/25 text-xs"
                    />
                    <input
                      type="text"
                      value={ev.time}
                      onChange={(e) => updateEventRow(idx, "time", e.target.value)}
                      placeholder="7:00 PM"
                      className="px-3 py-2 rounded-lg border border-[#B69558]/25 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={ev.venue}
                    onChange={(e) => updateEventRow(idx, "venue", e.target.value)}
                    placeholder="Venue"
                    className="w-full px-3 py-2 rounded-lg border border-[#B69558]/25 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "design" && (
            <div className="space-y-5">
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-2">
                  Template Theme
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TEMPLATE_PRESETS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => switchTemplate(t.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                        data.templateId === t.id
                          ? "border-[#1E1B18] bg-[#F3EDE0]"
                          : "border-[#B69558]/25 bg-white hover:border-[#8D6E37]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-editorial text-lg">{t.name}</span>
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: t.palette.accent }}
                        />
                      </div>
                      <p className="text-[10px] text-[#756B5F] capitalize">{t.category}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-2">
                  Accent Gold / Theme Color
                </label>
                <div className="flex items-center gap-2.5">
                  {ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setData((p) => ({ ...p, accentColor: hex }))}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition ${
                        data.accentColor === hex ? "border-[#1E1B18] scale-110" : "border-white"
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select color ${hex}`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-2">
                  Cover Portrait / Photo
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 py-2.5 px-4 rounded-xl border border-dashed border-[#B69558] bg-[#FAF7F0] text-xs font-medium text-center cursor-pointer hover:bg-[#F3EDE0] flex items-center justify-center gap-2">
                    <ImagePlus className="w-4 h-4 text-[#8D6E37]" />
                    {uploading ? "Uploading..." : "Upload Photo (JPG/PNG/WEBP)"}
                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2.5">
                  {["/assets/couple-hero.jpg", "/assets/floral-corner.jpg", "/assets/venue-bokeh.jpg"].map(
                    (img) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setData((p) => ({ ...p, coverImage: img }))}
                        className={`rounded-lg overflow-hidden border-2 h-14 cursor-pointer ${
                          data.coverImage === img ? "border-[#1E1B18]" : "border-transparent"
                        }`}
                      >
                        <img src={img} alt="Preset artwork" className="w-full h-full object-cover" />
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#B69558]/25 bg-white">
                <div>
                  <p className="text-xs font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#8D6E37]" />
                    Floating Petals &amp; Confetti
                  </p>
                  <p className="text-[11px] text-[#756B5F]">Ambient particles &amp; opening burst</p>
                </div>
                <input
                  type="checkbox"
                  checked={data.particlesEnabled}
                  onChange={(e) => setData((p) => ({ ...p, particlesEnabled: e.target.checked }))}
                  className="w-4 h-4 accent-[#1E1B18]"
                />
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-[#756B5F] mb-1">
                  Custom Share Slug (/invite/...)
                </label>
                <input
                  type="text"
                  value={data.slug}
                  onChange={(e) => setData((p) => ({ ...p, slug: slugifyTitle(e.target.value) }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#B69558]/35 bg-white text-sm"
                />
              </div>
            </div>
          )}
        </aside>

        {/* RIGHT: LIVE INTERACTIVE PREVIEW */}
        <section className="lg:col-span-7 xl:col-span-8 bg-[#EFE8DA] p-4 sm:p-6 flex flex-col items-center">
          <div className="w-full max-w-4xl flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/80 border border-[#B69558]/25">
              <button
                type="button"
                onClick={() => setDeviceView("mobile")}
                className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 cursor-pointer ${
                  deviceView === "mobile" ? "bg-[#1E1B18] text-white" : "text-[#4A433B]"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
              <button
                type="button"
                onClick={() => setDeviceView("desktop")}
                className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 cursor-pointer ${
                  deviceView === "desktop" ? "bg-[#1E1B18] text-white" : "text-[#4A433B]"
                }`}
              >
                <Laptop className="w-3.5 h-3.5" /> Desktop
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="px-3.5 py-1.5 rounded-full bg-white/85 border border-[#B69558]/30 text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:border-[#8D6E37]"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Replay Opening
            </button>
          </div>

          <div
            className={`transition-all duration-300 shadow-2xl overflow-hidden bg-[#FAF7F0] relative ${
              deviceView === "mobile"
                ? "w-full max-w-[400px] h-[720px] rounded-[2.25rem] border-[8px] border-[#1E1B18]"
                : "w-full max-w-4xl h-[720px] rounded-2xl border border-[#B69558]/30"
            }`}
          >
            <InvitationRenderer data={data} previewMode replayKey={replayKey} />
          </div>
        </section>
      </div>
    </div>
  );
}
