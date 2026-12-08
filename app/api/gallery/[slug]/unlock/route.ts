import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { createGalleryToken, verifyGalleryPassword } from "@/lib/gallery-access";

const schema = z.object({ password: z.string().min(1).max(200) });

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9-]{2,100}$/.test(slug)) return NextResponse.json({ error: "Gallery not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter the gallery password." }, { status: 400 });

  try {
    const supabase = createServiceClient();
    const { data: event } = await supabase.from("events")
      .select("slug,gallery_password_hash,is_published")
      .eq("slug", slug).eq("is_published", true).maybeSingle();
    if (!event || !event.gallery_password_hash) return NextResponse.json({ error: "Gallery not found or does not require a password." }, { status: 404 });
    const valid = await verifyGalleryPassword(parsed.data.password, event.gallery_password_hash);
    if (!valid) return NextResponse.json({ error: "That password is not correct." }, { status: 401 });

    const response = NextResponse.json({ success: true });
    response.cookies.set(`gh_gallery_${slug}`, createGalleryToken(slug), {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "lax", path: `/api/gallery/${slug}`, maxAge: 8 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Gallery access is temporarily unavailable." }, { status: 503 });
  }
}
