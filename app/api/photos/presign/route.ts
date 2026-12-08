import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  album_id: z.string().uuid(),
  file_name: z.string().trim().min(1).max(240),
  mime_type: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  file_size: z.number().int().positive().max(50 * 1024 * 1024),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unsupported image or file larger than 50 MB." }, { status: 400 });

  const { data: album } = await supabase.from("albums").select("id").eq("id", parsed.data.album_id).single();
  if (!album) return NextResponse.json({ error: "Album not found or access denied." }, { status: 404 });

  const safeName = parsed.data.file_name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120);
  const objectKey = `originals/${user.id}/${parsed.data.album_id}/${crypto.randomUUID()}-${safeName}`;
  const { data, error } = await supabase.storage.from("golden-hour-media").createSignedUploadUrl(objectKey);
  if (error || !data?.token) return NextResponse.json({ error: "Could not prepare private upload. Check Storage policies." }, { status: 503 });

  return NextResponse.json({ object_key: data.path, token: data.token, expires_in: 7200 });
}
