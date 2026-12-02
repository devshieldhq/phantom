"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity, Archive, ArrowLeft, ArrowUpRight, BookOpen, Check,
  ChevronRight, Command, Compass, Hash, MessageSquare, Radio,
  Search, Send, Shield, Sparkles, Terminal, Users, Wifi
} from "lucide-react";

type DemoMessage = { id: number; room: string; author: string; time: string; body: string; self?: boolean };
type DemoEntry = { id: number; title: string; category: string; excerpt: string; date: string; body: string };

const initialMessages: DemoMessage[] = [
  { id: 1, room: "the-lobby", author: "moth.exe", time: "09:41", body: "The old internet had something special. You arrived because you were curious." },
  { id: 2, room: "the-lobby", author: "signal ghost", time: "09:43", body: "No algorithm deciding what I should see. Just people building things." },
  { id: 3, room: "the-lobby", author: "you", time: "09:44", body: "That is exactly the energy we are bringing back.", self: true },
  { id: 4, room: "build-lab", author: "patchwork", time: "10:02", body: "Today's tiny win: shipped a useful tool with zero tracking pixels." },
  { id: 5, room: "build-lab", author: "moth.exe", time: "10:05", body: "Small, intentional software is a kind of rebellion." },
  { id: 6, room: "lost-and-found", author: "archive angel", time: "08:17", body: "Found an old public-domain field manual. Added it to the archive." }
];

const rooms = [
  { id: "the-lobby", name: "The Lobby", slug: "the-lobby", description: "Introductions, ideas, and unexpected connections.", members: 128, icon: "◉" },
  { id: "build-lab", name: "Build Lab", slug: "build-lab", description: "Work in progress. Share what you're making.", members: 64, icon: "⌘" },
  { id: "lost-and-found", name: "Lost & Found", slug: "lost-and-found", description: "Rescue forgotten knowledge and useful links.", members: 42, icon: "⌁" },
  { id: "after-hours", name: "After Hours", slug: "after-hours", description: "Slow conversations for curious minds.", members: 31, icon: "☾" }
];

const entries: DemoEntry[] = [
  { id: 1, title: "The small web field guide", category: "FIELD NOTES", excerpt: "A practical starting point for making a corner of the internet that feels human again.", date: "NOV 28, 2026", body: "Start with a clear purpose. Give people a room for each shared interest. Make it easy to find the best conversations later. Keep the rules visible and the controls understandable. Let members shape the space instead of chasing engagement. A healthy small web is measured by the value people carry away, not the time they spend scrolling." },
  { id: 2, title: "A checklist for owning your data", category: "PRIVACY", excerpt: "Simple habits for keeping your digital life portable, private, and under your control.", date: "NOV 24, 2026", body: "Know what information a service stores. Use a unique password and multi factor authentication. Review connected apps regularly. Download important files in portable formats. Delete accounts you no longer use. Share only what a community needs. Privacy is a habit you can practice one small decision at a time." },
  { id: 3, title: "BBS culture: a short history", category: "HISTORY", excerpt: "Before feeds and infinite scroll, communities gathered one dial up connection at a time.", date: "NOV 19, 2026", body: "Bulletin Board Systems were community spaces people reached through a modem and a phone line. Members posted messages, shared files, played games, and built friendships. Each board had its own culture and local identity. PHANTOM carries that spirit into a modern network with accessible rooms, searchable knowledge, and conversations people choose to join." }
];

