import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const tableSchema = z.enum(["portfolio_items", "studio_services", "studio_testimonials", "studio_settings"]);

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid content id." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const table = tableSchema.safeParse(body?.type);
  if (!table.success || !body?.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    return NextResponse.json({ error: "Invalid content update." }, { status: 400 });
  }
  const allowed = table.data === "portfolio_items"
    ? ["title","category","location","image_url","alt_text","sort_order","is_published"]
    : table.data === "studio_services"
      ? ["title","description","price_label","sort_order","is_published"]
      : table.data === "studio_testimonials"
        ? ["client_name","quote","event_type","sort_order","is_published"]
        : ["value"];
  const update: Record<string, unknown> = {};
  for (const key of allowed) if (key in body.data) update[key] = body.data[key];
  if (!Object.keys(update).length) return NextResponse.json({ error: "No editable fields provided." }, { status: 400 });
  const { data, error } = await supabase.from(table.data).update(update).eq("id", id).eq("owner_id", user.id).select("*").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update content." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Content not found." }, { status: 404 });
  return NextResponse.json({ item: data });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid content id." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("portfolio_items").delete().eq("id", id).eq("owner_id", user.id);
  if (!error) return NextResponse.json({ success: true });
  const { error: serviceError } = await supabase.from("studio_services").delete().eq("id", id).eq("owner_id", user.id);
  if (!serviceError) return NextResponse.json({ success: true });
  const { error: testimonialError } = await supabase.from("studio_testimonials").delete().eq("id", id).eq("owner_id", user.id);
  if (!testimonialError) return NextResponse.json({ success: true });
  return NextResponse.json({ error: "Could not delete content." }, { status: 500 });
}
