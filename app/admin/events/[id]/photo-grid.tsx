"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Trash2 } from "lucide-react";

type Photo = { id: string; file_name: string; file_size: number; mime_type: string; url: string };

export default function PhotoGrid({ albumId, refreshKey = 0 }: { albumId: string; refreshKey?: number }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const response = await fetch(`/api/albums/${albumId}/photos`);
    const payload = await response.json();
    if (!response.ok) setError(payload.error || "Could not load photos.");
    else { setPhotos(payload.photos); setError(""); }
    setLoading(false);
  }

  useEffect(() => { void load(); }, [albumId, refreshKey]);

  async function download(id: string) {
    setDownloading(id);
    setError("");
    try {
      const response = await fetch(`/api/photos/${id}/download`);
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not prepare download.");
      window.location.assign(payload.download_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not prepare download.");
    } finally {
      setDownloading(null);
    }
  }

  async function remove(id: string) {
    if (!confirm("Permanently delete this original photo?")) return;
    const response = await fetch(`/api/photos/${id}`, { method: "DELETE" });
    if (!response.ok) { setError("Could not delete photo."); return; }
    setPhotos(current => current.filter(photo => photo.id !== id));
  }

  if (loading) return <p className="mt-4 text-xs text-black/40">Loading photos…</p>;
  if (!photos.length) return <p className="mt-4 text-xs text-black/40">No photos uploaded to this album yet.</p>;

  return <div className="mt-5">
    {error && <p role="alert" className="mb-3 text-xs text-red-700">{error}</p>}
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {photos.map(photo=><div key={photo.id} className="group relative overflow-hidden bg-black/5">
        <a href={photo.url} target="_blank" rel="noreferrer" className="block">
          <div className="relative aspect-square">
            <Image src={photo.url} alt={photo.file_name} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover"/>
          </div>
        </a>
        <div className="flex items-center justify-between gap-2 p-2">
          <span className="truncate text-[10px] text-black/60">{photo.file_name}</span>
          <div className="flex shrink-0 items-center gap-3">
            <button aria-label={`Download ${photo.file_name}`} title="Download original" disabled={downloading === photo.id} onClick={()=>download(photo.id)} className="text-black/65 disabled:opacity-40"><Download size={14}/></button>
            <button aria-label={`Delete ${photo.file_name}`} title="Delete photo" onClick={()=>remove(photo.id)} className="text-red-700"><Trash2 size={14}/></button>
          </div>
        </div>
      </div>)}
    </div>
  </div>;
}
