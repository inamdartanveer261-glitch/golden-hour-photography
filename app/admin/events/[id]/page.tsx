import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AlbumManager from "./album-manager";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("id,name,client_name,event_date,slug,is_published").eq("id", id).single();
  if (!event) notFound();
  const { data: albums } = await supabase.from("albums").select("id,name,description,created_at").eq("event_id", id).order("created_at", { ascending: true });

  return <div>
    <Link href="/admin/events" className="text-xs text-black/45 hover:text-black">← All events</Link>
    <p className="eyebrow mt-8">Event workspace</p>
    <h1 className="display-font mt-3 text-5xl">{event.name}</h1>
    <p className="mt-3 text-sm text-black/55">{event.client_name || "Client not specified"} · {event.event_date || "Date not set"}</p>
    <div className="mt-10"><AlbumManager eventId={event.id} initialAlbums={albums ?? []}/></div>
  </div>;
}
