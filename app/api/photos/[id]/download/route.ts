import { NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getR2Config } from "@/lib/r2";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid photo id." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Supabase RLS ensures the signed-in studio owner can only access their own photos.
  const { data: photo, error } = await supabase
    .from("photos")
    .select("object_key,file_name,mime_type")
    .eq("id", id)
    .single();

  if (error || !photo) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

  try {
    const { client, bucket } = getR2Config();
    const safeName = photo.file_name.replace(/[\\r\\n"]/g, "_").slice(0, 180) || "photo";
    const url = await getSignedUrl(client, new GetObjectCommand({
      Bucket: bucket,
      Key: photo.object_key,
      ResponseContentType: photo.mime_type,
      ResponseContentDisposition: `attachment; filename="${safeName}"`,
    }), { expiresIn: 300 });

    return NextResponse.json({ download_url: url, expires_in: 300 });
  } catch {
    return NextResponse.json({ error: "Private storage is not configured." }, { status: 503 });
  }
}
