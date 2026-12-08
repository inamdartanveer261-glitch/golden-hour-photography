"use client";

import { FormEvent, useState } from "react";

type EventItem = { id: string; name: string; client_name: string | null; event_date: string | null; slug: string; is_published: boolean; created_at: string };

export default function EventManager({ initialEvents }: { initialEvents: EventItem[] }) {
  const [events, setEvents] = useState(initialEvents);
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function createEvent(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const response = await fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, client_name: client || null, event_date: date || null }) });
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) { setMessage(payload.error || "Could not create event."); return; }
    setEvents(current => [payload.event, ...current]);
    setName(""); setClient(""); setDate("");
    setMessage("Event created.");
  }

  async function deleteEvent(id: string) {
    if (!window.confirm("Delete this event and its albums? This cannot be undone.")) return;
    const response = await fetch(`/api/events/${id}`, { method: "DELETE" });
    if (!response.ok) { setMessage("Could not delete event."); return; }
    setEvents(current => current.filter(item => item.id !== id));
  }

  return <div className="mt-10 grid gap-8 lg:grid-cols-[340px_1fr]">
    <form onSubmit={createEvent} className="h-fit border border-black/10 bg-white/70 p-6">
      <h2 className="display-font text-2xl">New event</h2>
      <label className="mt-6 block text-xs">Event name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Aarav & Meera — Wedding" className="mt-2 w-full border border-black/15 bg-transparent px-3 py-3 text-sm outline-none focus:border-[#9b8052]"/></label>
      <label className="mt-4 block text-xs">Client name<input value={client} onChange={e=>setClient(e.target.value)} placeholder="Client or couple name" className="mt-2 w-full border border-black/15 bg-transparent px-3 py-3 text-sm outline-none focus:border-[#9b8052]"/></label>
      <label className="mt-4 block text-xs">Event date<input type="date" value={date} onChange={e=>setDate(e.target.value)} className="mt-2 w-full border border-black/15 bg-transparent px-3 py-3 text-sm outline-none focus:border-[#9b8052]"/></label>
      <button disabled={busy} className="mt-6 w-full bg-[#171713] px-4 py-4 text-[10px] uppercase tracking-[.2em] text-white disabled:opacity-50">{busy ? "Creating…" : "Create event +"}</button>
      {message && <p role="status" className="mt-4 text-xs text-black/60">{message}</p>}
    </form>
    <div className="space-y-3">
      {events.length === 0 ? <div className="border border-dashed border-black/20 p-10 text-center text-sm text-black/45">No events yet. Create your first one.</div> : events.map(event=><article key={event.id} className="flex flex-col justify-between gap-4 border border-black/10 bg-white/70 p-5 sm:flex-row sm:items-center">
        <div><h3 className="display-font text-2xl">{event.name}</h3><p className="mt-1 text-xs text-black/45">{event.client_name || "No client name"} · {event.event_date || "Date not set"}</p><p className="mt-2 text-[10px] text-black/35">/{event.slug} · {event.is_published ? "Published" : "Private / draft"}</p></div>
        <div className="flex items-center gap-4"><a href={`/admin/events/${event.id}`} className="text-xs text-[#8a6d3b] hover:underline">Open event ↗</a><button onClick={()=>deleteEvent(event.id)} className="text-xs text-red-700 hover:underline">Delete</button></div>
      </article>)}
    </div>
  </div>;
}
