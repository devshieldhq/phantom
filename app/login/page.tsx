"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Terminal, Wifi } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setSent(false);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
      });
      if (error) throw error;
      setSent(true);
      setMessage("Your sign-in link is on its way. Check your inbox to reconnect.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send a sign-in link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="terminal-grid relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(156,255,107,.12),transparent_55%)]"/>
      <section className="relative w-full max-w-lg border border-[#2a3d31] bg-[#0d1510]/95 p-7 shadow-[0_24px_90px_rgba(0,0,0,.45)] sm:p-10">
        <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-[#9cff6b] transition hover:text-white"><ArrowLeft size={13}/> PHANTOM NETWORK</Link>
        <div className="mt-10 flex h-12 w-12 items-center justify-center border border-[#9cff6b]/50 bg-[#9cff6b]/[.07] text-[#9cff6b] shadow-[0_0_28px_rgba(156,255,107,.1)]"><Terminal size={21}/></div>
        <div className="mt-8 flex items-center gap-2 text-[9px] font-bold tracking-[.25em] text-[#9cff6b]"><Wifi size={12}/> IDENTITY / SECURE ACCESS</div>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-[#e5eee7] sm:text-4xl">Your signal is waiting.</h1>
        <p className="mt-4 text-sm leading-7 text-[#91a497]">Reconnect to your rooms, conversations, and the knowledge you've helped preserve. We'll send a secure sign-in link to your inbox.</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <label htmlFor="email" className="block text-[9px] font-bold tracking-[.2em] text-[#9cff6b]">EMAIL ADDRESS</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full border border-[#2b4032] bg-[#080d0b] px-4 py-4 text-sm text-[#e5eee7] outline-none transition placeholder:text-[#53665a] focus:border-[#9cff6b]"/>
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 bg-[#9cff6b] px-4 py-4 text-[10px] font-black tracking-[.18em] text-[#090d0c] transition hover:bg-[#c1ffa8] disabled:cursor-not-allowed disabled:opacity-50">{busy ? "SENDING SECURE LINK..." : "SEND SIGN-IN LINK"} <ArrowUpRight size={14}/></button>
        </form>

        {message && <div role="status" className={`mt-5 flex items-start gap-3 border p-4 text-xs leading-6 ${sent ? "border-[#9cff6b]/30 bg-[#9cff6b]/[.06] text-[#c8e9bd]" : "border-[#725d36] bg-[#2b2110]/40 text-[#e6c98f]"}`}>{sent && <CheckCircle2 size={16} className="mt-1 shrink-0 text-[#9cff6b]"/>}<span>{message}</span></div>}

        <div className="mt-8 border-t border-[#26392d] pt-6">
          <p className="text-xs text-[#7f9485]">Just looking around?</p>
          <Link href="/demo" className="mt-3 inline-flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-[#9cff6b] transition hover:text-white">EXPLORE THE INTERACTIVE DEMO <ArrowUpRight size={13}/></Link>
          <p className="mt-6 text-[9px] leading-5 text-[#5f7466]">PHANTOM will never ask for your password. Your secure access link is sent directly to your email.</p>
        </div>
      </section>
    </main>
  );
}
