"use client";

import { ChangeEvent, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const accepted = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const maxBytes = 50 * 1024 * 1024;

export default function PhotoUploader({ albumId, onUploaded }: { albumId: string; onUploaded?: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);

  async function uploadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setBusy(true); setProgress(0); setStatus("");
    let completed = 0;
    let successful = 0;
    const failures: string[] = [];
    const supabase = createClient();

    for (const file of files) {
      if (!accepted.includes(file.type) || file.size > maxBytes) {
        failures.push(`${file.name}: unsupported format or over 50 MB`);
        completed++; setProgress(Math.round(completed / files.length * 100)); continue;
      }
      try {
        const signed = await fetch("/api/photos/presign", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ album_id: albumId, file_name: file.name, mime_type: file.type, file_size: file.size }),
        });
        const signedData = await signed.json();
        if (!signed.ok) throw new Error(signedData.error || "Could not prepare upload");

        const { error: uploadError } = await supabase.storage.from("golden-hour-media")
          .uploadToSignedUrl(signedData.object_key, signedData.token, file, { contentType: file.type, upsert: false });
        if (uploadError) throw new Error(uploadError.message || "Storage upload failed");

        const saved = await fetch("/api/photos", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ album_id: albumId, object_key: signedData.object_key, file_name: file.name, mime_type: file.type, file_size: file.size }),
        });
        const savedData = await saved.json();
        if (!saved.ok) throw new Error(savedData.error || "Could not save photo record");
        successful++;
      } catch (error) {
        failures.push(`${file.name}: ${error instanceof Error ? error.message : "Upload failed"}`);
      }
      completed++; setProgress(Math.round(completed / files.length * 100));
    }

    setBusy(false);
    if (successful > 0) onUploaded?.();
    setStatus(failures.length ? `${files.length - failures.length} uploaded. ${failures.join(" | ")}` : `${files.length} photo(s) uploaded successfully.`);
    if (input.current) input.current.value = "";
  }

  return <div className="mt-5 border-t border-black/10 pt-4">
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={uploadFiles} className="hidden"/>
    <button type="button" disabled={busy} onClick={()=>input.current?.click()} className="inline-flex items-center gap-2 border border-[#9b8052]/50 px-4 py-3 text-[10px] uppercase tracking-[.15em] text-[#735b31] disabled:opacity-50"><UploadCloud size={15}/>{busy ? `Uploading ${progress}%` : "Upload photos"}</button>
    {busy && <div className="mt-3 h-1 w-full bg-black/10"><div className="h-1 bg-[#9b8052] transition-all" style={{width:`${progress}%`}}/></div>}
    {status && <p role="status" className="mt-3 break-words text-[11px] leading-5 text-black/55">{status}</p>}
  </div>;
}
