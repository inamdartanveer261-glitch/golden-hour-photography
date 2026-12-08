"use client";

import { FormEvent, useState } from "react";
import PhotoUploader from "./photo-uploader";
import PhotoGrid from "./photo-grid";

type Album = { id: string; name: string; description: string | null; created_at: string };

export default function AlbumManager({ eventId, initialAlbums }: { eventId: string; initialAlbums: Album[] }) {
  const [albums, setAlbums] = useState(initialAlbums);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [photoRefresh, setPhotoRefresh] = useState(0);

  async function addAlbum(e: FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    const response = await fetch("/api/albums", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event_id: eventId, name, description: description || null }) });
    const payload = await response.json(); setBusy(false);
    if (!response.ok) { setNotice(payload.error || "Could not create album."); return; }
    setAlbums(current => [...current, payload.album]); setName(""); setDescription(""); setNotice("Album created.");
  }

  async function removeAlbum(id: string) {
    if (!confirm("Delete this album and its photo records?")) return;
    const response = await fetch(`/api/albums/${id}`, { method: "DELETE" });
    if (!response.ok) { setNotice("Could not delete album."); return; }
    setAlbums(current => current.filter(album => album.id !== id));
  }

  return <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
    <form onSubmit={addAlbum} className="h-fit border border-black/10 bg-white/70 p-6">
      <h2 className="display-font text-2xl">Create album</h2>
      <label className="mt-6 block text-xs">Album name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Wedding ceremony" className="mt-2 w-full border border-black/15 bg-transparent px-3 py-3 text-sm outline-none focus:border-[#9b8052]"/></label>
      <label className="mt-4 block text-xs">Description (optional)<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3} className="mt-2 w-full border border-black/15 bg-transparent px-3 py-3 text-sm outline-none focus:border-[#9b8052]"/></label>
      <button disabled={busy} className="mt-6 w-full bg-[#171713] px-4 py-4 text-[10px] uppercase tracking-[.2em] text-white disabled:opacity-50">{busy ? "Saving…" : "Add album +"}</button>
      {notice && <p role="status" className="mt-4 text-xs text-black/55">{notice}</p>}
    </form>
    <div className="space-y-3">
      {albums.length === 0 ? <div className="border border-dashed border-black/20 p-10 text-center text-sm text-black/45">No albums in this event yet.</div> : albums.map(album=><article key={album.id} className="flex items-center justify-between border border-black/10 bg-white/70 p-5"><div><h3 className="display-font text-2xl">{album.name}</h3><p className="mt-1 text-xs text-black/45">{album.description || "No description"}</p><PhotoUploader albumId={album.id} onUploaded={() => setPhotoRefresh(value => value + 1)}/><PhotoGrid albumId={album.id} refreshKey={photoRefresh}/></div><button onClick={()=>removeAlbum(album.id)} className="text-xs text-red-700 hover:underline">Delete</button></article>)}
    </div>
  </div>;
}
