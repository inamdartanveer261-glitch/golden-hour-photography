"use client";

import { FormEvent, useEffect, useState } from "react";

type Item = { id: string; title?: string; client_name?: string; name?: string; status?: string; is_published?: boolean; quote?: string; description?: string; message?: string; image_url?: string; email?: string; phone?: string; setting_key?: string; value?: Record<string, unknown> };
const tabs = ["portfolio_items","studio_services","studio_testimonials","contact_inquiries"] as const;
type Tab = typeof tabs[number];
const labels: Record<Tab,string> = { portfolio_items:"Portfolio", studio_services:"Services", studio_testimonials:"Testimonials", contact_inquiries:"Enquiries" };

export default function ContentManager() {
  const [tab,setTab] = useState<Tab>("portfolio_items");
  const [items,setItems] = useState<Item[]>([]);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [form,setForm] = useState<Record<string,string>>({});

  async function load(type:Tab) {
    setBusy(true); setNotice("");
    try {
      const response=await fetch(`/api/admin/content?type=${type}`);
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || "Could not load content.");
      setItems(data.items ?? []);
    } catch(e) { setItems([]); setNotice(e instanceof Error ? e.message : "Could not load content."); }
    finally { setBusy(false); }
  }
  useEffect(()=>{ void load(tab); },[tab]);

  function change(key:string,value:string) { setForm(current=>({...current,[key]:value})); }

  async function add(e:FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    let data:Record<string,unknown>;
    if(tab==="portfolio_items") data={title:form.title,category:form.category || "Wedding",location:form.location || null,image_url:form.image_url,alt_text:form.alt_text || form.title,is_published:form.is_published==="true"};
    else if(tab==="studio_services") data={title:form.title,description:form.description || "",price_label:form.price_label || null,is_published:form.is_published==="true"};
    else if(tab==="studio_testimonials") data={client_name:form.client_name,quote:form.quote,event_type:form.event_type || null,is_published:form.is_published==="true"};
    else { setBusy(false); return; }
    try {
      const response=await fetch("/api/admin/content",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:tab,data})});
      const result=await response.json(); if(!response.ok) throw new Error(result.error || "Could not save.");
      setForm({}); setNotice("Saved. Publish status is applied immediately."); await load(tab);
    } catch(e) { setNotice(e instanceof Error ? e.message : "Could not save."); }
    finally { setBusy(false); }
  }

  async function togglePublish(item:Item) {
    const response=await fetch("/api/admin/content/"+item.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:tab,is_published:!item.is_published})});
    const data=await response.json();
    if(!response.ok){setNotice(data.error||"Could not update publish status.");return;}
    setItems(current=>current.map(row=>row.id===item.id?{...row,is_published:data.item.is_published}:row));
  }

  async function updateInquiry(item:Item,status:"contacted"|"closed") {
    const response=await fetch("/api/admin/content/"+item.id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"contact_inquiries",status})});
    const data=await response.json();
    if(!response.ok){setNotice(data.error||"Could not update enquiry.");return;}
    setItems(current=>current.map(row=>row.id===item.id?{...row,status}:row));
  }

  async function remove(id:string) {
    if(!confirm("Delete this item?")) return;
    const response=await fetch(`/api/admin/content/${id}?type=${tab}`,{method:"DELETE"});
    if(!response.ok) { setNotice("Could not delete item."); return; }
    setItems(current=>current.filter(item=>item.id!==id));
  }

  return <div className="mt-10">
    <div className="flex flex-wrap gap-2 border-b border-black/10 pb-4">{tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={`px-4 py-3 text-[9px] uppercase tracking-[.16em] ${tab===t?"bg-[#171713] text-white":"border border-black/15 text-black/60"}`}>{labels[t]}</button>)}</div>
    {tab!=="contact_inquiries" ? <form onSubmit={add} className="mt-7 grid gap-4 border border-black/10 bg-white/70 p-6 md:grid-cols-2">
      <h2 className="display-font text-2xl md:col-span-2">Add {labels[tab].toLowerCase().slice(0,-1)}</h2>
      {tab==="portfolio_items" && <>
        <input required placeholder="Project title" value={form.title||""} onChange={e=>change("title",e.target.value)} className="cms-input"/>
        <select value={form.category||"Wedding"} onChange={e=>change("category",e.target.value)} className="cms-input">{["Wedding","Pre-Wedding","Portrait","Fashion","Event","Commercial","Product","Lifestyle","Other"].map(v=><option key={v}>{v}</option>)}</select>
        <input placeholder="Location (optional)" value={form.location||""} onChange={e=>change("location",e.target.value)} className="cms-input"/>
        <input required type="url" placeholder="Image URL (https://…)" value={form.image_url||""} onChange={e=>change("image_url",e.target.value)} className="cms-input md:col-span-2"/>
        <input placeholder="Image description" value={form.alt_text||""} onChange={e=>change("alt_text",e.target.value)} className="cms-input"/>
      </>}
      {tab==="studio_services" && <>
        <input required placeholder="Service name" value={form.title||""} onChange={e=>change("title",e.target.value)} className="cms-input"/>
        <input placeholder="Starting price / label (optional)" value={form.price_label||""} onChange={e=>change("price_label",e.target.value)} className="cms-input"/>
        <textarea required placeholder="Describe this service" value={form.description||""} onChange={e=>change("description",e.target.value)} className="cms-input min-h-24 md:col-span-2"/>
      </>}
      {tab==="studio_testimonials" && <>
        <input required placeholder="Client name" value={form.client_name||""} onChange={e=>change("client_name",e.target.value)} className="cms-input"/>
        <input placeholder="Event type (optional)" value={form.event_type||""} onChange={e=>change("event_type",e.target.value)} className="cms-input"/>
        <textarea required minLength={10} placeholder="Client testimonial" value={form.quote||""} onChange={e=>change("quote",e.target.value)} className="cms-input min-h-24 md:col-span-2"/>
      </>}
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.is_published==="true"} onChange={e=>change("is_published",String(e.target.checked))}/> Publish on website</label>
      <button disabled={busy} className="bg-[#171713] px-5 py-4 text-[10px] uppercase tracking-[.18em] text-white disabled:opacity-50">Save {labels[tab].slice(0,-1)}</button>
    </form> : <div className="mt-7"><h2 className="display-font text-2xl">Client enquiries</h2><p className="mt-2 text-xs text-black/45">New messages submitted through the contact form appear here.</p></div>}
    {notice && <p role="status" className="mt-4 text-xs text-black/55">{notice}</p>}
    <div className="mt-7 space-y-3">{busy && !items.length ? <p className="text-sm text-black/45">Loading…</p> : items.length===0 ? <p className="border border-dashed border-black/20 p-8 text-center text-sm text-black/45">No {labels[tab].toLowerCase()} yet.</p> : items.map(item=><article key={item.id} className="flex flex-col justify-between gap-4 border border-black/10 bg-white/70 p-5 md:flex-row md:items-center"><div className="min-w-0"><p className="text-[9px] uppercase tracking-[.18em] text-[#9b8052]">{tab==="contact_inquiries"?item.status:item.is_published?"Published":"Draft"}</p><h3 className="display-font mt-1 text-2xl">{item.title||item.client_name||item.name}</h3><p className="mt-1 break-words text-xs leading-6 text-black/55">{item.quote||item.description||item.message||item.image_url||item.email}</p>{item.email&&<p className="mt-2 text-xs">{item.email} {item.phone&&"· "+item.phone}</p>}</div>{tab==="contact_inquiries" ? <div className="flex shrink-0 gap-3"><button onClick={()=>updateInquiry(item,"contacted")} className="text-xs text-[#80653b] hover:underline">Mark contacted</button><button onClick={()=>updateInquiry(item,"closed")} className="text-xs text-black/45 hover:underline">Close</button></div> : <div className="flex shrink-0 gap-3"><button onClick={()=>togglePublish(item)} className="text-xs text-[#80653b] hover:underline">{item.is_published?"Unpublish":"Publish"}</button><button onClick={()=>remove(item.id)} className="text-xs text-red-700 hover:underline">Delete</button></div>}</article>)}</div>
  </div>;
}
