import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const tables = ["portfolio_items", "studio_services", "studio_testimonials", "studio_settings", "contact_inquiries"] as const;
const typeSchema = z.enum(tables);

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const type = typeSchema.safeParse(new URL(request.url).searchParams.get("type"));
  if (!type.success) return NextResponse.json({ error: "Invalid content type." }, { status: 400 });

  const query = type.data === "contact_inquiries"
    ? supabase.from(type.data).select("*").order("created_at", { ascending: false })
    : supabase.from(type.data).select("*").eq("owner_id", user.id).order("created_at", { ascending: false });
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Could not load studio content." }, { status: 500 });
  return NextResponse.json({ items: data ?? [] });
}

const portfolioSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.enum(["Wedding","Pre-Wedding","Portrait","Fashion","Event","Commercial","Product","Lifestyle","Other"]),
  location: z.string().trim().max(160).nullable().optional(),
  image_url: z.string().url().max(1200),
  alt_text: z.string().trim().max(240).nullable().optional(),
  sort_order: z.number().int().min(0).max(10000).optional(),
  is_published: z.boolean().optional(),
});
const serviceSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1200),
  price_label: z.string().trim().max(120).nullable().optional(),
  sort_order: z.number().int().min(0).max(10000).optional(),
  is_published: z.boolean().optional(),
});
const testimonialSchema = z.object({
  client_name: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(10).max(1200),
  event_type: z.string().trim().max(120).nullable().optional(),
  sort_order: z.number().int().min(0).max(10000).optional(),
  is_published: z.boolean().optional(),
});
const settingSchema = z.object({
  setting_key: z.enum(["studio_profile","contact","social","homepage"]),
  value: z.record(z.string(), z.unknown()),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const type = typeSchema.safeParse(body?.type);
  if (!type.success) return NextResponse.json({ error: "Invalid content type." }, { status: 400 });

  const table: typeof tables[number] = type.data;
  let values: Record<string, unknown>;
  if (table === "portfolio_items") {
    const parsed = portfolioSchema.safeParse(body?.data);
    if (!parsed.success) return NextResponse.json({ error: "Check the portfolio fields and image URL." }, { status: 400 });
    values = parsed.data;
  } else if (table === "studio_services") {
    const parsed = serviceSchema.safeParse(body?.data);
    if (!parsed.success) return NextResponse.json({ error: "Check the service fields." }, { status: 400 });
    values = parsed.data;
  } else if (table === "studio_testimonials") {
    const parsed = testimonialSchema.safeParse(body?.data);
    if (!parsed.success) return NextResponse.json({ error: "Check the testimonial fields." }, { status: 400 });
    values = parsed.data;
  } else if (table === "studio_settings") {
    const parsed = settingSchema.safeParse(body?.data);
    if (!parsed.success) return NextResponse.json({ error: "Check the settings fields." }, { status: 400 });
    values = { ...parsed.data, owner_id: user.id, updated_at: new Date().toISOString() };
    const { data, error } = await supabase.from(table).upsert(values, { onConflict: "owner_id,setting_key" }).select("*").single();
    if (error) return NextResponse.json({ error: "Could not save studio settings." }, { status: 500 });
    return NextResponse.json({ item: data }, { status: 201 });
  } else {
    return NextResponse.json({ error: "This content type cannot be created here." }, { status: 400 });
  }

  const { data, error } = await supabase.from(table).insert({ ...values, owner_id: user.id }).select("*").single();
  if (error) return NextResponse.json({ error: "Could not save studio content." }, { status: 500 });
  return NextResponse.json({ item: data }, { status: 201 });
}
