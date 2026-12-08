import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const eventSchema = z.object({
  name: z.string().trim().min(2).max(120),
  client_name: z.string().trim().max(120).nullable().optional(),
  event_date: z.string().date().nullable().optional(),
});

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("events").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load events." }, { status: 500 });
  return NextResponse.json({ events: data });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = eventSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid event name and date." }, { status: 400 });

  const slug = `${slugify(parsed.data.name)}-${crypto.randomUUID().slice(0, 8)}`;
  const { data, error } = await supabase.from("events").insert({
    ...parsed.data, slug, owner_id: user.id, is_published: false,
  }).select("id,name,client_name,event_date,slug,is_published,created_at").single();

  if (error) return NextResponse.json({ error: "Event could not be saved. Check the database schema." }, { status: 500 });
  return NextResponse.json({ event: data }, { status: 201 });
}

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "event";
}
