import { NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getR2Config } from "@/lib/r2";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid album id." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: photos, error } = await supabase.from("photos")
    .select("id,file_name,file_size,mime_type,object_key,created_at")
    .eq("album_id", id).order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: "Could not load photos." }, { status: 500 });

  try {
    const { client, bucket } = getR2Config();
    const items = await Promise.all((photos ?? []).map(async photo => ({
      id: photo.id,
      file_name: photo.file_name,
      file_size: photo.file_size,
      mime_type: photo.mime_type,
      url: await getSignedUrl(client, new GetObjectCommand({
        Bucket: bucket, Key: photo.object_key, ResponseContentDisposition: "inline",
      }), { expiresIn: 300 }),
    })));
    return NextResponse.json({ photos: items });
  } catch {
    return NextResponse.json({ error: "Private storage is not configured." }, { status: 503 });
  }
}
