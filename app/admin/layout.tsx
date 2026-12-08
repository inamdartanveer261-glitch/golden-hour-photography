import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let user = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    redirect("/login");
  }
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-[#f1ede5] text-[#171713] md:flex">
      <aside className="flex w-full flex-col bg-[#171713] px-7 py-8 text-[#f4f0e8] md:min-h-screen md:w-64">
        <Link href="/" className="display-font text-xl tracking-[.1em]">GOLDEN<span className="gold"> HOUR</span></Link>
        <p className="mt-2 text-[9px] uppercase tracking-[.24em] text-white/35">Studio control</p>
        <nav className="mt-12 flex gap-5 text-xs md:flex-col md:gap-4">
          <Link href="/admin" className="hover:text-[#c6a66b]">Overview</Link>
          <Link href="/admin/events" className="hover:text-[#c6a66b]">Events & galleries</Link>
          <Link href="/admin/content" className="hover:text-[#c6a66b]">Website & enquiries</Link>
          <Link href="/admin/settings" className="hover:text-[#c6a66b]">Brand details</Link>
          <Link href="/" className="hover:text-[#c6a66b]">View website ↗</Link>
        </nav>
        <div className="mt-auto hidden pt-10 md:block"><p className="mb-3 truncate text-[10px] text-white/40">{user.email}</p><SignOutButton /></div>
      </aside>
      <section className="min-w-0 flex-1 px-5 py-8 md:px-12 md:py-12">{children}</section>
    </div>
  );
}
