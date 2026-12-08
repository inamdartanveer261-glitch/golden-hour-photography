import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyGalleryToken } from "@/lib/gallery-access";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await context.params;
  if (!/^[a-z0-9-]{2,100}$/.test(slug) || !z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 });
  }

  try {
    const supabase = createServiceClient();
    const { data: event } = await supabase.from("events")
      .select("id,slug,gallery_password_hash,is_published")
      .eq("slug", slug).eq("is_published", true).maybeSingle();
    if (!event) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

    if (event.gallery_password_hash) {
      const cookieStore = await cookies();
      const token = cookieStore.get(`gh_gallery_${slug}`)?.value;
      if (!verifyGalleryToken(token, slug)) return NextResponse.json({ error: "Gallery access expired." }, { status: 401 });
    }

    const { data: albums, error: albumsError } = await supabase.from("albums").select("id").eq("event_id", event.id);
    if (albumsError) throw albumsError;
    const albumIds = (albums ?? []).map(album => album.id);
    if (!albumIds.length) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

    const { data: photo } = await supabase.from("photos").select("object_key,file_name")
      .eq("id", id).in("album_id", albumIds).maybeSingle();
    if (!photo) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

    const safeName = photo.file_name.replace(/[\\r\\n"]/g, "_").slice(0, 180) || "photo";
    const { data, error } = await supabase.storage.from("golden-hour-media")
      .createSignedUrl(photo.object_key, 300, { download: safeName });
    if (error || !data?.signedUrl) throw error ?? new Error("Could not sign download.");
    return NextResponse.redirect(data.signedUrl);
  } catch {
    return NextResponse.json({ error: "Private gallery download is temporarily unavailable." }, { status: 503 });
  }
}
