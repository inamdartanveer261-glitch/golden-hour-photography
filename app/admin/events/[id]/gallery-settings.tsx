"use client";

import { FormEvent, useState } from "react";
import { Copy, ExternalLink } from "lucide-react";

export default function GallerySettings({ eventId, slug, initialPublished }: { eventId: string; slug: string; initialPublished: boolean }) {
  const [published, setPublished] = useState(initialPublished);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/gallery/${slug}` : `/gallery/${slug}`;

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: published, ...(password ? { gallery_password: password } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update gallery.");
      setPassword(""); setNotice("Gallery settings saved.");
    } catch (e) { setNotice(e instanceof Error ? e.message : "Could not update gallery."); }
    finally { setBusy(false); }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(url); setNotice("Gallery link copied."); }
    catch { setNotice(url); }
  }

  return <section className="mt-10 border border-black/10 bg-white/70 p-6 md:p-8">
    <p className="eyebrow">Client sharing</p><h2 className="display-font mt-2 text-3xl">Private gallery access</h2>
    <p className="mt-2 text-xs leading-6 text-black/50">Publish the gallery when it is ready. Add a password to restrict viewing. Original files remain in private storage.</p>
    <form onSubmit={save} className="mt-6 grid gap-5 md:grid-cols-2">
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={published} onChange={e=>setPublished(e.target.checked)} className="h-4 w-4 accent-[#9b8052]"/> Gallery is published</label>
      <label className="text-xs">Set or change gallery password<input type="password" minLength={8} maxLength={200} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Leave blank to keep current password" className="mt-2 w-full border border-black/15 bg-transparent px-3 py-3 text-sm outline-none focus:border-[#9b8052]"/></label>
      <div className="flex flex-wrap gap-3 md:col-span-2"><button disabled={busy} className="bg-[#171713] px-5 py-3 text-[10px] uppercase tracking-[.18em] text-white disabled:opacity-50">{busy ? "Saving…" : "Save gallery settings"}</button><button type="button" onClick={copy} className="inline-flex items-center gap-2 border border-black/20 px-5 py-3 text-[10px] uppercase tracking-[.18em]"><Copy size={13}/> Copy link</button><a href={`/gallery/${slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-black/20 px-5 py-3 text-[10px] uppercase tracking-[.18em]">Preview <ExternalLink size={13}/></a></div>
      {notice && <p role="status" className="text-xs text-black/55 md:col-span-2">{notice}</p>}
    </form>
    <p className="mt-5 break-all text-[10px] text-black/40">{url}</p>
  </section>;
}
