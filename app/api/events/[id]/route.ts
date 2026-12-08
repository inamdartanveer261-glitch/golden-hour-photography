import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { hashGalleryPassword } from "@/lib/gallery-access";

const idSchema = z.string().uuid();
const updateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  client_name: z.string().trim().max(120).nullable().optional(),
  event_date: z.string().date().nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  is_published: z.boolean().optional(),
  gallery_password: z.string().min(8).max(200).optional(),
  remove_gallery_password: z.boolean().optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: "Invalid event id." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
    return NextResponse.json({ error: "Enter valid gallery settings." }, { status: 400 });
  }

  const update: Record<string, unknown> = {};
  const { gallery_password, remove_gallery_password, ...fields } = parsed.data;
  Object.assign(update, fields);
  if (gallery_password) {
    try { update.gallery_password_hash = await hashGalleryPassword(gallery_password); }
    catch { return NextResponse.json({ error: "Gallery password security is not configured on the server." }, { status: 503 }); }
  } else if (remove_gallery_password) {
    update.gallery_password_hash = null;
  }

  const { data, error } = await supabase.from("events").update(update)
    .eq("id", id).eq("owner_id", user.id)
    .select("id,name,client_name,event_date,description,slug,is_published").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update event settings." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Event not found." }, { status: 404 });
  return NextResponse.json({ event: data });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!idSchema.safeParse(id).success) return NextResponse.json({ error: "Invalid event id." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase.from("events").delete().eq("id", id).eq("owner_id", user.id);
  if (error) return NextResponse.json({ error: "Could not delete event." }, { status: 500 });
  return NextResponse.json({ success: true });
}
