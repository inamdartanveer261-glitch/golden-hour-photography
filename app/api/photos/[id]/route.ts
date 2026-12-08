import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid photo id." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: photo } = await supabase.from("photos").select("id,object_key").eq("id", id).single();
  if (!photo) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

  const { error: storageError } = await supabase.storage.from("golden-hour-media").remove([photo.object_key]);
  if (storageError) return NextResponse.json({ error: "Could not delete stored photo." }, { status: 500 });
  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Object deleted but database cleanup failed." }, { status: 500 });
  return NextResponse.json({ success: true });
}
