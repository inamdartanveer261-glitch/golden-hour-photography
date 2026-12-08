import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createServiceClient } from "@/lib/supabase/service";
import { verifyGalleryToken } from "@/lib/gallery-access";
import { getR2Config } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9-]{2,100}$/.test(slug)) return NextResponse.json({ error: "Gallery not found." }, { status: 404 });

  try {
    const supabase = createServiceClient();
    const { data: event } = await supabase.from("events")
      .select("id,name,client_name,event_date,description,slug,gallery_password_hash,is_published")
      .eq("slug", slug).eq("is_published", true).maybeSingle();
    if (!event) return NextResponse.json({ error: "Gallery not found." }, { status: 404 });

    if (event.gallery_password_hash) {
      const cookieStore = await cookies();
      const token = cookieStore.get(`gh_gallery_${slug}`)?.value;
      if (!verifyGalleryToken(token, slug)) return NextResponse.json({ locked: true }, { status: 401 });
    }

    const { data: albums, error: albumsError } = await supabase.from("albums")
      .select("id,name,description,sort_order").eq("event_id", event.id).order("sort_order");
    if (albumsError) throw albumsError;
    const albumIds = (albums ?? []).map(album => album.id);
    const { data: photos, error: photosError } = albumIds.length
      ? await supabase.from("photos").select("id,album_id,file_name,mime_type,object_key,sort_order")
          .in("album_id", albumIds).order("sort_order")
      : { data: [], error: null };
    if (photosError) throw photosError;

    const { client, bucket } = getR2Config();
    const galleryAlbums = await Promise.all((albums ?? []).map(async album => ({
      ...album,
      photos: await Promise.all((photos ?? []).filter(photo => photo.album_id === album.id).map(async photo => ({
        id: photo.id,
        file_name: photo.file_name,
        mime_type: photo.mime_type,
        url: await getSignedUrl(client, new GetObjectCommand({
          Bucket: bucket, Key: photo.object_key, ResponseContentDisposition: "inline",
        }), { expiresIn: 300 }),
      }))),
    })));

    return NextResponse.json({
      event: { name: event.name, client_name: event.client_name, event_date: event.event_date, description: event.description },
      albums: galleryAlbums,
    });
  } catch {
    return NextResponse.json({ error: "Gallery could not be loaded. The studio storage configuration may be incomplete." }, { status: 503 });
  }
}
