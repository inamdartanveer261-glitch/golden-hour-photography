import { createClient } from "@/lib/supabase/server";
import EventManager from "./event-manager";

export default async function EventsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").select("id,name,client_name,event_date,slug,is_published,created_at").order("created_at", { ascending: false });
  return <div>
    <p className="eyebrow">Client experience</p>
    <h1 className="display-font mt-3 text-5xl">Events & galleries</h1>
    <p className="mt-4 text-sm text-black/55">Create and manage the private galleries you share with clients.</p>
    {error ? <p className="mt-8 border border-red-300 bg-red-50 p-5 text-sm text-red-800">Could not load events. Confirm the database schema has been installed.</p> : <EventManager initialEvents={data ?? []}/>}
  </div>;
}
