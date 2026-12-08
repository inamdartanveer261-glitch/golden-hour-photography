"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setError("Admin login is not configured yet. Add your Supabase environment variables.");
      setLoading(false);
      return;
    }

    const supabase = createBrowserClient(url, key);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) {
      setError("Login failed. Check your email and password.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#11110f] px-5 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="display-font text-xl tracking-[.12em]">GOLDEN<span className="gold"> HOUR</span></Link>
        <p className="eyebrow mt-16">Studio access</p>
        <h1 className="display-font mt-4 text-5xl">Welcome back.</h1>
        <p className="mt-4 text-sm leading-7 text-white/50">Sign in to manage your studio, events and client galleries.</p>
        <form onSubmit={handleSubmit} className="mt-10 space-y-5">
          <label className="block text-xs text-white/65">Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full border border-white/15 bg-white/[.04] px-4 py-4 text-sm outline-none focus:border-[#c6a66b]" /></label>
          <label className="block text-xs text-white/65">Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full border border-white/15 bg-white/[.04] px-4 py-4 text-sm outline-none focus:border-[#c6a66b]" /></label>
          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          <button disabled={loading} className="w-full bg-[#c6a66b] px-5 py-4 text-xs font-semibold uppercase tracking-[.2em] text-[#171510] disabled:opacity-60">{loading ? "Signing in…" : "Sign in to studio"}</button>
        </form>
        <Link href="/" className="mt-8 inline-block text-xs text-white/45 hover:text-white">← Back to website</Link>
      </div>
    </main>
  );
}
