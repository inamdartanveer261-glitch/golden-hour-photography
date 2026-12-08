import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid photo id." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: photo, error } = await supabase.from("photos").select("object_key,file_name").eq("id", id).single();
  if (error || !photo) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

  const { data, error: urlError } = await supabase.storage.from("golden-hour-media")
    .createSignedUrl(photo.object_key, 300, { download: photo.file_name.replace(/[\\r\\n"]/g, "_").slice(0, 180) || "photo" });
  if (urlError || !data?.signedUrl) return NextResponse.json({ error: "Could not prepare private download." }, { status: 503 });
  return NextResponse.json({ download_url: data.signedUrl, expires_in: 300 });
}
