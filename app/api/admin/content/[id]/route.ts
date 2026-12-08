import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const tableSchema = z.enum(["portfolio_items", "studio_services", "studio_testimonials", "contact_inquiries"]);

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid content id." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const table = tableSchema.safeParse(body?.type);
  if (!table.success) return NextResponse.json({ error: "Invalid content update." }, { status: 400 });
  const update = table.data === "contact_inquiries"
    ? (["new", "contacted", "closed"].includes(body?.status) ? { status: body.status } : null)
    : (typeof body?.is_published === "boolean" ? { is_published: body.is_published } : null);
  if (!update) return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  let query = supabase.from(table.data).update(update).eq("id", id);
  if (table.data !== "contact_inquiries") query = query.eq("owner_id", user.id);
  const fields = table.data === "contact_inquiries" ? "id,status" : "id,is_published";
  const { data, error } = await query.select(fields).maybeSingle();
  if (error) return NextResponse.json({ error: "Could not update content." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Content not found." }, { status: 404 });
  return NextResponse.json({ item: data });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid content id." }, { status: 400 });
  const table = tableSchema.safeParse(new URL(request.url).searchParams.get("type"));
  if (!table.success) return NextResponse.json({ error: "Invalid content type." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from(table.data).delete().eq("id", id).eq("owner_id", user.id).select("id").maybeSingle();
  if (error) return NextResponse.json({ error: "Could not delete content." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Content not found." }, { status: 404 });
  return NextResponse.json({ success: true });
}
