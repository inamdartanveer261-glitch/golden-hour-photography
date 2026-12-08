import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid album id." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: album, error: albumError } = await supabase.from("albums")
    .select("id").eq("id", id).maybeSingle();
  if (albumError || !album) return NextResponse.json({ error: "Album not found or access denied." }, { status: 404 });

  const { data: photos, error: photosError } = await supabase.from("photos")
    .select("object_key").eq("album_id", id);
  if (photosError) return NextResponse.json({ error: "Could not inspect album files." }, { status: 500 });

  const objectKeys = (photos ?? []).map(photo => photo.object_key);
  if (objectKeys.length) {
    const { error: storageError } = await supabase.storage.from("golden-hour-media").remove(objectKeys);
    if (storageError) return NextResponse.json({ error: "Album files could not be deleted. Album was left unchanged." }, { status: 503 });
  }

  const { error: deleteError } = await supabase.from("albums").delete().eq("id", id);
  if (deleteError) return NextResponse.json({ error: "Album could not be deleted." }, { status: 500 });
  return NextResponse.json({ success: true, deleted_files: objectKeys.length });
}
