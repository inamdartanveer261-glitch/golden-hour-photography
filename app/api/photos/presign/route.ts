import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getR2Config } from "@/lib/r2";

const schema = z.object({
  album_id: z.string().uuid(),
  file_name: z.string().trim().min(1).max(240),
  mime_type: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  file_size: z.number().int().positive().max(100 * 1024 * 1024),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unsupported image or file larger than 100 MB." }, { status: 400 });

  const { data: album } = await supabase.from("albums").select("id").eq("id", parsed.data.album_id).single();
  if (!album) return NextResponse.json({ error: "Album not found or access denied." }, { status: 404 });

  try {
    const { client, bucket } = getR2Config();
    const safeName = parsed.data.file_name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
    const objectKey = `originals/${user.id}/${parsed.data.album_id}/${crypto.randomUUID()}-${safeName}`;
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: parsed.data.mime_type,
      ContentLength: parsed.data.file_size,
      Metadata: { owner: user.id, album: parsed.data.album_id },
    });
    const uploadUrl = await getSignedUrl(client, command, { expiresIn: 600 });
    return NextResponse.json({ upload_url: uploadUrl, object_key: objectKey, expires_in: 600 });
  } catch {
    return NextResponse.json({ error: "Private storage is not configured." }, { status: 503 });
  }
}