export default function DemoPage() {
  const [activeRoom, setActiveRoom] = useState("the-lobby");
  const [tab, setTab] = useState<"rooms" | "archive" | "network">("rooms");
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [joined, setJoined] = useState<string[]>(["the-lobby"]);
  const [search, setSearch] = useState("");
  const [showGuide, setShowGuide] = useState(true);
  const [copied, setCopied] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DemoEntry | null>(null);
  const [savedEntries, setSavedEntries] = useState<number[]>([]);

  const currentRoom = rooms.find((room) => room.id === activeRoom) ?? rooms[0];
  const roomMessages = messages.filter((message) => message.room === activeRoom);
  const filteredEntries = useMemo(() => entries.filter((entry) =>
    (entry.title + " " + entry.excerpt + " " + entry.category).toLowerCase().includes(search.toLowerCase())
  ), [search]);
  const hasJoinedRoom = joined.some((roomId) => roomId !== "the-lobby");
  const hasSentMessage = messages.some((message) => message.self);
  const hasSavedNote = savedEntries.length > 0;

  function sendMessage(event: FormEvent) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !joined.includes(activeRoom)) return;
    setMessages((current) => [...current, {
      id: Date.now(), room: activeRoom, author: "you", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), body, self: true
    }]);
    setDraft("");
  }

  function copyInvite() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText("PHANTOM — The internet never really dies. https://phantom-gkn8.onrender.com/demo");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <main className="min-h-screen bg-[#080d0b] text-[#e8f0e9]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_-15%,rgba(156,255,107,.12),transparent_55%)]" />
      <div className="pointer-events-none fixed inset-0 opacity-[.035]" style={{ backgroundImage: "linear-gradient(rgba(156,255,107,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(156,255,107,.5) 1px,transparent 1px)", backgroundSize: "36px 36px" }} />
      <div className="relative">
        <header className="border-b border-[#24362d] bg-[#080d0b]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 lg:px-8">
            <Link href="/" className="group flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center border border-[#9cff6b]/60 bg-[#9cff6b]/[.06] text-[#9cff6b] shadow-[0_0_28px_rgba(156,255,107,.1)]"><Terminal size={19}/></span>
              <span><span className="block text-lg font-black tracking-[.22em] text-[#a7ff7a]">PHANTOM</span><span className="block text-[9px] tracking-[.25em] text-[#71877a]">A HOME FOR THE CURIOUS</span></span>
            </Link>
            <div className="hidden items-center gap-2 rounded-full border border-[#9cff6b]/20 bg-[#9cff6b]/[.06] px-3 py-2 text-[10px] font-bold tracking-[.18em] text-[#b7ff96] sm:flex"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9cff6b]"/> INTERACTIVE DEMO</div>
            <Link href="/" className="flex items-center gap-2 border border-[#314339] px-3 py-2 text-[10px] font-bold tracking-widest text-[#b9c8bd] transition hover:border-[#9cff6b] hover:text-[#9cff6b]"><ArrowLeft size={13}/> BACK TO PHANTOM</Link>
          </div>
        </header>

        <section className="mx-auto max-w-[1440px] px-5 pb-7 pt-10 lg:px-8 lg:pt-14">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="mb-4 flex items-center gap-2 text-[10px] font-bold tracking-[.28em] text-[#9cff6b]"><span className="h-px w-8 bg-[#9cff6b]"/> WELCOME TO A DIFFERENT KIND OF NETWORK</div>
              <h1 className="text-4xl font-black leading-[1.03] tracking-[-.045em] sm:text-6xl lg:text-7xl">Find your people.<br/><span className="text-[#9cff6b] [text-shadow:0_0_35px_rgba(156,255,107,.22)]">Keep what matters.</span></h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-[#9aada0] sm:text-base">A modern home for focused communities. Talk with people, collect useful knowledge, and build a space worth returning to.</p>
            </div>
            <div className="flex items-center gap-3 border border-[#263a2e] bg-[#0e1712]/80 px-4 py-3">
              <div className="grid h-9 w-9 place-items-center rounded-full border border-[#9cff6b]/30 bg-[#9cff6b]/10 text-[#9cff6b]"><Sparkles size={16}/></div>
              <div><div className="text-[10px] font-bold tracking-widest text-[#dce9df]">GUEST SESSION</div><div className="mt-1 text-[10px] text-[#758a7c]">No account needed</div></div>
            </div>
          </div>
          {showGuide && <div className="mt-8 border border-[#344b3a] bg-[#101b14]/90 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-3"><div className="mt-0.5 text-[#9cff6b]"><Compass size={17}/></div><div><p className="text-xs font-bold tracking-widest text-[#c9f5b8]">YOUR 60 SECOND TOUR</p><p className="mt-1 text-xs leading-5 text-[#8fa294]">Try the three actions that make PHANTOM different. Your progress updates as you explore.</p></div></div><button onClick={() => setShowGuide(false)} className="text-[10px] font-bold tracking-widest text-[#9cff6b] hover:text-white">HIDE GUIDE</button></div>
            <div className="mt-4 grid gap-2 md:grid-cols-3"><button onClick={() => { setActiveRoom("build-lab"); setTab("rooms"); }} className="flex items-center justify-between gap-3 border border-[#2d4434] bg-[#0c1510] p-3 text-left hover:border-[#9cff6b]/60"><span><span className="block text-[9px] font-bold tracking-widest text-[#9cff6b]">01 · COMMUNITY</span><span className="mt-1 block text-xs text-[#dce9df]">Join a focused room</span></span><span className="text-xs text-[#9cff6b]">{hasJoinedRoom ? "✓ DONE" : "EXPLORE"}</span></button><button onClick={() => { setActiveRoom("build-lab"); setTab("rooms"); }} className="flex items-center justify-between gap-3 border border-[#2d4434] bg-[#0c1510] p-3 text-left hover:border-[#9cff6b]/60"><span><span className="block text-[9px] font-bold tracking-widest text-[#9cff6b]">02 · CONVERSATION</span><span className="mt-1 block text-xs text-[#dce9df]">Send a useful message</span></span><span className="text-xs text-[#9cff6b]">{hasSentMessage ? "✓ DONE" : "OPEN CHAT"}</span></button><button onClick={() => { setTab("archive"); setSelectedEntry(entries[0]); }} className="flex items-center justify-between gap-3 border border-[#2d4434] bg-[#0c1510] p-3 text-left hover:border-[#9cff6b]/60"><span><span className="block text-[9px] font-bold tracking-widest text-[#9cff6b]">03 · KNOWLEDGE</span><span className="mt-1 block text-xs text-[#dce9df]">Save a field note</span></span><span className="text-xs text-[#9cff6b]">{hasSavedNote ? "✓ DONE" : "OPEN NOTE"}</span></button></div>
          </div>}
        </section>

        <section className="mx-auto max-w-[1440px] px-5 pb-16 lg:px-8">
          <div className="overflow-hidden rounded-xl border border-[#2a3d31] bg-[#0b120e]/95 shadow-[0_24px_100px_rgba(0,0,0,.45)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25372c] bg-[#101a14] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3"><div className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#ff6c61]"/><i className="h-2.5 w-2.5 rounded-full bg-[#e8c36a]"/><i className="h-2.5 w-2.5 rounded-full bg-[#9cff6b]"/></div><span className="hidden font-mono text-[10px] tracking-widest text-[#789080] sm:inline">PHANTOM COMMUNITY NETWORK</span></div>
              <div className="flex items-center gap-2 text-[9px] font-bold tracking-[.16em] text-[#9cff6b]"><span className="h-1.5 w-1.5 rounded-full bg-[#9cff6b]"/> INTERACTIVE GUEST EXPERIENCE</div>
            </div>
            <div className="grid min-h-[650px] lg:grid-cols-[260px_minmax(0,1fr)]">
              <aside className="border-b border-[#25372c] bg-[#0d1510] lg:border-b-0 lg:border-r">
                <div className="flex items-center justify-between px-5 pb-3 pt-5"><span className="text-[9px] font-bold tracking-[.22em] text-[#708477]">YOUR SPACE</span><Command size={13} className="text-[#52665a]"/></div>
                <div className="px-3 pb-4">
                  <button onClick={() => setTab("rooms")} className={`mb-1 flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-xs transition ${tab === "rooms" ? "bg-[#9cff6b]/[.09] text-[#baff9f]" : "text-[#8da093] hover:bg-white/[.03]"}`}><Hash size={15}/> Rooms <span className="ml-auto text-[9px] text-[#68806f]">04</span></button>
                  <button onClick={() => setTab("archive")} className={`mb-1 flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-xs transition ${tab === "archive" ? "bg-[#9cff6b]/[.09] text-[#baff9f]" : "text-[#8da093] hover:bg-white/[.03]"}`}><Archive size={15}/> Knowledge archive <span className="ml-auto text-[9px] text-[#68806f]">03</span></button>
                  <button onClick={() => setTab("network")} className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-xs transition ${tab === "network" ? "bg-[#9cff6b]/[.09] text-[#baff9f]" : "text-[#8da093] hover:bg-white/[.03]"}`}><Users size={15}/> Network <span className="ml-auto text-[9px] text-[#68806f]">↗</span></button>
                </div>
                <div className="border-t border-[#25372c] px-5 py-4"><div className="mb-3 flex items-center justify-between text-[9px] font-bold tracking-[.2em] text-[#708477]"><span>COMMUNITY ROOMS</span><Radio size={12}/></div>
                  {rooms.map((room) => <button key={room.id} onClick={() => { setActiveRoom(room.id); setTab("rooms"); }} className={`mb-1 flex w-full items-center gap-3 rounded-md px-3 py-3 text-left transition ${activeRoom === room.id && tab === "rooms" ? "border border-[#9cff6b]/20 bg-[#9cff6b]/[.07]" : "border border-transparent hover:bg-white/[.025]"}`}><span className="font-mono text-sm text-[#9cff6b]">{room.icon}</span><span className="min-w-0 flex-1"><span className={`block truncate text-xs ${activeRoom === room.id && tab === "rooms" ? "text-[#d8f6ce]" : "text-[#9aa99e]"}`}>{room.name}</span><span className="mt-1 block text-[9px] text-[#627568]">PUBLIC ROOM</span></span>{joined.includes(room.id) && <span className="h-1.5 w-1.5 rounded-full bg-[#9cff6b]"/>}</button>)}
                </div>
                <div className="border-t border-[#25372c] px-5 py-4"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-full border border-[#9cff6b]/30 bg-[#9cff6b]/10 font-mono text-[10px] text-[#baff9f]">G1</span><div><p className="text-xs font-bold text-[#d7e3d9]">guest 01</p><p className="mt-0.5 text-[9px] tracking-widest text-[#708477]">EXPLORER</p></div><span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#9cff6b]"/></div></div>
              </aside>

              <div className="min-w-0">
                {tab === "rooms" && <div className="flex min-h-[650px] flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25372c] px-5 py-5 sm:px-7"><div><div className="flex items-center gap-2 text-[9px] font-bold tracking-[.2em] text-[#71877a]"><span>COMMUNITY</span><ChevronRight size={11}/><span className="text-[#9cff6b]">{currentRoom.slug.toUpperCase()}</span></div><h2 className="mt-2 text-xl font-bold tracking-tight text-[#e3eee5]">{currentRoom.name}</h2><p className="mt-1 text-xs text-[#7f9485]">{currentRoom.description}</p></div><button onClick={() => setJoined((current) => current.includes(activeRoom) ? current.filter((id) => id !== activeRoom) : [...current, activeRoom])} className={`border px-3 py-2 text-[9px] font-bold tracking-widest transition ${joined.includes(activeRoom) ? "border-[#35483a] text-[#9cac9f] hover:border-rose-400 hover:text-rose-300" : "border-[#9cff6b]/50 bg-[#9cff6b]/[.08] text-[#baff9f] hover:bg-[#9cff6b]/15"}`}>{joined.includes(activeRoom) ? "✓ JOINED" : "+ JOIN CHANNEL"}</button></div>
                  <div className="flex flex-1 flex-col gap-5 p-5 sm:p-7">
                    <div className="flex items-center justify-between"><span className="text-[9px] font-bold tracking-[.2em] text-[#708477]">TRANSMISSIONS / {roomMessages.length.toString().padStart(2, "0")}</span><span className="flex items-center gap-2 text-[9px] text-[#71877a]"><Wifi size={12} className="text-[#9cff6b]"/> SAMPLE CONVERSATION</span></div>
                    <div className="space-y-5">
                      {roomMessages.length ? roomMessages.map((message) => <div key={message.id} className="flex gap-3"><div className={`grid h-8 w-8 shrink-0 place-items-center rounded-md border font-mono text-[10px] ${message.self ? "border-[#9cff6b]/30 bg-[#9cff6b]/10 text-[#baff9f]" : "border-[#2d4033] bg-[#121d16] text-[#91a497]"}`}>{message.author.slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`text-xs font-bold ${message.self ? "text-[#baff9f]" : "text-[#cbd8ce]"}`}>{message.author}</span>{message.self && <span className="rounded bg-[#9cff6b]/10 px-1.5 py-0.5 text-[8px] tracking-widest text-[#9cff6b]">YOU</span>}<span className="text-[9px] text-[#627568]">{message.time}</span></div><p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-[#9eafa2]">{message.body}</p></div></div>) : <div className="rounded-lg border border-dashed border-[#2b3e31] p-8 text-center text-xs text-[#7f9485]">This channel is quiet. Start the signal.</div>}
                    </div>
                    <div className="mt-auto rounded-lg border border-[#293c30] bg-[#0d1711] p-4"><div className="mb-3 flex items-center justify-between text-[9px] tracking-widest text-[#71877a]"><span>QUICK TRANSMISSION</span><span>LOCAL DEMO</span></div><form onSubmit={sendMessage} className="flex items-center gap-3"><input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={240} placeholder={joined.includes(activeRoom) ? "Say something worth remembering..." : "Join this room to take part..."} disabled={!joined.includes(activeRoom)} className="min-w-0 flex-1 bg-transparent text-xs text-[#e1ebe3] outline-none placeholder:text-[#53665a]"/><button aria-label="Send demo message" disabled={!draft.trim() || !joined.includes(activeRoom)} className="grid h-9 w-9 place-items-center rounded-md bg-[#9cff6b] text-[#071008] transition hover:bg-[#c1ffa8] disabled:opacity-30"><Send size={14}/></button></form></div>
                  </div>
                </div>}

                {tab === "archive" && <div className="min-h-[650px] p-5 sm:p-7"><div className="flex items-center gap-2 text-[9px] font-bold tracking-[.2em] text-[#9cff6b]"><BookOpen size={13}/> THE KNOWLEDGE VAULT</div><h2 className="mt-3 text-2xl font-bold">Keep the good stuff.</h2><p className="mt-2 max-w-xl text-xs leading-6 text-[#84998a]">A useful library built by its members. Search a topic and open any note to read, then save the ones you want to revisit.</p><div className="mt-6 flex items-center gap-3 border border-[#293c30] bg-[#0d1711] px-4"><Search size={15} className="text-[#789080]"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search knowledge..." className="w-full bg-transparent py-3.5 text-xs outline-none placeholder:text-[#53665a]"/></div><div className="mt-5 grid gap-3">{filteredEntries.map((entry) => <button type="button" key={entry.id} onClick={() => setSelectedEntry(entry)} className="group w-full border border-[#293c30] bg-[#0e1711] p-5 text-left transition hover:border-[#9cff6b]/50 hover:bg-[#111d15] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#9cff6b]"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-[8px] font-bold tracking-[.2em] text-[#9cff6b]">{entry.category}</span><span className="text-[9px] text-[#627568]">{entry.date}</span></div><h3 className="mt-3 text-base font-bold text-[#dce9df]">{entry.title}</h3><p className="mt-2 text-xs leading-6 text-[#879b8d]">{entry.excerpt}</p><div className="mt-4 flex items-center gap-1 text-[9px] font-bold tracking-widest text-[#9cff6b]">READ FIELD NOTE <ArrowUpRight size={11}/></div></button>)}{filteredEntries.length === 0 && <p className="py-10 text-center text-xs text-[#71877a]">No entries match that search. Try another signal.</p>}</div></div>}

                {tab === "network" && <div className="min-h-[650px] p-5 sm:p-7"><div className="flex items-center gap-2 text-[9px] font-bold tracking-[.2em] text-[#9cff6b]"><Activity size={13}/> NETWORK TOPOLOGY</div><h2 className="mt-3 text-2xl font-bold">Small rooms. Real connections.</h2><p className="mt-2 max-w-xl text-xs leading-6 text-[#84998a]">Explore the channels that make up this little corner of the internet. No feed to beat. No algorithm to please.</p><div className="relative mt-8 overflow-hidden rounded-lg border border-[#293c30] bg-[#0b1510] p-5 sm:p-8"><div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(#53735c 1px,transparent 1px)", backgroundSize: "18px 18px" }}/><div className="relative mx-auto grid max-w-xl grid-cols-2 gap-3 sm:gap-5">{rooms.map((room, index) => <button key={room.id} onClick={() => { setActiveRoom(room.id); setTab("rooms"); }} className={`rounded-lg border p-4 text-left transition hover:-translate-y-1 hover:border-[#9cff6b]/60 ${index === 0 ? "border-[#9cff6b]/40 bg-[#9cff6b]/[.08]" : "border-[#2c4032] bg-[#101b14]/90"}`}><div className="flex items-center justify-between"><span className="font-mono text-lg text-[#9cff6b]">{room.icon}</span><span className="text-[9px] text-[#6f8777]">OPEN SPACE</span></div><h3 className="mt-4 text-sm font-bold text-[#d9e7dc]">{room.name}</h3><p className="mt-1 text-[10px] leading-5 text-[#829688]">{room.description}</p></button>)}</div><div className="relative mt-6 flex items-center justify-center gap-2 text-[9px] tracking-[.2em] text-[#708477]"><span className="h-px w-8 bg-[#344c38]"/> COMMUNITY POWERED <span className="h-px w-8 bg-[#344c38]"/></div></div><div className="mt-5 grid gap-3 sm:grid-cols-3"><div className="border border-[#293c30] p-4"><Users size={15} className="text-[#9cff6b]"/><p className="mt-3 text-xl font-bold">04</p><p className="mt-1 text-[9px] tracking-widest text-[#708477]">PUBLIC ROOMS</p></div><div className="border border-[#293c30] p-4"><BookOpen size={15} className="text-[#9cff6b]"/><p className="mt-3 text-xl font-bold">03</p><p className="mt-1 text-[9px] tracking-widest text-[#708477]">SAMPLE FIELD NOTES</p></div><div className="border border-[#293c30] p-4"><Shield size={15} className="text-[#9cff6b]"/><p className="mt-3 text-xl font-bold">LOCAL</p><p className="mt-1 text-[9px] tracking-widest text-[#708477]">GUEST SESSION</p></div></div></div>}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#25372c] bg-[#0d1510] px-5 py-3 sm:px-6"><div className="flex items-center gap-2 text-[9px] tracking-widest text-[#708477]"><span className="h-1.5 w-1.5 rounded-full bg-[#9cff6b]"/> SESSION ACTIVE <span className="text-[#34483a]">/</span> YOUR CHANGES ARE LOCAL</div><button onClick={copyInvite} className="flex items-center gap-2 text-[9px] font-bold tracking-widest text-[#9cff6b] hover:text-white">{copied ? <Check size={12}/> : <ArrowUpRight size={12}/>} {copied ? "COPIED" : "SHARE PHANTOM"}</button></div>
          </div>
          <p className="mx-auto mt-4 max-w-3xl text-center text-[10px] leading-5 text-[#63786a]">This is a guest preview with sample content. Messages, memberships, and saved notes stay in this browser session. Create an account in the main network to take part in persistent community spaces.</p>
        </section>

        <footer className="relative border-t border-[#223429]"><div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-5 py-6 text-[9px] tracking-[.2em] text-[#63786a] sm:flex-row lg:px-8"><span>PHANTOM COMMUNITY / BUILT TO LAST</span><Link href="/" className="flex items-center gap-1 hover:text-[#9cff6b]">ENTER THE MAIN NETWORK <ArrowUpRight size={11}/></Link></div></footer>
      </div>
      {selectedEntry && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-labelledby="field-note-title" onClick={() => setSelectedEntry(null)}><section className="w-full max-w-2xl border border-[#47624d] bg-[#0c1510] p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()}><div className="flex items-center justify-between gap-4"><span className="text-[10px] font-bold tracking-[.22em] text-[#9cff6b]">{selectedEntry.category}</span><button type="button" onClick={() => setSelectedEntry(null)} className="border border-[#344b3a] px-3 py-2 text-xs text-[#b7c7bb] hover:border-[#9cff6b]">CLOSE</button></div><h2 id="field-note-title" className="mt-5 text-2xl font-black text-[#e3eee5] sm:text-3xl">{selectedEntry.title}</h2><p className="mt-2 text-[10px] tracking-widest text-[#71877a]">FIELD NOTE · {selectedEntry.date}</p><p className="mt-6 whitespace-pre-wrap text-sm leading-8 text-[#b7c7bb]">{selectedEntry.body}</p><div className="mt-8 flex flex-wrap gap-3"><button type="button" onClick={() => setSavedEntries((current) => current.includes(selectedEntry.id) ? current.filter((id) => id !== selectedEntry.id) : [...current, selectedEntry.id])} className="border border-[#9cff6b]/50 px-4 py-3 text-[10px] font-bold tracking-widest text-[#baff9f] hover:bg-[#9cff6b]/10">{savedEntries.includes(selectedEntry.id) ? "SAVED TO YOUR NOTES" : "SAVE THIS NOTE"}</button><button type="button" onClick={() => { setSearch(selectedEntry.category.toLowerCase()); setSelectedEntry(null); }} className="border border-[#344b3a] px-4 py-3 text-[10px] font-bold tracking-widest text-[#b7c7bb] hover:border-[#9cff6b]">FIND RELATED NOTES</button></div></section></div>}
    </main>
  );
}
