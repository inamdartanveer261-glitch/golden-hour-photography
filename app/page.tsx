import { ArrowDown, ArrowUpRight, Instagram, Menu } from "lucide-react";

const work = [
  { name: "The Wedding Edit", type: "Weddings", image: "photo-1537633552985-df8429e8048b" },
  { name: "Quiet Intimacy", type: "Portraits", image: "photo-1534528741775-53994a69daeb" },
  { name: "Golden Hour, Always", type: "Pre-Wedding", image: "photo-1519741497674-611481863552" },
];

const categories = ["Weddings", "Pre-Weddings", "Portraits", "Fashion", "Events", "Commercial"];

function Photo({ id, alt, className = "" }: { id: string; alt: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={className}
      style={{
        backgroundImage: `linear-gradient(180deg, transparent 55%, rgba(0,0,0,.38)), url(https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=85)`,
        backgroundPosition: "center",
        backgroundSize: "cover",
      }}
    />
  );
}

export default function Home() {
  return (
    <main>
      <header className="absolute z-20 flex w-full items-center justify-between px-[7vw] py-7">
        <a href="#" className="display-font text-2xl tracking-[.12em]">GOLDEN<span className="gold"> HOUR</span></a>
        <nav className="hidden items-center gap-9 text-[10px] uppercase tracking-[.22em] text-white/75 md:flex">
          <a href="#work" className="hover:text-[#c6a66b]">Selected Work</a>
          <a href="#about" className="hover:text-[#c6a66b]">Our Story</a>
          <a href="#services" className="hover:text-[#c6a66b]">Services</a>
          <a href="#contact" className="hover:text-[#c6a66b]">Contact</a>
        </nav>
        <a href="#contact" className="hidden border border-[#c6a66b]/70 px-5 py-3 text-[9px] uppercase tracking-[.2em] text-[#e0c28b] md:block">Book a Session ↗</a>
        <button aria-label="Open menu" className="md:hidden"><Menu size={22}/></button>
      </header>

      <section className="relative flex min-h-[94svh] items-end overflow-hidden px-[7vw] pb-20 pt-36">
        <Photo id="photo-1519741497674-611481863552" alt="An intimate wedding celebration at golden hour" className="absolute inset-0 opacity-65"/>
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-black/10"/>
        <div className="relative z-10 max-w-4xl">
          <p className="eyebrow mb-7">Independent Photography Studio · Est. 2018</p>
          <h1 className="display-font text-[clamp(4rem,10vw,9.5rem)] leading-[.91] tracking-[-.055em]">Every frame<br/><em className="gold font-normal">tells a story.</em></h1>
          <div className="mt-9 flex flex-col gap-7 sm:flex-row sm:items-center">
            <a href="#work" className="inline-flex w-fit items-center gap-4 bg-[#c6a66b] px-7 py-4 text-[10px] font-semibold uppercase tracking-[.2em] text-[#171510]">Explore the work <ArrowUpRight size={15}/></a>
            <p className="max-w-xs text-xs leading-6 text-white/65">Honest moments. Thoughtful compositions. Photographs that feel like the memory itself.</p>
          </div>
        </div>
        <div className="absolute bottom-8 right-[7vw] hidden items-center gap-3 text-[9px] uppercase tracking-[.25em] text-white/60 md:flex"><span>Scroll to discover</span><ArrowDown size={14}/></div>
      </section>

      <section id="work" className="section-pad bg-[#f1ede5] text-[#171713]">
        <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="eyebrow mb-5">A considered collection</p><h2 className="display-font text-5xl leading-tight md:text-7xl">Selected <em>stories.</em></h2></div>
          <p className="max-w-sm text-sm leading-7 text-black/55">A glimpse into the people, places and fleeting moments we have had the privilege to preserve.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {work.map((item, i) => <a href="#contact" key={item.name} className={i === 1 ? "group md:mt-16" : "group"}>
            <div className="relative h-[390px] overflow-hidden md:h-[480px]"><Photo id={item.image} alt={item.name} className="h-full w-full transition-transform duration-700 group-hover:scale-105"/><span className="absolute bottom-5 right-5 text-white"><ArrowUpRight/></span></div>
            <p className="mt-5 text-[9px] uppercase tracking-[.25em] text-[#9b8052]">{item.type}</p><h3 className="display-font mt-2 text-2xl">{item.name}</h3>
          </a>)}
        </div>
      </section>

      <section id="about" className="grid bg-[#171713] md:grid-cols-2">
        <Photo id="photo-1523438885200-e635ba2c371e" alt="Photographer documenting a wedding" className="min-h-[480px]"/>
        <div className="flex flex-col justify-center px-[9vw] py-24">
          <p className="eyebrow mb-6">Behind the lens</p><h2 className="display-font text-5xl leading-[1.12] md:text-6xl">Not just seen.<br/><em className="gold">Felt forever.</em></h2>
          <p className="mt-8 max-w-md text-sm leading-8 text-white/60">We believe the best photographs are never forced. They happen in the in-between — a quiet glance, a familiar laugh, the light falling just right. Our approach is calm, intentional and always personal.</p>
          <a href="#contact" className="mt-9 inline-flex items-center gap-3 text-[10px] uppercase tracking-[.22em] gold">Get to know us <ArrowUpRight size={15}/></a>
        </div>
      </section>

      <section id="services" className="section-pad bg-[#e8e1d5] text-[#171713]">
        <p className="eyebrow mb-5">What we photograph</p><h2 className="display-font mb-12 text-5xl md:text-7xl">Made of <em>moments.</em></h2>
        <div className="grid border-t border-black/15 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, i) => <div key={category} className="flex items-center justify-between border-b border-black/15 py-7 pr-4"><div className="flex items-center gap-5"><span className="text-[10px] text-[#9b8052]">0{i+1}</span><h3 className="display-font text-2xl">{category}</h3></div><ArrowUpRight size={17}/></div>)}
        </div>
      </section>

      <section className="section-pad bg-[#171713] text-center">
        <p className="eyebrow mb-6">The kind words</p><p className="display-font mx-auto max-w-4xl text-3xl leading-relaxed md:text-5xl">“They didn’t just photograph our day. They gave us a way to <em className="gold">relive how it felt.</em>”</p><p className="mt-8 text-[9px] uppercase tracking-[.25em] text-white/45">A note from our clients</p>
      </section>

      <section id="contact" className="relative overflow-hidden bg-[#c6a66b] px-[7vw] py-28 text-[#171713]">
        <div className="absolute -right-20 -top-32 h-96 w-96 rounded-full border border-black/10"/>
        <p className="eyebrow !text-black/60">Your story starts here</p><h2 className="display-font mt-6 max-w-4xl text-6xl leading-[1.05] md:text-8xl">Let's make<br/><em>something lasting.</em></h2>
        <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-center"><a href="mailto:hello@goldenhour.studio?subject=Photography%20Enquiry" className="inline-flex w-fit items-center gap-5 bg-[#171713] px-8 py-5 text-[10px] uppercase tracking-[.2em] text-[#f4f0e8]">Start an enquiry <ArrowUpRight size={16}/></a><p className="text-xs text-black/65">Tell us what you’re dreaming up. We’ll take it from there.</p></div>
      </section>

      <footer className="flex flex-col justify-between gap-8 bg-[#11110f] px-[7vw] py-10 md:flex-row md:items-center">
        <div><a href="#" className="display-font text-xl tracking-[.12em]">GOLDEN<span className="gold"> HOUR</span></a><p className="mt-2 text-[9px] tracking-[.12em] text-white/35">EVERY FRAME TELLS A STORY.</p></div>
        <div className="flex items-center gap-7 text-[9px] uppercase tracking-[.2em] text-white/55"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a><a href="https://instagram.com" aria-label="Instagram"><Instagram size={16}/></a></div>
        <p className="text-[9px] text-white/30">© {new Date().getFullYear()} Golden Hour Studio</p>
      </footer>
    </main>
  );
}
