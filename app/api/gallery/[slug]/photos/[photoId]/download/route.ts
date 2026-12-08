import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyGalleryToken } from "@/lib/gallery-access";
import { getR2Config } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ slug: string; photoId: string }> }) {
  const { slug, photoId } = await context.params;
  if (!/^[a-z0-9-]{2,100}$/.test(slug) || !/^[0-9a-f-]{36}$/i.test(photoId)) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 });
  }
  try {
    const supabase = createServiceClient();
    const { data: event } = await supabase.from("events").select("id,gallery_password_hash,is_published").eq("slug", slug).eq("is_published", true).maybeSingle();
    if (!event) return NextResponse.json({ error: "Photo not found." }, { status: 404 });
    if (event.gallery_password_hash) {
      const cookieStore = await cookies();
      if (!verifyGalleryToken(cookieStore.get(`gh_gallery_${slug}`)?.value, slug)) {
        return NextResponse.json({ error: "Gallery access expired." }, { status: 401 });
      }
    }
    const { data: albums } = await supabase.from("albums").select("id").eq("event_id", event.id);
    const albumIds = (albums ?? []).map(album => album.id);
    if (!albumIds.length) return NextResponse.json({ error: "Photo not found." }, { status: 404 });
    const { data: photo } = await supabase.from("photos").select("object_key,file_name,mime_type").eq("id", photoId).in("album_id", albumIds).maybeSingle();
    if (!photo) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

    const { client, bucket } = getR2Config();
    const safeName = photo.file_name.replace(/[\\r\\n"]/g, "_").slice(0, 180) || "photo";
    const url = await getSignedUrl(client, new GetObjectCommand({
      Bucket: bucket, Key: photo.object_key, ResponseContentType: photo.mime_type,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
    }), { expiresIn: 300 });
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.json({ error: "Original download is temporarily unavailable." }, { status: 503 });
  }
}
