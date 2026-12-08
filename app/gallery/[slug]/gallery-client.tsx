"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Download, LockKeyhole, X } from "lucide-react";

type Photo = { id: string; file_name: string; mime_type: string; url: string };
type Album = { id: string; name: string; description: string | null; photos: Photo[] };
type Gallery = { event: { name: string; client_name: string | null; event_date: string | null; description: string | null }; albums: Album[] };

export default function GalleryClient({ slug }: { slug: string }) {
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [locked, setLocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [lightbox, setLightbox] = useState<Photo | null>(null);

  async function load() {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/gallery/${slug}`, { cache: "no-store" });
      const data = await response.json();
      if (response.status === 401 && data.locked) { setLocked(true); setGallery(null); }
      else if (!response.ok) throw new Error(data.error || "Gallery unavailable.");
      else { setGallery(data); setLocked(false); }
    } catch (e) { setError(e instanceof Error ? e.message : "Gallery unavailable."); }
    finally { setBusy(false); }
  }

  useEffect(() => { void load(); }, [slug]);

  async function unlock(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch(`/api/gallery/${slug}/unlock`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not unlock gallery.");
      setPassword(""); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not unlock gallery."); setBusy(false); }
  }

  if (busy && !gallery) return <main className="flex min-h-screen items-center justify-center bg-[#11110f] text-sm text-white/50">Opening your gallery…</main>;
  if (locked) return <main className="flex min-h-screen items-center justify-center bg-[#11110f] px-5 py-16 text-[#f4f0e8]"><form onSubmit={unlock} className="w-full max-w-md border border-white/10 bg-white/[.03] p-8"><LockKeyhole className="gold" size={24}/><p className="eyebrow mt-7">Private client gallery</p><h1 className="display-font mt-3 text-4xl">A moment, just for you.</h1><p className="mt-3 text-sm leading-6 text-white/50">Enter the password shared by your photographer to view your photographs.</p><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Gallery password" className="mt-7 w-full border border-white/15 bg-transparent px-4 py-4 text-sm outline-none focus:border-[#c6a66b]"/>{error && <p role="alert" className="mt-3 text-xs text-red-300">{error}</p>}<button disabled={busy} className="mt-4 w-full bg-[#c6a66b] px-4 py-4 text-[10px] uppercase tracking-[.2em] text-[#171713] disabled:opacity-50">{busy ? "Checking…" : "Open gallery"}</button><p className="mt-8 text-center text-[9px] tracking-[.15em] text-white/30">GOLDEN HOUR · EVERY FRAME TELLS A STORY</p></form></main>;
  if (error && !gallery) return <main className="flex min-h-screen items-center justify-center bg-[#11110f] px-6 text-center text-sm text-white/65">{error}</main>;
  if (!gallery) return null;

  return <main className="min-h-screen bg-[#f1ede5] text-[#171713]">
    <header className="flex items-center justify-between bg-[#11110f] px-[6vw] py-6 text-[#f4f0e8]"><Link href="/" className="display-font text-lg tracking-[.12em]">GOLDEN<span className="gold"> HOUR</span></Link><span className="text-[9px] uppercase tracking-[.2em] text-white/45">Private gallery</span></header>
    <section className="bg-[#171713] px-[7vw] py-16 text-[#f4f0e8] md:py-24"><p className="eyebrow">A collection for you</p><h1 className="display-font mt-5 text-5xl md:text-7xl">{gallery.event.name}</h1><p className="mt-5 text-xs tracking-[.12em] text-white/55">{[gallery.event.client_name, gallery.event.event_date].filter(Boolean).join(" · ")}</p>{gallery.event.description && <p className="mt-5 max-w-2xl text-sm leading-7 text-white/55">{gallery.event.description}</p>}</section>
    <div className="space-y-16 px-[6vw] py-14 md:py-20">{gallery.albums.map(album=><section key={album.id}><div className="mb-7 flex items-end justify-between gap-4"><div><p className="eyebrow">Album</p><h2 className="display-font mt-2 text-3xl md:text-4xl">{album.name}</h2>{album.description && <p className="mt-2 text-xs text-black/50">{album.description}</p>}</div><span className="text-[9px] uppercase tracking-[.16em] text-black/40">{album.photos.length} photographs</span></div><div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">{album.photos.map(photo=><button key={photo.id} onClick={()=>setLightbox(photo)} className="relative aspect-square overflow-hidden bg-black/5 text-left"><Image src={photo.url} alt={photo.file_name} fill unoptimized sizes="(max-width: 640px) 50vw, 20vw" className="object-cover transition duration-500 hover:scale-105"/></button>)}</div></section>)}</div>
    <footer className="bg-[#11110f] px-6 py-9 text-center text-[9px] tracking-[.2em] text-white/35">A PRIVATE COLLECTION · GOLDEN HOUR STUDIO</footer>
    {lightbox && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4" onClick={()=>setLightbox(null)}><button aria-label="Close photo" className="absolute right-5 top-5 text-white"><X/></button><a href={"/api/gallery/" + slug + "/photos/" + lightbox.id + "/download"} onClick={e=>e.stopPropagation()} className="absolute bottom-5 right-5 flex items-center gap-2 bg-[#c6a66b] px-4 py-3 text-[10px] uppercase tracking-[.15em] text-black"><Download size={14}/> Download original</a><div className="relative h-[82vh] w-full max-w-6xl" onClick={e=>e.stopPropagation()}><Image src={lightbox.url} alt={lightbox.file_name} fill unoptimized sizes="100vw" className="object-contain"/></div></div>}
  </main>;
}
