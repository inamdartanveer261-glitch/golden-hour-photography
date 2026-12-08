import { NextResponse } from "next/server";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getR2Config } from "@/lib/r2";

const schema = z.object({
  album_id: z.string().uuid(),
  object_key: z.string().min(10).max(600),
  file_name: z.string().trim().min(1).max(240),
  mime_type: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  file_size: z.number().int().positive().max(100 * 1024 * 1024),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid photo metadata." }, { status: 400 });

  const expectedPrefix = `originals/${user.id}/${parsed.data.album_id}/`;
  if (!parsed.data.object_key.startsWith(expectedPrefix)) {
    return NextResponse.json({ error: "Invalid storage object." }, { status: 400 });
  }

  const { data: album } = await supabase.from("albums").select("id").eq("id", parsed.data.album_id).single();
  if (!album) return NextResponse.json({ error: "Album not found or access denied." }, { status: 404 });

  try {
    const { client, bucket } = getR2Config();
    const stored = await client.send(new HeadObjectCommand({
      Bucket: bucket,
      Key: parsed.data.object_key,
    }));

    // Never trust browser-supplied metadata: verify the object actually exists
    // and that its stored size/type match the upload request before recording it.
    if (
      !stored.ContentLength ||
      stored.ContentLength !== parsed.data.file_size ||
      stored.ContentType !== parsed.data.mime_type
    ) {
      return NextResponse.json({ error: "Uploaded file verification failed. Please upload it again." }, { status: 400 });
    }

    const { data, error } = await supabase.from("photos").insert({
      album_id: parsed.data.album_id,
      object_key: parsed.data.object_key,
      file_name: parsed.data.file_name,
      mime_type: parsed.data.mime_type,
      file_size: stored.ContentLength,
    }).select("id,album_id,file_name,file_size,created_at").single();

    if (error) return NextResponse.json({ error: "Photo record could not be saved." }, { status: 500 });
    return NextResponse.json({ photo: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Uploaded object could not be verified in private storage." }, { status: 400 });
  }
}
