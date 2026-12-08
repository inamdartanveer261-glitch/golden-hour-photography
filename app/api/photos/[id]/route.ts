import { NextResponse } from "next/server";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getR2Config } from "@/lib/r2";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Invalid photo id." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: photo } = await supabase.from("photos").select("id,object_key").eq("id", id).single();
  if (!photo) return NextResponse.json({ error: "Photo not found." }, { status: 404 });

  try {
    const { client, bucket } = getR2Config();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: photo.object_key }));
    const { error } = await supabase.from("photos").delete().eq("id", id);
    if (error) return NextResponse.json({ error: "Object deleted but database cleanup failed. Retry cleanup." }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not delete the stored photo." }, { status: 500 });
  }
}
