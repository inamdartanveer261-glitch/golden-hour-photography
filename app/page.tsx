"use client";

import { useEffect, useMemo, useState } from "react";
import ContactForm from "./contact-form";
import {
  ArrowDown, ArrowUpRight, Instagram, Menu, X,
} from "lucide-react";

const projects = [
  { title: "A day to remember", category: "Weddings", place: "Udaipur, Rajasthan", image: "photo-1519741497674-611481863552", size: "tall" },
  { title: "Before the forever", category: "Pre-Wedding", place: "Jaipur, Rajasthan", image: "photo-1537633552985-df8429e8048b", size: "wide" },
  { title: "The quiet in-between", category: "Portraits", place: "Mumbai, Maharashtra", image: "photo-1534528741775-53994a69daeb", size: "tall" },
  { title: "Form & feeling", category: "Fashion", place: "Editorial", image: "photo-1529139574466-a303027c1d8b", size: "wide" },
  { title: "Little details, big stories", category: "Commercial", place: "Studio series", image: "photo-1490481651871-ab68de25d43d", size: "tall" },
  { title: "A room full of life", category: "Events", place: "Celebrations", image: "photo-1511795409834-ef04bbd61622", size: "wide" },
];

const services = [
  { number: "01", title: "Weddings", copy: "The full story, from the anticipation to the last dance." },
  { number: "02", title: "Pre-weddings", copy: "A little adventure before the beginning of forever." },
  { number: "03", title: "Portraits", copy: "Honest, expressive portraits that feel unmistakably you." },
  { number: "04", title: "Fashion & editorial", copy: "Distinctive imagery shaped by light, styling and intent." },
  { number: "05", title: "Events", copy: "The atmosphere, the people and the moments between." },
  { number: "06", title: "Commercial", copy: "Thoughtful visuals that give a brand its own point of view." },
];

