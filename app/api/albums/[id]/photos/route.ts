import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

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

  const items = await Promise.all((photos ?? []).map(async photo => {
    const { data, error: urlError } = await supabase.storage.from("golden-hour-media").createSignedUrl(photo.object_key, 300);
    return {
      id: photo.id, file_name: photo.file_name, file_size: photo.file_size,
      mime_type: photo.mime_type, url: urlError ? "" : data.signedUrl,
    };
  }));
  if (items.some(item => !item.url)) return NextResponse.json({ error: "Could not create private photo preview links." }, { status: 503 });
  return NextResponse.json({ photos: items });
}
