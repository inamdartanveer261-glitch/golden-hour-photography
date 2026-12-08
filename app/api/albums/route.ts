import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  event_id: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(500).nullable().optional(),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid album name." }, { status: 400 });

  const { data, error } = await supabase.from("albums").insert(parsed.data)
    .select("id,event_id,name,description,created_at").single();
  if (error) return NextResponse.json({ error: "Album could not be created. Check database setup and event ownership." }, { status: 400 });
  return NextResponse.json({ album: data }, { status: 201 });
}