function Photo({ id, alt, className = "", imageUrl }: { id: string; alt: string; className?: string; imageUrl?: string }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={className}
      style={{
        backgroundImage: `linear-gradient(180deg, transparent 48%, rgba(0,0,0,.28)), url(${imageUrl || "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=1500&q=88"})`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    />
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [portfolioItems, setPortfolioItems] = useState<{id:string;title:string;category:string;location:string|null;image_url:string;alt_text:string|null}[]>([]);
  const [serviceItems, setServiceItems] = useState<{id:string;title:string;description:string;price_label:string|null}[]>([]);
  const [studioProfile, setStudioProfile] = useState<{about?:string;location?:string;tagline?:string}>({});
  useEffect(() => {
    fetch("/api/public/content").then(response => response.ok ? response.json() : null).then(data => {
      if (data) { setPortfolioItems(data.portfolio || []); setServiceItems(data.services || []); setStudioProfile(data.settings?.studio_profile || {}); }
    }).catch(() => undefined);
  }, []);
  const visibleProjects = portfolioItems.length ? portfolioItems.map(item => ({ title:item.title, category:item.category, place:item.location || "", image:"", imageUrl:item.image_url, alt:item.alt_text || item.title })) : projects.map(item => ({ ...item, imageUrl:undefined, alt:item.title }));
  const categoryOptions = ["All", ...Array.from(new Set(visibleProjects.map(item => item.category)))];
  const filteredProjects = useMemo(() => activeCategory === "All" ? visibleProjects : visibleProjects.filter(project => project.category === activeCategory), [activeCategory, visibleProjects]);
  const visibleServices = serviceItems.length ? serviceItems.map((item,index) => ({ number:String(index+1).padStart(2,"0"), title:item.title, copy:item.description })) : services;
  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="overflow-hidden">
      <header className="site-header absolute z-30 flex w-full items-center justify-between px-[7vw] py-6">
        <a href="#top" aria-label="Golden Hour home" className="display-font text-[21px] tracking-[.13em]">GOLDEN<span className="gold"> HOUR</span><span className="ml-2 align-top text-[8px] tracking-[.25em] text-white/45">STUDIO</span></a>
        <nav className="hidden items-center gap-9 text-[9px] uppercase tracking-[.23em] text-white/75 md:flex">
          <a href="#work" className="nav-link">Selected work</a>
          <a href="#about" className="nav-link">Our story</a>
          <a href="#services" className="nav-link">Services</a>
          <a href="#process" className="nav-link">The experience</a>
        </nav>
        <a href="#contact" className="hidden border border-[#c6a66b]/70 px-5 py-3 text-[9px] uppercase tracking-[.2em] text-[#e0c28b] transition hover:bg-[#c6a66b] hover:text-[#171510] md:block">Enquire now ↗</a>
        <button aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="text-white md:hidden">{menuOpen ? <X/> : <Menu/>}</button>
      </header>

      {menuOpen && <nav className="mobile-menu fixed inset-0 z-20 flex flex-col items-center justify-center gap-8 bg-[#11110f] text-sm uppercase tracking-[.24em] md:hidden">
        {[["Selected work", "#work"], ["Our story", "#about"], ["Services", "#services"], ["The experience", "#process"], ["Contact", "#contact"]].map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
      </nav>}

      <section id="top" className="hero-section relative flex min-h-[94svh] items-end overflow-hidden px-[7vw] pb-20 pt-36">
        <Photo id="photo-1519741497674-611481863552" alt="Romantic wedding celebration in warm evening light" className="absolute inset-0 scale-[1.02] opacity-65"/>
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-black/15"/>
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20"/>
        <div className="relative z-10 max-w-5xl">
          <p className="eyebrow mb-7">{studioProfile.location || "An independent photography studio · India"}</p>
          <h1 className="display-font text-[clamp(4rem,10.8vw,10rem)] leading-[.88] tracking-[-.06em]">Every frame<br/><em className="gold font-normal">tells a story.</em></h1>
          <div className="mt-10 flex flex-col gap-7 sm:flex-row sm:items-center">
            <a href="#work" className="gold-button inline-flex w-fit items-center gap-5 px-7 py-4 text-[9px] font-semibold uppercase tracking-[.2em]">Explore selected work <ArrowUpRight size={15}/></a>
            <p className="max-w-xs text-xs leading-6 text-white/65">Honest moments. Thoughtful compositions. Photographs that bring you back to how it felt.</p>
          </div>
        </div>
        <div className="absolute bottom-8 right-[7vw] hidden items-center gap-3 text-[9px] uppercase tracking-[.25em] text-white/55 md:flex">Scroll to discover <ArrowDown size={14}/></div>
        <p className="absolute bottom-8 left-[7vw] hidden text-[9px] tracking-[.2em] text-white/40 md:block">01 — 06 / STORIES</p>
      </section>

      <section className="intro-strip grid gap-7 bg-[#c6a66b] px-[7vw] py-9 text-[#171713] md:grid-cols-3 md:gap-10">
        <p className="display-font text-2xl italic">A little less posing.<br/>A little more feeling.</p>
        <p className="max-w-sm text-xs leading-7 text-black/65">We make photographs with soul — considered, personal and made to outlast the moment.</p>
        <p className="self-end text-[9px] uppercase tracking-[.22em] md:text-right">Weddings · Portraits · Editorial</p>
      </section>

      <section id="work" className="section-pad bg-[#f1ede5] text-[#171713]">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="eyebrow mb-5">A considered collection</p><h2 className="display-font text-5xl leading-tight md:text-7xl">Selected <em>stories.</em></h2></div>
          <p className="max-w-sm text-sm leading-7 text-black/55">A glimpse into the people, places and fleeting moments we have had the privilege to preserve.</p>
        </div>
        <div className="mb-9 flex flex-wrap gap-2" aria-label="Filter portfolio by category">
          {categoryOptions.map((category) => <button key={category} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} className={`filter-chip ${activeCategory === category ? "active" : ""}`}>{category}</button>)}
        </div>
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => <a href="#contact" key={project.title} className={`portfolio-card group ${index % 3 === 1 ? "md:mt-14" : ""}`}>
            <div className="relative h-[390px] overflow-hidden bg-[#ddd5c8] md:h-[470px]"><Photo id={project.image} imageUrl={project.imageUrl} alt={project.alt} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.045]"/><span className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-[#f1ede5] text-[#171713] transition group-hover:bg-[#c6a66b]"><ArrowUpRight size={17}/></span></div>
            <div className="mt-5 flex items-start justify-between gap-3"><div><p className="text-[9px] uppercase tracking-[.23em] text-[#9b8052]">{project.category}</p><h3 className="display-font mt-2 text-2xl">{project.title}</h3></div><span className="pt-1 text-[9px] tracking-[.12em] text-black/40">{project.place}</span></div>
          </a>)}
        </div>
        <p className="mt-14 text-center text-[9px] uppercase tracking-[.22em] text-black/40">Preview imagery · Replace with the photographer’s approved portfolio before launch</p>
      </section>

      <section id="about" className="grid bg-[#171713] md:grid-cols-[1.02fr_.98fr]">
        <div className="relative min-h-[520px] md:min-h-[700px]"><Photo id="photo-1523438885200-e635ba2c371e" alt="A photographer documenting a celebration" className="absolute inset-0 opacity-80"/><div className="absolute bottom-8 left-8 border-l border-[#c6a66b] pl-4"><p className="text-[9px] uppercase tracking-[.2em] text-white/75">Behind every photograph</p><p className="display-font mt-1 text-xl italic">There is a human story.</p></div></div>
        <div className="flex flex-col justify-center px-[9vw] py-24">
          <p className="eyebrow mb-6">Behind the lens</p><h2 className="display-font text-5xl leading-[1.12] md:text-6xl">Not just seen.<br/><em className="gold">Felt forever.</em></h2>
          <p className="mt-8 max-w-md text-sm leading-8 text-white/60">{studioProfile.about || "The best photographs are rarely forced. They happen in the in-between — a quiet glance, a familiar laugh, the light falling just right. Our approach is calm, intentional and always personal."}</p>
          <p className="mt-5 max-w-md text-sm leading-8 text-white/60">We take time to understand your story, create space for real moments and deliver a collection that feels like you — never like anyone else.</p>
          <a href="#contact" className="mt-9 inline-flex items-center gap-3 text-[10px] uppercase tracking-[.22em] gold">Tell us your story <ArrowUpRight size={15}/></a>
        </div>
      </section>

      <section id="services" className="section-pad bg-[#e8e1d5] text-[#171713]">
        <p className="eyebrow mb-5">What we photograph</p><div className="mb-12 flex flex-col justify-between gap-5 md:flex-row md:items-end"><h2 className="display-font text-5xl md:text-7xl">Made of <em>moments.</em></h2><p className="max-w-sm text-sm leading-7 text-black/55">Different occasions, one shared belief: the little things deserve to be remembered.</p></div>
        <div className="grid border-t border-black/15 sm:grid-cols-2 lg:grid-cols-3">
          {visibleServices.map((service) => <a href="#contact" key={service.number} className="service-row group flex min-h-[175px] flex-col justify-between border-b border-black/15 py-7 pr-6"><div className="flex items-start justify-between"><span className="text-[10px] text-[#9b8052]">{service.number}</span><ArrowUpRight className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" size={18}/></div><div><h3 className="display-font text-2xl">{service.title}</h3><p className="mt-2 max-w-xs text-xs leading-6 text-black/55">{service.copy}</p></div></a>)}
        </div>
      </section>

      <section id="process" className="section-pad bg-[#171713]">
        <div className="mb-14 text-center"><p className="eyebrow mb-5">From first hello to forever</p><h2 className="display-font text-5xl md:text-7xl">The experience.</h2></div>
        <div className="grid gap-10 md:grid-cols-3">
          {[["01", "We listen", "First, we get to know you, your plans and the feeling you want your photographs to hold."], ["02", "We create", "On the day, we guide when needed and step back when the real moments unfold."], ["03", "You relive", "Your carefully edited photographs are delivered as a timeless collection to revisit." ]].map(([number, title, copy]) => <div key={number} className="border-t border-white/20 pt-6"><span className="text-xs gold">{number}</span><h3 className="display-font mt-8 text-3xl">{title}.</h3><p className="mt-4 max-w-sm text-sm leading-7 text-white/55">{copy}</p></div>)}
        </div>
      </section>

      <section className="quote-section relative overflow-hidden bg-[#c6a66b] px-[7vw] py-24 text-center text-[#171713] md:py-32">
        <p className="eyebrow !text-black/55">A thought we work by</p><p className="display-font mx-auto mt-7 max-w-5xl text-3xl leading-[1.35] md:text-5xl">“The photographs we treasure most are the ones that bring back <em>how it felt.</em>”</p>
        <span className="mx-auto mt-9 block h-px w-12 bg-black/35"/>
        <p className="mt-5 text-[9px] uppercase tracking-[.25em] text-black/55">The Golden Hour philosophy</p>
      </section>

      <section id="contact" className="relative overflow-hidden bg-[#f1ede5] px-[7vw] py-24 text-[#171713] md:py-32">
        <div className="absolute -right-24 -top-28 h-96 w-96 rounded-full border border-black/10"/><div className="absolute -right-12 -top-16 h-72 w-72 rounded-full border border-black/10"/>
        <p className="eyebrow">Your story starts here</p><h2 className="display-font mt-6 max-w-4xl text-6xl leading-[1.03] md:text-8xl">Let&apos;s make<br/><em>something lasting.</em></h2>
        <p className="mt-5 max-w-xl text-sm leading-7 text-black/60">Have a date in mind, a project to create, or simply a question? Tell us a little about it below.</p>
        <ContactForm />
      </section>

      <footer className="flex flex-col justify-between gap-8 bg-[#11110f] px-[7vw] py-10 md:flex-row md:items-center">
        <div><a href="#top" className="display-font text-xl tracking-[.12em]">GOLDEN<span className="gold"> HOUR</span></a><p className="mt-2 text-[9px] tracking-[.12em] text-white/35">EVERY FRAME TELLS A STORY.</p></div>
        <div className="flex flex-wrap items-center gap-7 text-[9px] uppercase tracking-[.2em] text-white/55"><a href="#work">Work</a><a href="#about">About</a><a href="#services">Services</a><a href="#contact">Contact</a><a href="https://instagram.com" aria-label="Instagram"><Instagram size={16}/></a></div>
        <p className="text-[9px] text-white/30">© {new Date().getFullYear()} Golden Hour Studio</p>
      </footer>
      <a href="#top" aria-label="Back to top" className="back-to-top fixed bottom-5 right-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#171713]/85 text-white backdrop-blur transition hover:border-[#c6a66b] hover:text-[#c6a66b]"><ArrowUpRight size={17}/></a>
    </main>
  );
}
