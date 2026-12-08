"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";

type Photo = { id: string; file_name: string; file_size: number; mime_type: string; url: string };

export default function PhotoGrid({ albumId }: { albumId: string }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const response = await fetch(`/api/albums/${albumId}/photos`);
    const payload = await response.json();
    if (!response.ok) setError(payload.error || "Could not load photos.");
    else { setPhotos(payload.photos); setError(""); }
    setLoading(false);
  }

  useEffect(() => { void load(); }, [albumId]);

  async function remove(id: string) {
    if (!confirm("Permanently delete this original photo?")) return;
    const response = await fetch(`/api/photos/${id}`, { method: "DELETE" });
    if (!response.ok) { setError("Could not delete photo."); return; }
    setPhotos(current => current.filter(photo => photo.id !== id));
  }

  if (loading) return <p className="mt-4 text-xs text-black/40">Loading photos…</p>;
  if (error) return <p role="alert" className="mt-4 text-xs text-red-700">{error}</p>;
  if (!photos.length) return <p className="mt-4 text-xs text-black/40">No photos uploaded to this album yet.</p>;

  return <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
    {photos.map(photo=><div key={photo.id} className="group relative overflow-hidden bg-black/5">
      <a href={photo.url} target="_blank" rel="noreferrer" className="block">
        <div className="relative aspect-square">
          <Image src={photo.url} alt={photo.file_name} fill unoptimized sizes="(max-width: 640px) 50vw, 25vw" className="object-cover"/>
        </div>
      </a>
      <div className="flex items-center justify-between gap-2 p-2">
        <span className="truncate text-[10px] text-black/60">{photo.file_name}</span>
        <button aria-label={`Delete ${photo.file_name}`} onClick={()=>remove(photo.id)} className="shrink-0 text-red-700"><Trash2 size={14}/></button>
      </div>
    </div>)}
  </div>;
}
