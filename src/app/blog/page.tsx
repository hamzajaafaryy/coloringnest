import Link from "next/link";
import { getAllPublishedBlogPosts } from "@/db/queries";
import { constructMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = constructMetadata({
  title: "Coloring Ideas, Printables & Creative Activities",
  description: "Explore helpful coloring ideas, printable activities, creative inspiration, and simple guides for parents, teachers, and little artists.",
  path: "/blog/",
});

export default async function Blog() {
  const posts = (await getAllPublishedBlogPosts()).filter(post => !post.noIndex);
  const featured = posts[0];
  const remaining = posts.slice(1);
  return (
    <main className="min-h-screen bg-[#fffdf8]">
      <section className="relative overflow-hidden bg-[#f5efff]">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#ffe28a]/60 blur-3xl"/>
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#f6c7df]/60 blur-3xl"/>
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <span className="inline-flex items-center rounded-full border border-[#59398a]/20 bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#59398a]">The CraftColoring Journal</span>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight text-[#2b2140] sm:text-6xl">Little ideas. <span className="text-[#7549b8]">Big creativity.</span></h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#514461] sm:text-lg">Discover playful coloring ideas, printable inspiration, and practical guides made for families, teachers, and curious little artists.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/coloring-pages/" className="rounded-full bg-[#59398a] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-[#472d70]">Explore coloring pages</Link><span className="rounded-full border border-[#2b2140]/15 bg-white/80 px-5 py-3 text-sm font-semibold text-[#514461]">For parents & teachers</span></div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {featured ? <>
          <div className="mb-6 flex items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#7549b8]">Fresh from the journal</p><h2 className="mt-2 text-2xl font-black text-[#2b2140] sm:text-3xl">Featured article</h2></div><span className="hidden text-sm font-medium text-[#756b82] sm:block">{posts.length} {posts.length===1?"article":"articles"}</span></div>
          <Link href={`/blog/${featured.slug}/`} className="group grid overflow-hidden rounded-[2rem] border border-[#2b2140]/10 bg-white shadow-[0_16px_50px_rgba(43,33,64,.08)] transition hover:-translate-y-1 hover:shadow-[0_22px_60px_rgba(43,33,64,.13)] md:grid-cols-[1.1fr_.9fr]">
            <div className="relative min-h-64 overflow-hidden bg-[#f2ecfa] md:min-h-[390px]">{featured.featuredImage ? <img src={featured.featuredImage} alt={featured.featuredImageAlt || featured.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="eager"/> : <div className="flex h-full min-h-64 items-center justify-center text-7xl">✏️</div>}<span className="absolute left-5 top-5 rounded-full bg-[#ffd23f] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#2b2140]">{featured.category || "Featured read"}</span></div>
            <div className="flex flex-col justify-center p-7 sm:p-10"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#7549b8]">Start here</p><h2 className="mt-3 text-3xl font-black leading-tight text-[#2b2140] sm:text-4xl">{featured.title}</h2><p className="mt-4 line-clamp-4 text-base leading-8 text-[#625973]">{featured.excerpt}</p><div className="mt-7 inline-flex items-center gap-2 text-sm font-extrabold text-[#59398a]">Read the article <span aria-hidden>→</span></div></div>
          </Link>
          {remaining.length>0 && <div className="mb-6 mt-14 flex items-end justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#7549b8]">Explore more</p><h2 className="mt-2 text-2xl font-black text-[#2b2140] sm:text-3xl">More ideas to discover</h2></div></div>}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{remaining.map((post,index)=><Link key={post.id} href={`/blog/${post.slug}/`} className="group overflow-hidden rounded-3xl border border-[#2b2140]/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="relative aspect-[16/10] overflow-hidden bg-[#f4effa]">{post.featuredImage ? <img src={post.featuredImage} alt={post.featuredImageAlt || post.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/> : <div className="flex h-full items-center justify-center text-5xl">🎨</div>}<span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#59398a]">{post.category || "Crafting ideas"}</span></div><div className="p-6"><h3 className="text-xl font-black leading-snug text-[#2b2140] group-hover:text-[#7549b8]">{post.title}</h3><p className="mt-3 line-clamp-3 text-sm leading-7 text-[#625973]">{post.excerpt}</p><div className="mt-5 flex items-center justify-between text-xs font-bold text-[#7549b8]"><span>{post.readTime || "Helpful read"}</span><span>Read more →</span></div></div></Link>)}</div>
        </> : <div className="rounded-[2rem] border-2 border-dashed border-[#d9c9ef] bg-white px-6 py-16 text-center"><span className="text-5xl">🌈</span><h2 className="mt-5 text-2xl font-black text-[#2b2140]">Something colorful is on its way!</h2><p className="mx-auto mt-3 max-w-lg leading-7 text-[#625973]">Our journal is getting ready with creative ideas, printable inspiration, and helpful guides for families and teachers.</p><Link href="/coloring-pages/" className="mt-7 inline-flex rounded-full bg-[#59398a] px-6 py-3 text-sm font-bold text-white">Explore free coloring pages</Link></div>}
      </section>
    </main>
  );
}
