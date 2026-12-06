import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { AdminShell } from "@/components/admin/AdminForm";

export const dynamic = "force-dynamic";

export default async function AdminBlog() {
  const rows = await db.select({
    id: blogPosts.id, title: blogPosts.title, slug: blogPosts.slug, isPublished: blogPosts.isPublished,
    publishedAt: blogPosts.publishedAt, category: blogPosts.category, featuredImage: blogPosts.featuredImage,
    readTime: blogPosts.readTime, focusKeyword: blogPosts.focusKeyword, noIndex: blogPosts.noIndex,
  }).from(blogPosts).orderBy(desc(blogPosts.updatedAt), desc(blogPosts.publishedAt));
  const published = rows.filter(row => row.isPublished).length;
  const drafts = rows.length - published;
  return <AdminShell title="Blog Manager" description="Plan, write, optimize, and publish helpful articles for CraftColoring.">
    <div className="mb-7 grid gap-3 sm:grid-cols-3">
      <div className="rounded-2xl border border-violet-100 bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">All articles</p><p className="mt-2 text-3xl font-black text-slate-900">{rows.length}</p></div>
      <div className="rounded-2xl border border-emerald-100 bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Published</p><p className="mt-2 text-3xl font-black text-slate-900">{published}</p></div>
      <div className="rounded-2xl border border-amber-100 bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-amber-700">Drafts</p><p className="mt-2 text-3xl font-black text-slate-900">{drafts}</p></div>
    </div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black text-slate-900">Your articles</h2><p className="mt-1 text-sm text-slate-500">Each article now has a full editor with image placement, heading tools, SEO and social settings.</p></div><Link href="/admin/blog/new/" className="inline-flex items-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-violet-700">+ Create article</Link></div>
    {rows.length ? <div className="space-y-3">{rows.map(row=><div key={row.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"><div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-violet-50 sm:w-32">{row.featuredImage ? <img src={row.featuredImage} alt="" className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-3xl">✏️</div>}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${row.isPublished?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-700"}`}>{row.isPublished?"Published":"Draft"}</span>{row.category && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">{row.category}</span>}{row.noIndex && <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold text-red-700">Noindex</span>}</div><h3 className="mt-2 truncate text-base font-black text-slate-900">{row.title}</h3><p className="mt-1 truncate text-xs text-slate-500">/blog/{row.slug}/ {row.focusKeyword ? "· Focus: "+row.focusKeyword : "· Focus keyword not set"}</p><p className="mt-1 text-xs text-slate-400">{row.readTime || "Reading time not set"}{row.publishedAt ? " · "+row.publishedAt.toLocaleDateString("en-US") : ""}</p></div><div className="flex shrink-0 gap-2"><Link href={`/admin/blog/${row.id}/`} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">Edit</Link>{row.isPublished && <Link target="_blank" href={`/blog/${row.slug}/`} className="rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-bold text-violet-700 hover:bg-violet-100">View ↗</Link>}</div></div>)}</div> : <div className="rounded-2xl border-2 border-dashed border-violet-200 bg-white p-12 text-center"><div className="text-4xl">📝</div><h2 className="mt-4 text-xl font-black text-slate-900">Your first story starts here</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Create an article with an engaging headline, rich content, images, FAQs, and complete SEO metadata.</p><Link href="/admin/blog/new/" className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white">Create your first article</Link></div>}
  </AdminShell>;
}
