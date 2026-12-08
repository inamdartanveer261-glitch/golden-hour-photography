import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 60;

export async function GET() {
  try {
    const supabase = await createClient();
    const [portfolio, services, testimonials, settings] = await Promise.all([
      supabase.from("portfolio_items").select("id,title,category,location,image_url,alt_text").eq("is_published", true).order("sort_order"),
      supabase.from("studio_services").select("id,title,description,price_label").eq("is_published", true).order("sort_order"),
      supabase.from("studio_testimonials").select("id,client_name,quote,event_type").eq("is_published", true).order("sort_order"),
      supabase.from("studio_settings").select("setting_key,value"),
    ]);
    if (portfolio.error || services.error || testimonials.error || settings.error) throw new Error("Content query failed");
    return NextResponse.json({
      portfolio: portfolio.data ?? [],
      services: services.data ?? [],
      testimonials: testimonials.data ?? [],
      settings: Object.fromEntries((settings.data ?? []).map(row => [row.setting_key, row.value])),
    }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch {
    return NextResponse.json({ error: "Public studio content is unavailable." }, { status: 503 });
  }
}
