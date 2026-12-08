"use client";

import { FormEvent, useEffect, useState } from "react";

type Settings = { studio_name:string; tagline:string; about:string; email:string; phone:string; whatsapp:string; instagram:string; location:string };
const defaults:Settings={studio_name:"Golden Hour",tagline:"Every Frame Tells a Story.",about:"",email:"",phone:"",whatsapp:"",instagram:"",location:""};

export default function StudioSettingsForm() {
  const [form,setForm]=useState<Settings>(defaults);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    fetch("/api/admin/content?type=studio_settings").then(r=>r.json()).then(data=>{
      const saved=(data.items||[]).find((item:{setting_key:string})=>item.setting_key==="studio_profile");
      if(saved?.value) setForm(current=>({...current,...saved.value}));
    }).catch(()=>setNotice("Could not load saved settings."));
  },[]);
  function update(key:keyof Settings,value:string){setForm(current=>({...current,[key]:value}));}
  async function save(e:FormEvent){
    e.preventDefault();setBusy(true);setNotice("");
    try{
      const response=await fetch("/api/admin/content",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"studio_settings",data:{setting_key:"studio_profile",value:form}})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not save settings.");
      setNotice("Studio details saved.");
    }catch(e){setNotice(e instanceof Error?e.message:"Could not save settings.");}
    finally{setBusy(false);}
  }
  return <form onSubmit={save} className="mt-10 grid max-w-3xl gap-5 border border-black/10 bg-white/70 p-6 md:grid-cols-2 md:p-8">
    <label className="text-xs">Studio name<input required value={form.studio_name} onChange={e=>update("studio_name",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs">Tagline<input value={form.tagline} onChange={e=>update("tagline",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs">Public email<input type="email" value={form.email} onChange={e=>update("email",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs">Phone<input value={form.phone} onChange={e=>update("phone",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs">WhatsApp number (international format)<input value={form.whatsapp} onChange={e=>update("whatsapp",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs">Instagram profile URL<input type="url" value={form.instagram} onChange={e=>update("instagram",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs md:col-span-2">Studio location<input value={form.location} onChange={e=>update("location",e.target.value)} className="cms-input mt-2"/></label>
    <label className="text-xs md:col-span-2">About the studio<textarea rows={5} value={form.about} onChange={e=>update("about",e.target.value)} className="cms-input mt-2"/></label>
    <p className="text-[10px] leading-5 text-black/45 md:col-span-2">Use only real contact details and client-approved copy. Blank contact fields stay unpublished.</p>
    {notice&&<p role="status" className="text-xs text-black/55 md:col-span-2">{notice}</p>}
    <button disabled={busy} className="bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[.2em] text-white disabled:opacity-50 md:col-span-2">{busy?"Saving…":"Save studio details"}</button>
  </form>;
}
