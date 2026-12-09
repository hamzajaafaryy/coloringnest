"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Search, Trash2, Save, RefreshCw, ExternalLink } from "lucide-react";
import { prepareImageFile } from "@/lib/image-upload";

type MediaItem = {
  id: number; objectPath: string; originalName: string; displayName: string; altText: string;
  mimeType: string; sizeBytes: number; width: number | null; height: number | null;
  createdAt: string; url: string; usedIn: { type: string; title: string; href?: string }[];
};
const input = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100";
const bytes = (value: number) => value < 1024 * 1024 ? `${(value / 1024).toFixed(0)} KB` : `${(value / 1024 / 1024).toFixed(2)} MB`;

export default function MediaLibrary() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function load() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store", credentials: "same-origin" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load media library.");
      setItems(data.items || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load media."); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    let active = true;
    fetch("/api/admin/media", { cache: "no-store", credentials: "same-origin" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load media library.");
        return data.items || [];
      })
      .then(data => { if (active) setItems(data); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Could not load media."); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);
  const filtered = useMemo(() => items.filter(item => [item.displayName, item.originalName, item.altText, item.objectPath].join(" ").toLowerCase().includes(query.toLowerCase())), [items, query]);

  async function upload(file?: File) {
    if (!file) return;
    setError(""); setMessage("");
    try {
      if (file.size > 20 * 1024 * 1024) throw new Error("File is too large. Maximum original size is 20 MB.");
      const prepared = await prepareImageFile(file);
      const form = new FormData(); form.append("file", prepared); form.append("kind", "image"); form.append("profile", "general"); form.append("slug", "media-library");
      const response = await fetch("/api/admin/upload", { method: "POST", body: form, credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed.");
      setMessage("Image uploaded. Add its display name and alt text below.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Upload failed."); }
  }
  async function save(item: MediaItem) {
    setError(""); setMessage("");
    const response = await fetch("/api/admin/media", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, displayName: item.displayName, altText: item.altText }), credentials: "same-origin" });
    const data = await response.json();
    if (!response.ok) { setError(data.error || "Could not save image details."); return; }
    setMessage("Image details saved.");
    await load();
  }
  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete “${item.displayName}” permanently from storage?`)) return;
    setError(""); setMessage("");
    const response = await fetch("/api/admin/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }), credentials: "same-origin" });
    const data = await response.json();
    if (!response.ok) {
      const locations = Array.isArray(data.usedIn) ? data.usedIn.map((x: {type:string;title:string}) => `${x.type}: ${x.title}`).join(" · ") : "";
      setError([data.error, locations].filter(Boolean).join(" "));
      return;
    }
    setMessage("Image and its stored file were deleted.");
    await load();
  }
  return <div className="space-y-5">
    <section className="rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-amber-50 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-violet-600">CraftColoring assets</p><h2 className="mt-1 text-2xl font-black text-slate-900">Your image library</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Upload, search, rename, add descriptive alt text, and safely remove images. Files larger than 20 MB are rejected before upload.</p></div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-violet-700"><ImagePlus className="h-4 w-4"/> Upload image<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={e=>{void upload(e.target.files?.[0]);e.currentTarget.value="";}}/></label>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3"><div className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input className={input+" pl-9"} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by file name, display name, or alt text"/></div><button onClick={()=>void load()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-700"><RefreshCw className="h-4 w-4"/> Refresh</button><span className="text-sm text-slate-500">{filtered.length} images</span></div>
    </section>
    {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
    {busy ? <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading your media…</p> : filtered.length ? <div className="grid gap-4 xl:grid-cols-2">{filtered.map(item=><article key={item.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-[116px_minmax(0,1fr)] gap-4 p-4 sm:grid-cols-[150px_minmax(0,1fr)]">
        <a href={item.url} target="_blank" rel="noreferrer" className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-slate-50"><img src={item.url} alt="" className="h-full w-full object-contain"/></a>
        <div className="min-w-0 space-y-2"><div className="flex items-start justify-between gap-2"><p className="break-all text-xs font-semibold text-slate-500">{item.originalName}</p><a href={item.url} target="_blank" rel="noreferrer" aria-label="Open original image" className="text-violet-600"><ExternalLink className="h-4 w-4"/></a></div><p className="text-xs text-slate-400">{bytes(item.sizeBytes)} · {item.width && item.height ? `${item.width} × ${item.height}` : "Dimensions unavailable"} · {item.mimeType}</p><p className="text-xs text-slate-400">Uploaded {new Date(item.createdAt).toLocaleDateString()}</p><label className="block text-xs font-bold text-slate-600">Display name<input className={input+" mt-1"} value={item.displayName} onChange={e=>setItems(current=>current.map(x=>x.id===item.id?{...x,displayName:e.target.value}:x))}/></label><label className="block text-xs font-bold text-slate-600">Alt text<input className={input+" mt-1"} value={item.altText} onChange={e=>setItems(current=>current.map(x=>x.id===item.id?{...x,altText:e.target.value}:x))} placeholder="Describe what is visible in the image"/></label></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3"><div className="text-xs text-slate-500">{item.usedIn.length ? <span className="font-semibold text-amber-700">Used in {item.usedIn.length} place(s) · deletion protected</span> : <span className="font-semibold text-emerald-700">Not currently referenced</span>}</div><div className="flex gap-2"><button onClick={()=>void save(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-bold text-white"><Save className="h-3.5 w-3.5"/> Save</button><button onClick={()=>void remove(item)} disabled={item.usedIn.length>0} title={item.usedIn.length ? "Replace this image wherever it is used before deleting" : "Delete permanently"} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 className="h-3.5 w-3.5"/> Delete</button></div></div>
    </article>)}</div> : <div className="rounded-2xl border-2 border-dashed border-violet-200 bg-white p-12 text-center"><ImagePlus className="mx-auto h-10 w-10 text-violet-400"/><h3 className="mt-3 text-lg font-black text-slate-900">No media found</h3><p className="mt-1 text-sm text-slate-500">Upload your first image or change your search.</p></div>}
  </div>;
}
