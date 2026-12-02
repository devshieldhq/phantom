"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Activity, Archive, ArrowUpRight, Hash, LogOut, MessageSquare, Radio, Search, Send, ShieldAlert, Terminal, Users, Wifi, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Room = { id: string; slug: string; name: string; description: string; is_public: boolean };
type Profile = { id: string; username: string; display_name: string };
type Message = { id: string; room_id: string; user_id: string; body: string; created_at: string; profile?: Profile };
type ArchiveEntry = { id: string; title: string; body: string; summary: string | null; author_id: string | null; created_at: string };
type Tab = "rooms" | "archive" | "network";

const stamp = (value: string) => new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Home() {
  const [supabase, setSupabase] = useState<ReturnType<typeof createClient> | null>(null);
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [memberships, setMemberships] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [archive, setArchive] = useState<ArchiveEntry[]>([]);
  const [active, setActive] = useState("");
  const [tab, setTab] = useState<Tab>("rooms");
  const [draft, setDraft] = useState("");
  const [archiveTitle, setArchiveTitle] = useState("");
  const [archiveBody, setArchiveBody] = useState("");
  const [archiveSearch, setArchiveSearch] = useState("");
  const [reportTarget, setReportTarget] = useState<{ type: "message" | "archive"; id: string } | null>(null);
  const [reportReason, setReportReason] = useState("Spam");
  const [reportDetails, setReportDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      setSupabase(createClient());
    } catch {
      setNotice("Supabase is not configured. Add the public project URL and publishable or anon key to .env.local.");
      setLoading(false);
    }
  }, []);

  const activeRoom = rooms.find((room) => room.id === active) ?? rooms[0] ?? null;
  const joinedCount = memberships.length;

  const loadMessages = useCallback(async (roomId: string) => {
    if (!supabase) return;
    const { data, error } = await supabase.from("messages")
      .select("id, room_id, user_id, body, created_at")
      .eq("room_id", roomId).order("created_at", { ascending: true }).limit(100);
    if (error) { setNotice(error.message); return; }
    const rows = (data ?? []) as Message[];
    const ids = [...new Set(rows.map((row) => row.user_id))];
    let profiles: Profile[] = [];
    if (ids.length) {
      const result = await supabase.from("profiles").select("id, username, display_name").in("id", ids);
      profiles = (result.data ?? []) as Profile[];
    }
    const byId = new Map(profiles.map((item) => [item.id, item]));
    setMessages(rows.map((row) => ({ ...row, profile: byId.get(row.user_id) })));
  }, [supabase]);

  const loadArchive = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("archive_entries")
      .select("id, title, body, summary, author_id, created_at")
      .eq("is_public", true).order("created_at", { ascending: false }).limit(100);
    if (error) { setNotice(error.message); return; }
    setArchive((data ?? []) as ArchiveEntry[]);
  }, [supabase]);

  const loadCore = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const [{ data: authData }, roomResult] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from("rooms").select("id, slug, name, description, is_public").eq("is_public", true).order("created_at", { ascending: true })
    ]);
    const currentUser = authData.user;
    setUser(currentUser ? { id: currentUser.id, email: currentUser.email } : null);
    if (roomResult.error) setNotice(roomResult.error.message);
    const roomRows = (roomResult.data ?? []) as Room[];
    setRooms(roomRows);
    if (!active && roomRows[0]) setActive(roomRows[0].id);

    if (currentUser) {
      const [memberResult, profileResult] = await Promise.all([
        supabase.from("room_members").select("room_id").eq("user_id", currentUser.id),
        supabase.from("profiles").select("id, username, display_name").eq("id", currentUser.id).maybeSingle()
      ]);
      setMemberships((memberResult.data ?? []).map((item: { room_id: string }) => item.room_id));
      setProfile((profileResult.data as Profile | null) ?? null);
    } else {
      setMemberships([]);
      setProfile(null);
    }
    await loadArchive();
    setLoading(false);
  }, [active, loadArchive, supabase]);

  useEffect(() => {
    if (!supabase) return;
    void loadCore();
    const { data: listener } = supabase.auth.onAuthStateChange(() => { void loadCore(); });
    return () => listener.subscription.unsubscribe();
  }, [loadCore, supabase]);

  useEffect(() => {
    if (!supabase || !activeRoom) return;
    void loadMessages(activeRoom.id);
    const channel = supabase.channel(`room-${activeRoom.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `room_id=eq.${activeRoom.id}` }, () => {
        void loadMessages(activeRoom.id);
      }).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [activeRoom?.id, loadMessages, supabase]);

  async function joinRoom() {
    if (!supabase) { setNotice("Supabase is not configured. Add the public project URL and key first."); return; }
    if (!user || !activeRoom) { window.location.href = "/login"; return; }
    setBusy(true); setNotice("");
    const { error } = await supabase.from("room_members").insert({ room_id: activeRoom.id, user_id: user.id });
    if (error && error.code !== "23505") setNotice(error.message);
    else {
      setMemberships((items) => items.includes(activeRoom.id) ? items : [...items, activeRoom.id]);
      setNotice("You joined the room. The signal is yours now.");
    }
    setBusy(false);
  }

  async function leaveRoom() {
    if (!supabase) { setNotice("Supabase is not configured. Add the public project URL and key first."); return; }
    if (!user || !activeRoom) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.from("room_members").delete().eq("room_id", activeRoom.id).eq("user_id", user.id);
    if (error) setNotice(error.message);
    else {
      setMemberships((items) => items.filter((id) => id !== activeRoom.id));
      setNotice("You left the room.");
    }
    setBusy(false);
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!supabase) { setNotice("Supabase is not configured. Add the public project URL and key first."); return; }
    if (!user) { window.location.href = "/login"; return; }
    if (!activeRoom || !memberships.includes(activeRoom.id) || !draft.trim()) return;
    setBusy(true); setNotice("");
    const body = draft.trim();
    const { error } = await supabase.from("messages").insert({ room_id: activeRoom.id, user_id: user.id, body });
    if (error) setNotice(error.message);
    else { setDraft(""); await loadMessages(activeRoom.id); }
    setBusy(false);
  }

  async function publishArchive(event: FormEvent) {
    event.preventDefault();
    if (!supabase) { setNotice("Supabase is not configured. Add the public project URL and key first."); return; }
    if (!user) { window.location.href = "/login"; return; }
    if (archiveTitle.trim().length < 3 || !archiveBody.trim()) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.from("archive_entries").insert({
      author_id: user.id, title: archiveTitle.trim(), body: archiveBody.trim(), is_public: true
    });
    if (error) setNotice(error.message);
    else {
      setArchiveTitle(""); setArchiveBody("");
      setNotice("Your entry is now part of the archive.");
      await loadArchive();
    }
    setBusy(false);
  }

  async function submitReport(event: FormEvent) {
    event.preventDefault();
    if (!supabase) { setNotice("Supabase is not configured. Add the public project URL and key first."); return; }
    if (!user || !reportTarget) return;
    setBusy(true); setNotice("");
    const payload = {
      reporter_id: user.id,
      message_id: reportTarget.type === "message" ? reportTarget.id : null,
      archive_entry_id: reportTarget.type === "archive" ? reportTarget.id : null,
      reason: reportReason,
      details: reportDetails.trim()
    };
    const { error } = await supabase.from("content_reports").insert(payload);
    if (error) setNotice(error.message);
    else { setNotice("Report submitted. Thank you for helping keep PHANTOM safe."); setReportTarget(null); setReportDetails(""); }
    setBusy(false);
  }

  async function signOut() {
    if (!supabase) return;
    setBusy(true);
    await supabase.auth.signOut();
    setUser(null); setProfile(null); setMemberships([]);
    setBusy(false);
    window.location.href = "/";
  }

  const visibleArchive = archive.filter((entry) => {
    const term = archiveSearch.trim().toLowerCase();
    return !term || entry.title.toLowerCase().includes(term) || entry.body.toLowerCase().includes(term) || (entry.summary ?? "").toLowerCase().includes(term);
  });

  return <main className="min-h-screen terminal-grid">
    <header className="border-b border-[#24352e] bg-[#090d0c]/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
        <a href="/" className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center border border-[#9cff6b]/60 text-[#9cff6b]"><Terminal size={19}/></div><div><div className="text-lg font-black tracking-[.22em] text-[#9cff6b]">PHANTOM<span className="animate-pulse">_</span></div><div className="text-[9px] tracking-[.25em] text-[#81958a]">THE INTERNET NEVER REALLY DIES</div></div></a>
        <div className="hidden items-center gap-2 text-xs text-[#81958a] sm:flex"><span className="h-2 w-2 rounded-full bg-[#9cff6b] shadow-[0_0_10px_#9cff6b]"/> {supabase ? "DATABASE CONNECTED" : "DATABASE CONFIG REQUIRED"} <span className="px-2 text-[#24352e]">/</span> PUBLIC NETWORK</div>
        {user ? <div className="flex items-center gap-3"><span className="hidden text-xs text-[#9aaba1] sm:inline">{profile?.display_name || profile?.username || user.email}</span><button onClick={signOut} disabled={busy} className="flex items-center gap-2 border border-[#24352e] px-3 py-2 text-[10px] tracking-widest text-[#9aaba1] hover:border-[#9cff6b] hover:text-[#9cff6b]"><LogOut size={13}/> SIGN OUT</button></div> : <a href="/login" className="border border-[#9cff6b]/50 px-4 py-2 text-xs font-bold tracking-widest text-[#9cff6b] hover:bg-[#9cff6b] hover:text-[#090d0c]">CONNECT</a>}
      </div>
    </header>

    <div id="workspace" className="mx-auto max-w-7xl px-5 py-10">
      <section className="mb-10 grid gap-8 md:grid-cols-[1.4fr_.6fr] md:items-end">
        <div><div className="mb-4 flex items-center gap-2 text-xs tracking-[.2em] text-[#9cff6b]"><span className="h-px w-8 bg-[#9cff6b]"/> SYSTEM // 001</div><h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Some things should<br/><span className="glow text-[#9cff6b]">never go offline.</span></h1><p className="mt-5 max-w-xl text-sm leading-7 text-[#9aaba1]">A living network for curious minds. Find your people, exchange ideas, and leave something worth finding.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="/demo" className="inline-flex items-center gap-2 bg-[#9cff6b] px-5 py-3 text-[11px] font-black tracking-[.16em] text-[#090d0c] shadow-[0_0_28px_rgba(156,255,107,.16)] transition hover:bg-[#c1ffa8]">EXPLORE INTERACTIVE DEMO <ArrowUpRight size={14}/></a>
            <a href="#workspace" className="inline-flex items-center gap-2 border border-[#344b3b] px-5 py-3 text-[11px] font-bold tracking-[.16em] text-[#b7c7bb] transition hover:border-[#9cff6b] hover:text-[#9cff6b]">ENTER THE NETWORK <span aria-hidden="true">→</span></a>
          </div>
          <p className="mt-3 text-[9px] tracking-[.16em] text-[#6f8375]">NO ACCOUNT NEEDED TO TRY THE DEMO</p></div>
        <div className="border border-[#24352e] bg-[#101715]/80 p-5"><div className="mb-3 flex items-center justify-between text-[10px] tracking-[.2em] text-[#81958a]"><span>NETWORK STATUS</span><Activity size={14} className="text-[#9cff6b]"/></div><div className="flex items-end gap-2"><span className="text-4xl font-bold text-[#9cff6b]">{loading ? "..." : supabase ? "LIVE" : "OFFLINE"}</span><span className="pb-1 text-xs text-[#81958a]">{supabase ? "connected to Supabase" : "configuration required"}</span></div><div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#24352e] pt-4 text-center"><div><div className="text-xl font-bold">{String(rooms.length).padStart(2,"0")}</div><div className="text-[9px] tracking-widest text-[#81958a]">ROOMS</div></div><div><div className="text-xl font-bold">{joinedCount.toString().padStart(2,"0")}</div><div className="text-[9px] tracking-widest text-[#81958a]">JOINED</div></div><div><div className="text-xl font-bold">{archive.length.toString().padStart(2,"0")}</div><div className="text-[9px] tracking-widest text-[#81958a]">ARCHIVE</div></div></div></div>
      </section>

      {notice && <div role="status" className="mb-5 flex items-start justify-between gap-3 border border-[#344b3b] bg-[#101715] px-4 py-3 text-xs text-[#c5d4ca]"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={14}/></button></div>}

      <nav className="mb-5 flex gap-1 overflow-x-auto border-b border-[#24352e]">{([{id:"rooms",label:"ROOMS",icon:Hash},{id:"archive",label:"ARCHIVE",icon:Archive},{id:"network",label:"NETWORK",icon:Users}] as const).map((item) => <button key={item.id} onClick={() => setTab(item.id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-[11px] tracking-widest ${tab===item.id?"border-[#9cff6b] text-[#9cff6b]":"border-transparent text-[#81958a] hover:text-white"}`}><item.icon size={14}/>{item.label}</button>)}</nav>

      {tab === "rooms" ? <div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
        <section className="border border-[#24352e] bg-[#101715]/85"><div className="flex items-center justify-between border-b border-[#24352e] px-5 py-4"><div className="flex items-center gap-2 text-xs font-bold tracking-widest"><Radio size={14} className="text-[#9cff6b]"/> AVAILABLE ROOMS</div><span className="text-[10px] text-[#81958a]">{rooms.length.toString().padStart(2,"0")} FOUND</span></div><div className="p-2">{loading ? <p className="p-5 text-sm text-[#81958a]">Loading rooms...</p> : rooms.map((room) => <button key={room.id} onClick={() => setActive(room.id)} className={`mb-1 w-full border p-4 text-left transition ${activeRoom?.id===room.id?"border-[#9cff6b]/60 bg-[#9cff6b]/[.06]":"border-transparent hover:border-[#24352e] hover:bg-white/[.02]"}`}><div className="flex items-center justify-between"><span className="font-mono text-sm text-[#9cff6b]"># {room.slug}</span><span className="text-[9px] tracking-widest text-[#81958a]">{memberships.includes(room.id)?"MEMBER":"PUBLIC"}</span></div><p className="mt-2 text-xs text-[#9aaba1]">{room.description}</p></button>)}</div></section>
        <section className="flex min-h-[460px] flex-col border border-[#24352e] bg-[#101715]/85">
          {activeRoom ? <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24352e] px-5 py-4"><div><div className="font-mono text-sm text-[#9cff6b]"># {activeRoom.slug}</div><div className="mt-1 text-[10px] text-[#81958a]">{activeRoom.description}</div></div>{memberships.includes(activeRoom.id) ? <button disabled={busy} onClick={leaveRoom} className="border border-[#24352e] px-3 py-2 text-[10px] tracking-widest text-[#9aaba1] hover:border-red-400 hover:text-red-300">LEAVE ROOM</button> : <button disabled={busy} onClick={joinRoom} className="border border-[#9cff6b]/40 px-3 py-2 text-[10px] tracking-widest text-[#9cff6b]">{user?"JOIN ROOM +":"CONNECT TO JOIN"}</button>}</div>
            <div className="flex-1 space-y-5 p-5"><div className="text-[10px] tracking-widest text-[#81958a]">— LIVE TRANSMISSIONS —</div>{messages.length ? messages.map((message) => <div key={message.id} className="group flex gap-3"><div className="grid h-8 w-8 shrink-0 place-items-center border border-[#24352e] font-mono text-xs text-[#9cff6b]">{(message.profile?.username || "??").slice(0,2).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="text-xs font-bold">{message.profile?.display_name || message.profile?.username || "member"}<span className="ml-2 font-normal text-[#81958a]">{stamp(message.created_at)}</span></div><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-[#b7c5bc]">{message.body}</p></div>{user && user.id !== message.user_id && <button onClick={() => setReportTarget({type:"message",id:message.id})} title="Report message" className="self-start text-[#62756a] opacity-70 hover:text-amber-300"><ShieldAlert size={14}/></button>}</div>) : <p className="text-sm text-[#81958a]">No transmissions yet. Join the room and start the conversation.</p>}</div>
            {memberships.includes(activeRoom.id) ? <form onSubmit={sendMessage} className="flex gap-2 border-t border-[#24352e] p-4"><span className="py-3 font-mono text-sm text-[#9cff6b]">&gt;</span><input maxLength={2000} value={draft} onChange={(event)=>setDraft(event.target.value)} placeholder="Transmit a message..." className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#53645a]"/><button disabled={busy || !draft.trim()} className="flex items-center gap-2 bg-[#9cff6b] px-4 text-xs font-black tracking-widest text-[#090d0c] disabled:opacity-40"><Send size={13}/> SEND</button></form> : <div className="border-t border-[#24352e] p-4 text-center text-[11px] text-[#81958a]">Join this room to participate in the conversation.</div>}
          </> : <div className="p-8 text-sm text-[#81958a]">No public rooms are available yet.</div>}
        </section>
      </div> : tab === "archive" ? <section className="grid gap-5 lg:grid-cols-[.85fr_1.15fr]">
        <form onSubmit={publishArchive} className="h-fit border border-[#24352e] bg-[#101715]/85 p-5"><div className="mb-4 flex items-center gap-2 text-xs tracking-widest text-[#9cff6b]"><Archive size={15}/> ADD TO THE ARCHIVE</div><label className="mb-2 block text-[10px] tracking-widest text-[#81958a]">ENTRY TITLE</label><input required minLength={3} maxLength={160} value={archiveTitle} onChange={(e)=>setArchiveTitle(e.target.value)} placeholder="A useful thing worth preserving" className="mb-4 w-full border border-[#24352e] bg-[#090d0c] px-3 py-3 text-sm outline-none focus:border-[#9cff6b]"/><label className="mb-2 block text-[10px] tracking-widest text-[#81958a]">ENTRY CONTENT</label><textarea required maxLength={20000} rows={7} value={archiveBody} onChange={(e)=>setArchiveBody(e.target.value)} placeholder="Share a guide, idea, discovery, or piece of knowledge..." className="w-full resize-y border border-[#24352e] bg-[#090d0c] px-3 py-3 text-sm leading-6 outline-none focus:border-[#9cff6b]"/><button disabled={busy} className="mt-4 w-full bg-[#9cff6b] px-4 py-3 text-xs font-black tracking-widest text-[#090d0c] disabled:opacity-40">{user?"PUBLISH ENTRY →":"CONNECT TO PUBLISH →"}</button></form>
        <section className="border border-[#24352e] bg-[#101715]/85"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24352e] px-5 py-4"><div className="flex items-center gap-2 text-xs tracking-widest text-[#9cff6b]"><Archive size={15}/> KNOWLEDGE ARCHIVE</div><span className="text-[10px] text-[#81958a]">{visibleArchive.length} ENTRIES</span></div><div className="border-b border-[#24352e] p-4"><div className="flex items-center gap-2 border border-[#24352e] px-3"><Search size={14} className="text-[#81958a]"/><input value={archiveSearch} onChange={(e)=>setArchiveSearch(e.target.value)} placeholder="Search public entries..." className="w-full bg-transparent py-3 text-sm outline-none"/></div></div><div className="divide-y divide-[#24352e]">{visibleArchive.length ? visibleArchive.map((entry)=><article key={entry.id} className="p-5"><div className="flex items-start justify-between gap-3"><h3 className="font-mono text-sm font-bold text-[#9cff6b]">{entry.title}</h3>{user && user.id !== entry.author_id && <button onClick={()=>setReportTarget({type:"archive",id:entry.id})} title="Report entry" className="text-[#62756a] hover:text-amber-300"><ShieldAlert size={14}/></button>}</div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#b7c5bc]">{entry.body}</p><p className="mt-3 text-[10px] tracking-widest text-[#62756a]">ARCHIVED {new Date(entry.created_at).toLocaleDateString()}</p></article>) : <p className="p-8 text-sm text-[#81958a]">{archiveSearch ? "No matching entries found." : "The archive is quiet. Be the first to preserve something useful."}</p>}</div></section>
      </section> : <section className="border border-[#24352e] bg-[#101715]/85 p-8"><div className="mb-3 flex items-center gap-2 text-[#9cff6b]"><Users size={18}/><span className="text-xs tracking-widest">NETWORK DIRECTORY</span></div><h2 className="text-2xl font-bold">Find your signal.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-[#9aaba1]">PHANTOM's public rooms are open to explore. Join a room to meet its community and take part in live conversations.</p><div className="mt-6 grid gap-3 sm:grid-cols-2">{rooms.map((room)=><button key={room.id} onClick={()=>{setActive(room.id);setTab("rooms");}} className="border border-[#24352e] p-4 text-left hover:border-[#9cff6b]/60"><div className="font-mono text-sm text-[#9cff6b]"># {room.slug}</div><p className="mt-2 text-xs text-[#9aaba1]">{room.description}</p></button>)}</div></section>}

      <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-[#24352e] py-5 text-[10px] tracking-widest text-[#62756a] sm:flex-row"><span>PHANTOM NETWORK // EST. 2026</span><span>BUILT FOR THE CURIOUS. KEPT ALIVE BY THE COMMUNITY.</span><a href="https://github.com/devshieldhq/phantom" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-[#9cff6b]">SOURCE CODE <ArrowUpRight size={12}/></a></footer>
    </div>

    {reportTarget && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-5"><form onSubmit={submitReport} className="w-full max-w-md border border-[#344b3b] bg-[#101715] p-6"><div className="mb-4 flex items-center justify-between"><h2 className="font-mono text-sm tracking-widest text-[#9cff6b]">REPORT CONTENT</h2><button type="button" onClick={()=>setReportTarget(null)} aria-label="Close report"><X size={16}/></button></div><label className="mb-2 block text-xs text-[#9aaba1]">Reason</label><select value={reportReason} onChange={(e)=>setReportReason(e.target.value)} className="mb-4 w-full border border-[#24352e] bg-[#090d0c] p-3 text-sm"><option>Spam</option><option>Harassment</option><option>Hate or abuse</option><option>Dangerous content</option><option>Other</option></select><label className="mb-2 block text-xs text-[#9aaba1]">Details (optional)</label><textarea value={reportDetails} onChange={(e)=>setReportDetails(e.target.value)} maxLength={1000} rows={3} className="w-full border border-[#24352e] bg-[#090d0c] p-3 text-sm outline-none focus:border-[#9cff6b]"/><button disabled={busy} className="mt-4 w-full bg-[#9cff6b] p-3 text-xs font-black tracking-widest text-[#090d0c] disabled:opacity-40">SUBMIT REPORT</button></form></div>}
  </main>;
}
