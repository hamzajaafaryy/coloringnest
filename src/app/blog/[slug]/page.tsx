import { notFound } from "next/navigation";
import Link from "next/link";
import { Clock, User, ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedColoringPages from "@/components/RelatedColoringPages";
import AdPlaceholder from "@/components/AdPlaceholder";
import ArticleContent from "@/components/ArticleContent";
import { getPublishedCardPage } from "@/db/page-cards";
import { getBlogPostBySlugFromDb } from "@/db/queries";
import { constructMetadata, generateBreadcrumbSchema, generateArticleSchema, SITE_CONFIG, buildCanonicalUrl, serializeJsonLd } from "@/lib/seo";
import { extractArticleHeadings } from "@/lib/article-content";

interface BlogPostPageProps { params: Promise<{ slug: string }> }
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlugFromDb(slug);
  if (!post) return constructMetadata({ title: "Article Not Found", noindex: true });
  return constructMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || "",
    path: `/blog/${slug}/`,
    canonicalPath: post.canonicalUrl || undefined,
    image: post.ogImage || post.featuredImage || undefined,
    openGraphTitle: post.ogTitle || undefined,
    openGraphDescription: post.ogDescription || undefined,
    noindex: post.noIndex ?? false,
    type: "article",
  });
}

export default async function BlogPostDetailPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlugFromDb(slug);
  if (!post) notFound();
  const { pages: recommendedPages } = await getPublishedCardPage({ limit: 4 });
  const breadcrumbItems = [{ label: "Blog", href: "/blog/" }, { label: post.title, href: `/blog/${slug}/` }];
  const breadcrumbSchema = generateBreadcrumbSchema(breadcrumbItems);
  const canonical = post.canonicalUrl || buildCanonicalUrl(`/blog/${slug}`);
  const publishedDate = post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined;
  const modifiedDate = post.updatedAt ? new Date(post.updatedAt).toISOString() : publishedDate;
  const imageUrl = new URL(post.featuredImage || post.ogImage || SITE_CONFIG.ogImage, `${SITE_CONFIG.domain}/`).href;
  const articleSchema = generateArticleSchema({
    title: post.title,
    description: post.seoDescription || post.excerpt || "",
    url: canonical,
    datePublished: publishedDate,
    dateModified: modifiedDate,
    authorName: post.author || "CraftColoring Team",
    image: imageUrl,
  });
  const headings = extractArticleHeadings(post.content || "");
  const faqs = post.faqs || [];
  const faqSchema = faqs.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(faq => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  } : null;

  return (
    <main className="min-h-screen bg-[#fffdf8]">
      <article className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}/>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}/>
        {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}/>}
        <div className="mx-auto max-w-4xl"><Breadcrumbs items={breadcrumbItems}/></div>

        <header className="mx-auto max-w-4xl pb-8 pt-7 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
            {post.category && <span className="rounded-full bg-[#fff0bd] px-4 py-2 uppercase tracking-wider text-[#5a4210]">{post.category}</span>}
            {post.readTime && <span className="inline-flex items-center gap-1 rounded-full bg-[#f2ecfa] px-4 py-2 text-[#59398a]"><Clock className="h-3.5 w-3.5"/>{post.readTime}</span>}
          </div>
          <h1 className="mt-6 text-4xl font-black leading-[1.08] tracking-tight text-[#2b2140] sm:text-5xl lg:text-6xl">{post.title}</h1>
          {post.excerpt && <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-[#625973] sm:text-xl">{post.excerpt}</p>}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#756b82]">
            <span className="inline-flex items-center gap-2 font-semibold text-[#514461]"><User className="h-4 w-4 text-[#7549b8]"/>{post.author || "CraftColoring Team"}</span>
            {post.publishedAt && <time dateTime={new Date(post.publishedAt).toISOString()}>{new Date(post.publishedAt).toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}</time>}
          </div>
        </header>

        {post.featuredImage && <figure className="mx-auto mb-10 max-w-5xl overflow-hidden rounded-[2rem] border border-[#2b2140]/10 bg-white p-2 shadow-[0_18px_55px_rgba(43,33,64,.10)]"><img src={post.featuredImage} alt={post.featuredImageAlt || post.title} className="h-auto max-h-[680px] w-full rounded-[1.4rem] object-cover" loading="eager" fetchPriority="high" decoding="async"/><figcaption className="px-3 pb-2 pt-3 text-center text-xs text-[#756b82]">{post.title}</figcaption></figure>}

        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            <AdPlaceholder slotName="Article Top Banner" format="horizontal"/>
            <ArticleContent content={post.content || ""}/>
            {faqs.length>0 && <section className="mt-14 border-t border-[#2b2140]/10 pt-9"><div className="mb-6"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#7549b8]">Quick answers</p><h2 className="mt-2 text-3xl font-black text-[#2b2140]">Frequently Asked Questions</h2></div><div className="space-y-3">{faqs.map((faq,index)=><details key={index} className="group rounded-2xl border border-[#2b2140]/10 bg-white p-5 open:border-[#bda5df] open:bg-[#faf7ff]"><summary className="cursor-pointer list-none pr-7 text-base font-bold text-[#2b2140] marker:hidden">{faq.question}<span className="float-right text-xl text-[#7549b8] group-open:rotate-45">+</span></summary><p className="mt-3 leading-7 text-[#625973]">{faq.answer}</p></details>)}</div></section>}
            {post.tags?.length ? <div className="mt-10 flex flex-wrap gap-2 border-t border-[#2b2140]/10 pt-6">{post.tags.map(tag=><span key={tag} className="rounded-full bg-[#f2ecfa] px-3 py-1.5 text-xs font-semibold text-[#59398a]">#{tag.replace(/\\s+/g,"")}</span>)}</div> : null}
          </div>

          <aside className="space-y-5">
            {headings.length>1 && <nav aria-label="Table of contents" className="sticky top-6 rounded-2xl border border-[#2b2140]/10 bg-white p-5 shadow-sm"><div className="flex items-center gap-2 text-sm font-black text-[#2b2140]"><BookOpen className="h-4 w-4 text-[#7549b8]"/> In this article</div><ol className="mt-4 space-y-3 border-l-2 border-[#eee5f8] pl-4">{headings.map((heading,index)=><li key={index} className={heading.level===3?"pl-3":""}><a href={`#${heading.id}`} className="text-sm leading-6 text-[#625973] transition hover:text-[#7549b8]">{heading.text}</a></li>)}</ol></nav>}
            <div className="rounded-2xl bg-[#f5efff] p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#7549b8]"><Sparkles className="h-5 w-5"/></span><h2 className="mt-4 text-lg font-black text-[#2b2140]">Keep the creativity going</h2><p className="mt-2 text-sm leading-6 text-[#625973]">Find a new favorite page to print, color, and enjoy together.</p><Link href="/coloring-pages/" className="mt-4 inline-flex rounded-full bg-[#59398a] px-4 py-2.5 text-xs font-bold text-white">Browse coloring pages</Link></div>
          </aside>
        </div>

        <div className="mx-auto mt-12 max-w-6xl"><RelatedColoringPages pages={recommendedPages} title="Keep the Creativity Going"/></div>
        <div className="mx-auto mt-9 max-w-6xl border-t border-dashed border-[#2b2140]/20 pt-6"><Link href="/blog/" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#59398a] hover:underline"><ArrowLeft className="h-4 w-4"/>Back to all articles</Link></div>
      </article>
    </main>
  );
}
