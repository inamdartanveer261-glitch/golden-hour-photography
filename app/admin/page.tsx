import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AdminHome() {
  const supabase = await createClient();
  const [{ count: eventsCount }, { count: albumsCount }, { count: photosCount }] = await Promise.all([
    supabase.from("events").select("*", { count: "exact", head: true }),
    supabase.from("albums").select("*", { count: "exact", head: true }),
    supabase.from("photos").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Events", value: eventsCount ?? 0 },
    { label: "Albums", value: albumsCount ?? 0 },
    { label: "Photos", value: photosCount ?? 0 },
  ];

  return <div>
    <p className="eyebrow">Studio overview</p>
    <h1 className="display-font mt-3 text-5xl md:text-6xl">Good to see you.</h1>
    <p className="mt-4 max-w-xl text-sm leading-7 text-black/55">Your studio workspace. Create an event, organize its albums and share a private gallery with your clients.</p>
    <div className="mt-12 grid gap-4 sm:grid-cols-3">
      {stats.map(stat=><div key={stat.label} className="border border-black/10 bg-white/60 p-7"><p className="text-[10px] uppercase tracking-[.2em] text-black/45">{stat.label}</p><p className="display-font mt-3 text-5xl">{stat.value}</p></div>)}
    </div>
    <div className="mt-10 border border-black/10 bg-white/60 p-7">
      <p className="eyebrow">Next step</p><h2 className="display-font mt-3 text-3xl">Build your first client gallery.</h2>
      <p className="mt-3 max-w-lg text-sm leading-7 text-black/55">Create an event first. You can then add albums, upload photographs and share a protected gallery link.</p>
      <Link href="/admin/events" className="mt-6 inline-flex bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[.2em] text-white">Manage events ↗</Link>
    </div>
  </div>;
}
