"use client";

import { FormEvent, useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";

export default function ContactForm() {
  const [busy,setBusy]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const form=e.currentTarget;
    const values=new FormData(form);
    const payload={
      name:String(values.get("name")||""), email:String(values.get("email")||""),
      phone:String(values.get("phone")||""), event_type:String(values.get("event_type")||""),
      event_date:String(values.get("event_date")||"") || null, message:String(values.get("message")||""),
      website:String(values.get("website")||""),
    };
    try {
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||"Your enquiry could not be sent.");
      setSent(true); form.reset();
    } catch(e) { setError(e instanceof Error?e.message:"Your enquiry could not be sent."); }
    finally { setBusy(false); }
  }
  if(sent) return <div className="mt-10 border border-black/15 bg-white/50 p-8"><CheckCircle2 className="text-[#9b8052]" size={25}/><h3 className="display-font mt-4 text-3xl">Your note is with us.</h3><p className="mt-3 text-sm text-black/60">Thank you for reaching out. The studio will be in touch.</p><button onClick={()=>setSent(false)} className="mt-5 text-[10px] uppercase tracking-[.18em] underline">Send another enquiry</button></div>;
  return <form onSubmit={submit} className="mt-10 grid gap-4 border-t border-black/15 pt-8 md:grid-cols-2">
    <input name="name" required minLength={2} maxLength={120} placeholder="Your name *" className="cms-input"/>
    <input name="email" required type="email" maxLength={254} placeholder="Email address *" className="cms-input"/>
    <input name="phone" maxLength={40} placeholder="Phone / WhatsApp" className="cms-input"/>
    <select name="event_type" defaultValue="" className="cms-input"><option value="" disabled>What are you planning?</option>{["Wedding","Pre-Wedding","Portrait","Fashion","Event","Commercial","Product","Other"].map(v=><option key={v}>{v}</option>)}</select>
    <label className="text-[10px] uppercase tracking-[.12em] text-black/50">Event date (optional)<input name="event_date" type="date" className="cms-input mt-2"/></label>
    <div className="hidden" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <textarea name="message" required minLength={10} maxLength={3000} rows={4} placeholder="Tell us a little about your plans *" className="cms-input md:col-span-2"/>
    {error&&<p role="alert" className="text-xs text-red-700 md:col-span-2">{error}</p>}
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center md:col-span-2"><button disabled={busy} className="dark-button inline-flex w-fit items-center gap-5 px-8 py-5 text-[9px] uppercase tracking-[.2em] disabled:opacity-50">{busy?"Sending…":"Send enquiry"} <ArrowUpRight size={16}/></button><p className="text-[10px] text-black/45">Your details are used only to respond to this enquiry.</p></div>
  </form>;
}
