"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import ArticleContent from "@/components/ArticleContent";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

type ExistingPost = {
  title?: string | null; slug?: string | null; author?: string | null; category?: string | null;
  readTime?: string | null; featuredImage?: string | null; featuredImageAlt?: string | null; excerpt?: string | null; content?: string | null;
  tags?: string[] | null; seoTitle?: string | null; seoDescription?: string | null;
  focusKeyword?: string | null; secondaryKeywords?: string[] | null; canonicalUrl?: string | null;
  ogTitle?: string | null; ogDescription?: string | null; ogImage?: string | null;
  noIndex?: boolean | null; faqs?: { question: string; answer: string }[] | null; isPublished?: boolean | null;
};
type Props = { action: (formData: FormData) => void | Promise<void>; post?: ExistingPost };

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100";
const labelClass = "mb-2 block text-sm font-semibold text-slate-700";
const panelClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

export default function BlogEditor({ action, post }: Props) {
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post?.slug));
  const [content, setContent] = useState(post?.content ?? "");
  const [featuredImage, setFeaturedImage] = useState(post?.featuredImage ?? "");
  const [ogImage, setOgImage] = useState(post?.ogImage ?? "");
  const [inlineAlt, setInlineAlt] = useState("");
  const [inlineCaption, setInlineCaption] = useState("");
  const [inlineAlign, setInlineAlign] = useState<"left" | "center" | "right" | "full">("center");
  const [inlineWidth, setInlineWidth] = useState(80);
  const [draggedImageLine, setDraggedImageLine] = useState<number | null>(null);
  const [pendingInlineImage, setPendingInlineImage] = useState<{ url: string; alt: string } | null>(null);
  const selectionRef = useRef({ start: 0, end: 0 });
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>(post?.faqs?.length ? post.faqs.map(f => ({ question: f.question, answer: f.answer })) : [{ question: "", answer: "" }]);
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(post?.seoDescription ?? "");
  const [focusKeyword, setFocusKeyword] = useState(post?.focusKeyword ?? "");
  const [secondaryKeywords, setSecondaryKeywords] = useState((post?.secondaryKeywords ?? []).join(", "));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [jsonInput, setJsonInput] = useState("");
  const [jsonMessage, setJsonMessage] = useState("");
  const [jsonError, setJsonError] = useState("");
  const wordCount = useMemo(() => content.trim() ? content.trim().split(/\s+/).length : 0, [content]);
  const headings = useMemo(() => content.split("\n").filter(line => /^#{2,3}\s/.test(line)), [content]);
  const slugify = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  function insert(markup: string, savedRange?: { start: number; end: number }) {
    const el = document.getElementById("blog-content") as HTMLTextAreaElement | null;
    const start = savedRange?.start ?? (el?.selectionStart ?? selectionRef.current.start);
    const end = savedRange?.end ?? (el?.selectionEnd ?? selectionRef.current.end);
    const next = content.slice(0, start) + markup + content.slice(end);
    setContent(next);
    const caret = start + markup.length;
    selectionRef.current = { start: caret, end: caret };
    requestAnimationFrame(() => { if (el) { el.focus(); el.setSelectionRange(caret, caret); } });
  }
  function addInlineImage(url: string) {
    const alt = inlineAlt.trim() || "Illustration for this article";
    setPendingInlineImage({ url, alt });
    setInlineAlt(alt);
  }
  function insertPendingInlineImage(replacePlaceholder = false) {
    if (!pendingInlineImage) return;
    const safeCaption = inlineCaption.trim().replace(/[|"\n\r]/g, " ").replace(/\s+/g, " ");
    const markup = `![${pendingInlineImage.alt.replace(/\]/g, "")}](${pendingInlineImage.url} "${safeCaption}|${inlineAlign}|${inlineAlign === "full" ? 100 : inlineWidth}")`;
    if (replacePlaceholder) {
      const match = /\[IMAGE PLACEHOLDER[^\]]*\]/.exec(content);
      if (!match || match.index === undefined) return;
      const next = content.slice(0, match.index) + markup + content.slice(match.index + match[0].length);
      setContent(next);
      const caret = match.index + markup.length;
      selectionRef.current = { start: caret, end: caret };
    } else {
      insert(markup, selectionRef.current);
    }
    setPendingInlineImage(null);
  }
  function moveInlineImage(fromLine: number, toLine: number) {
    if (fromLine === toLine) return;
    const lines = content.split("\n");
    const imageLineIndexes = [...content.matchAll(/^!\[[^\]]*\]\((https?:\/\/[^\s)]+|\/[^\s)]+)(?:\s+"[^"]*")?\)$/gm)]
      .map(match => content.slice(0, match.index ?? 0).split("\n").length - 1);
    const orderedIndexes = imageLineIndexes.map((index, order) => ({ index, order }));
    const fromOrder = orderedIndexes.findIndex(item => item.index === fromLine - 1);
    const toOrder = orderedIndexes.findIndex(item => item.index === toLine - 1);
    if (fromOrder < 0 || toOrder < 0) return;
    const imageLines = imageLineIndexes.map(index => lines[index]);
    const [moved] = imageLines.splice(fromOrder, 1);
    imageLines.splice(toOrder, 0, moved);
    imageLineIndexes.forEach((index, order) => { lines[index] = imageLines[order]; });
    setContent(lines.join("\n"));
    setDraggedImageLine(null);
  }
  const placeholderCount = (content.match(/\[IMAGE PLACEHOLDER[^\]]*\]/g) || []).length;
  const inlineImages = useMemo(() => [...content.matchAll(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)(?:\s+"([^"]*)")?\)$/gm)].map(match => ({ alt: match[1], url: match[2], metadata: match[3] || "", line: content.slice(0, match.index ?? 0).split("\n").length })), [content]);
  const faqCount = faqs.filter(f => f.question.trim() && f.answer.trim()).length;
  const serializedFaqs = JSON.stringify(faqs.filter(f => f.question.trim() && f.answer.trim()).map(f => ({ question: f.question.trim(), answer: f.answer.trim() })));
  const autoSeoTitle = title ? (title.length <= 60 ? title : title.slice(0, 57).trimEnd() + "...") : "";
  function applyBlogJson() {
    setJsonError(""); setJsonMessage("");
    try {
      if (jsonInput.length > 1024 * 1024) throw new Error("JSON must be 1 MB or smaller.");
      const data = JSON.parse(jsonInput);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("JSON must contain one article object.");
      const requiredText = (value: unknown, label: string) => {
        if (typeof value !== "string" || !value.trim()) throw new Error(`Missing required field: ${label}`);
        return value.trim();
      };
      const articleTitle = requiredText(data.title, "title");
      if (!Array.isArray(data.sections) || data.sections.length === 0) throw new Error("Add at least one section in sections[].");
      const sectionMarkdown = data.sections.map((section: any, index: number) => {
        if (!section || typeof section !== "object" || Array.isArray(section)) throw new Error(`Section ${index + 1} must be an object.`);
        const heading = requiredText(section.heading, `sections[${index}].heading`);
        if (!Array.isArray(section.content)) throw new Error(`Section "${heading}" needs a content array.`);
        const blocks = section.content.map((block: any, blockIndex: number) => {
          if (!block || typeof block !== "object") throw new Error(`Invalid block in section "${heading}" (#${blockIndex + 1}).`);
          if (block.type === "paragraph") return requiredText(block.text, "paragraph.text");
          if (block.type === "heading") {
            const level = Number(block.level ?? 3);
            if (level !== 2 && level !== 3) throw new Error("Section headings must use level 2 or 3.");
            return `${"#".repeat(level)} ${requiredText(block.text, "heading.text")}`;
          }
          if (block.type === "list") {
            if (!Array.isArray(block.items) || !block.items.length || block.items.some((item: unknown) => typeof item !== "string" || !item.trim())) throw new Error("List blocks need non-empty string items.");
            return block.items.map((item: string, itemIndex: number) => block.ordered ? `${itemIndex + 1}. ${item.trim()}` : `- ${item.trim()}`).join("\n");
          }
          if (block.type === "quote") return `> ${requiredText(block.text, "quote.text")}`;
          if (block.type === "divider") return "---";
          if (block.type === "image_placeholder") return `[IMAGE PLACEHOLDER — Add image manually: ${requiredText(block.alt, "image_placeholder.alt")}]`;
          throw new Error(`Unsupported block type in "${heading}": ${String(block.type)}. Use paragraph, heading, list, quote, divider, or image_placeholder.`);
        });
        return `## ${heading}\n\n${blocks.join("\n\n")}`;
      }).join("\n\n");
      if (!data.seo || typeof data.seo !== "object" || Array.isArray(data.seo)) throw new Error("Add an seo object with title, description, and focusKeyword.");
      const seo = data.seo;
      requiredText(seo.title, "seo.title");
      requiredText(seo.description, "seo.description");
      requiredText(seo.focusKeyword, "seo.focusKeyword");
      const faqRows = Array.isArray(data.faqs) ? data.faqs : [];
      if (faqRows.some((faq: any) => !faq || typeof faq.question !== "string" || !faq.question.trim() || typeof faq.answer !== "string" || !faq.answer.trim())) throw new Error("Each FAQ needs a question and an answer.");
      if (data.tags !== undefined && (!Array.isArray(data.tags) || data.tags.some((tag: unknown) => typeof tag !== "string"))) throw new Error("tags must be an array of strings.");
      if (seo.secondaryKeywords !== undefined && (!Array.isArray(seo.secondaryKeywords) || seo.secondaryKeywords.some((word: unknown) => typeof word !== "string"))) throw new Error("seo.secondaryKeywords must be an array of strings.");
      setTitle(articleTitle);
      const nextSlug = typeof data.slug === "string" && data.slug.trim() ? slugify(data.slug) : slugify(articleTitle);
      setSlug(nextSlug); setSlugTouched(true);
      setContent(sectionMarkdown);
      setExcerpt(typeof data.excerpt === "string" ? data.excerpt : "");
      setSeoTitle(typeof seo.title === "string" ? seo.title : "");
      setSeoDescription(typeof seo.description === "string" ? seo.description.slice(0, 160) : "");
      setFocusKeyword(typeof seo.focusKeyword === "string" ? seo.focusKeyword : "");
      setSecondaryKeywords(Array.isArray(seo.secondaryKeywords) ? seo.secondaryKeywords.join(", ") : "");
      setFaqs(faqRows.length ? faqRows.map((faq: any) => ({ question: faq.question.trim(), answer: faq.answer.trim() })) : [{ question: "", answer: "" }]);
      const setField = (name: string, value: string) => {
        const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`);
        if (field) { field.value = value; field.dispatchEvent(new Event("input", { bubbles: true })); field.dispatchEvent(new Event("change", { bubbles: true })); }
      };
      setField("author", typeof data.author === "string" ? data.author : "CraftColoring Team");
      setField("category", typeof data.category === "string" ? data.category : "");
      setField("readTime", typeof data.readTime === "string" ? data.readTime : `${Math.max(1, Math.ceil(sectionMarkdown.split(/\s+/).filter(Boolean).length / 220))} min read`);
      setField("tags", Array.isArray(data.tags) ? data.tags.join(", ") : "");
      setField("canonicalUrl", typeof seo.canonicalUrl === "string" ? seo.canonicalUrl : "");
      setField("ogTitle", typeof seo.ogTitle === "string" ? seo.ogTitle : "");
      setField("ogDescription", typeof seo.ogDescription === "string" ? seo.ogDescription : "");
      const noIndex = document.querySelector<HTMLInputElement>('[name="noIndex"]');
      if (noIndex) noIndex.checked = seo.noIndex === true;
      setJsonMessage(`Imported ${data.sections.length} sections and ${faqRows.length} FAQs.${typeof seo.description === "string" && seo.description.length > 160 ? " SEO description was shortened to 160 characters." : ""} Add your images manually in the image fields and article body, then review before saving.`);
      setActiveTab("write");
    } catch (error) {
      setJsonError(error instanceof Error ? error.message : "Could not import this JSON.");
    }
  }
  const blogMasterPrompt = `You are an expert editorial writer for CraftColoring, a website offering printable coloring pages and creative activities. Create one complete, original, helpful blog article in clear natural American English. Return ONLY one valid JSON object, with no Markdown fences or commentary. Do not invent research, statistics, expert quotes, product features, or unsupported claims. Use accurate, practical information and avoid keyword stuffing. Organize the article into meaningful sections. Every section must contain structured content blocks. Do NOT generate image URLs, image filenames, featured images, OG images, or image markdown URLs. Where an image would genuinely help, add an image_placeholder block with descriptive alt text so the site editor can upload and place the image manually. Required shape: { "title": "Article H1", "slug": "lowercase-url-slug", "author": "CraftColoring Team", "category": "Relevant blog category", "excerpt": "120-180 character summary", "readTime": "5 min read", "tags": ["tag one", "tag two"], "sections": [ { "id": "intro", "heading": "Introduction", "content": [ { "type": "paragraph", "text": "..." } ] }, { "id": "section-two", "heading": "Useful section heading", "content": [ { "type": "paragraph", "text": "..." }, { "type": "heading", "level": 3, "text": "Subheading" }, { "type": "list", "ordered": false, "items": ["...", "..."] }, { "type": "quote", "text": "..." }, { "type": "image_placeholder", "alt": "Describe the exact image to add manually" }, { "type": "divider" } ] } ], "seo": { "title": "SEO title under 60 characters", "description": "Compelling meta description around 140-160 characters", "focusKeyword": "primary keyword", "secondaryKeywords": ["related keyword", "question keyword"], "canonicalUrl": "", "ogTitle": "", "ogDescription": "", "noIndex": false }, "faqs": [ { "question": "Useful reader question?", "answer": "Accurate concise answer." } ] }. Use only these content block types: paragraph, heading (level 2 or 3), list (ordered boolean and items array), quote, divider, image_placeholder (alt). Include 5-8 substantial sections, a helpful introduction and conclusion, and 3-5 genuinely useful FAQs. Keep all article text in the sections array. Never include image URLs because all images are added manually in the admin editor.`;
  return (
    <form action={action} onSubmit={event => { if (content.includes("[IMAGE PLACEHOLDER —")) { event.preventDefault(); setJsonMessage("Replace or remove every IMAGE PLACEHOLDER marker before saving. Upload images manually at those positions."); setActiveTab("write"); } }} className="space-y-6">
      <details className={panelClass}>
        <summary className="cursor-pointer list-none text-base font-bold text-violet-800"><span className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100">✦</span>Optional: Import an article using AI (JSON)<span className="ml-2 text-xs font-medium text-slate-500">Advanced</span></summary>
        <div className="pt-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">00 · JSON article import</p><h2 className="mt-1 text-xl font-black text-slate-900">Build the whole article from one JSON</h2><p className="mt-1 text-sm text-slate-500">Like Coloring Pages Content Studio: generate one structured JSON object, validate it, then import all sections and SEO fields at once.</p></div><button type="button" onClick={() => { void navigator.clipboard.writeText(blogMasterPrompt).then(() => setJsonMessage("Blog master prompt copied.")).catch(() => setJsonMessage("Clipboard unavailable — copy the prompt from the details below.")); }} className="rounded-xl bg-violet-100 px-4 py-2.5 text-sm font-bold text-violet-800">Copy Blog Master Prompt</button></div>
        <details className="mb-4"><summary className="cursor-pointer text-sm font-bold text-violet-700">View / copy the complete blog JSON prompt</summary><textarea readOnly aria-label="Blog JSON master prompt" value={blogMasterPrompt} rows={12} className={inputClass+" mt-3 font-mono text-xs"}/></details>
        <label className="block text-sm font-bold text-slate-700">Upload JSON file<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>1024*1024){setJsonError("JSON file must be 1 MB or smaller.");return;}try{setJsonInput(await file.text());setJsonError("");setJsonMessage("JSON loaded. Click Import JSON to validate and fill the editor.");}catch{setJsonError("Could not read this JSON file. Paste its contents instead.");}}} className="mt-2 block w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"/></label>
        <label className="mt-4 block text-sm font-bold text-slate-700">Paste article JSON<textarea value={jsonInput} onChange={e=>{setJsonInput(e.target.value);setJsonError("");setJsonMessage("");}} rows={12} spellCheck={false} placeholder='Paste one complete JSON object here…' className={inputClass+" mt-2 font-mono text-xs"}/></label>
        {jsonError && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{jsonError}</p>}
        {jsonMessage && <p role="status" className="mt-3 rounded-xl bg-violet-50 p-3 text-sm font-semibold text-violet-900">{jsonMessage}</p>}
        <button type="button" onClick={applyBlogJson} disabled={!jsonInput.trim()} className="mt-3 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-40">Validate & Import JSON</button>
        <p className="mt-3 text-xs leading-5 text-slate-500">Images are deliberately excluded from JSON. The import creates visible [IMAGE PLACEHOLDER] markers where needed; upload and insert each image manually. Featured and social images remain manual too. Import never publishes automatically.</p>
        </div>
      </details>

      <section className={panelClass}>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">01 · Article basics</p><h2 className="mt-1 text-xl font-black text-slate-900">Give your article a strong start</h2></div>
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">Content</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label><span className={labelClass}>Article title (H1) *</span><input className={inputClass} name="title" required value={title} onChange={e=>{setTitle(e.target.value);if(!slugTouched)setSlug(slugify(e.target.value));}} placeholder="A clear, engaging headline"/></label>
          <label><span className={labelClass}>URL slug</span><input className={inputClass} name="slug" value={slug} onChange={e=>{setSlugTouched(true);setSlug(slugify(e.target.value));}} placeholder="your-article-url"/><span className="mt-1 block text-xs text-slate-500">/blog/{slug || "your-article-url"}/</span></label>
          <label><span className={labelClass}>Author</span><input className={inputClass} name="author" defaultValue={post?.author ?? "CraftColoring Team"}/></label>
          <label><span className={labelClass}>Category</span><input className={inputClass} name="category" defaultValue={post?.category ?? ""} placeholder="Parenting & Kids Activities"/></label>
          <label><span className={labelClass}>Estimated reading time</span><input className={inputClass} name="readTime" defaultValue={post?.readTime ?? ""} placeholder="7 min read"/></label>
          <label><span className={labelClass}>Tags (comma separated)</span><input className={inputClass} name="tags" defaultValue={post?.tags?.join(", ") ?? ""} placeholder="toddlers, coloring activities, preschool"/></label>
        </div>
        <label className="mt-5 block"><span className={labelClass}>Short excerpt</span><textarea className={inputClass} name="excerpt" rows={3} value={excerpt} onChange={e=>setExcerpt(e.target.value)} placeholder="A compelling summary for blog cards and search previews."/></label>
        <div className="mt-2 flex justify-end text-xs text-slate-500">{excerpt.length} characters · Aim for 120–180</div>
      </section>

      <section className={panelClass}>
        <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">02 · Images & visual storytelling</p><h2 className="mt-1 text-xl font-black text-slate-900">Choose the images readers will see</h2></div>
        <div className="grid gap-6 md:grid-cols-2">
          <div><ImageUploadField label="Featured / hero image" name="featuredImage" slugField="slug" defaultValue={featuredImage} onUploaded={setFeaturedImage}/><label className="mt-3 block"><span className={labelClass}>Featured image ALT text</span><input className={inputClass} name="featuredImageAlt" required defaultValue={post?.featuredImageAlt ?? ""} placeholder="Describe what the image shows"/></label><p className="mt-2 text-xs text-slate-500">Used on the blog card, article hero, and default social preview. Describe the image naturally for accessibility and image SEO.</p></div>
          <div><ImageUploadField label="Social sharing image (optional)" name="ogImage" slugField="slug" defaultValue={ogImage} onUploaded={setOgImage}/><p className="mt-2 text-xs text-slate-500">Leave empty to use the featured image. A 1200 × 630 image is recommended for link previews.</p></div>
        </div>
      </section>

      <section className={panelClass}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">03 · Article builder</p><h2 className="mt-1 text-xl font-black text-slate-900">Write, structure, and place images</h2></div><div className="flex rounded-xl bg-slate-100 p-1"><button type="button" onClick={()=>setActiveTab("write")} className={`rounded-lg px-3 py-2 text-xs font-bold ${activeTab==="write"?"bg-white text-violet-700 shadow":"text-slate-500"}`}>Write</button><button type="button" onClick={()=>setActiveTab("preview")} className={`rounded-lg px-3 py-2 text-xs font-bold ${activeTab==="preview"?"bg-white text-violet-700 shadow":"text-slate-500"}`}>Structure preview</button></div></div>
        <div className="mb-3 flex flex-wrap gap-2">
          {[["H2","\n\n## New section\n\n"],["H3","\n\n### Subheading\n\n"],["Paragraph","\n\nWrite your paragraph here.\n\n"],["Bold","**bold text**"],["Highlight","==important text=="],["Bullet list","\n- First point\n- Second point\n"],["Numbered list","\n1. First step\n2. Second step\n"],["Link","[Link text](https://example.com)"],["Quote","\n> Helpful tip or quote\n"],["Divider","\n\n---\n\n"]].map(([label,markup])=><button key={label} type="button" onClick={()=>insert(markup)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-violet-300 hover:bg-violet-50">{label}</button>)}
        </div>
        <div className="mb-4 rounded-xl border border-violet-100 bg-violet-50/60 p-4"><p className="text-sm font-bold text-slate-800">Add an image at the exact place you choose</p><p className="mt-1 text-xs text-slate-600">Click inside the article text where the image should appear, upload it, check the preview, then choose Insert here. You can also replace the next JSON placeholder automatically.</p><div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label><span className={labelClass}>Image ALT text</span><input className={inputClass} value={inlineAlt} onChange={e=>setInlineAlt(e.target.value)} placeholder="Describe the image for accessibility and SEO"/></label>
          <ImageUploadField label="Upload inline image" name="inlineImageUpload" slugField="slug" onUploaded={addInlineImage}/>
          <label><span className={labelClass}>Caption (optional)</span><input className={inputClass} value={inlineCaption} onChange={e=>setInlineCaption(e.target.value)} placeholder="Short caption shown below the image"/></label>
          <label><span className={labelClass}>Image position</span><select className={inputClass} value={inlineAlign} onChange={e=>setInlineAlign(e.target.value as "left" | "center" | "right" | "full")}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option><option value="full">Full content width</option></select></label>
          <label className="sm:col-span-2"><span className={labelClass}>Image width: {inlineAlign === "full" ? 100 : inlineWidth}%</span><input type="range" min="25" max="100" step="5" disabled={inlineAlign === "full"} value={inlineWidth} onChange={e=>setInlineWidth(Number(e.target.value))} className="w-full accent-violet-600"/><span className="mt-1 block text-xs text-slate-500">Choose how wide the image appears inside the article. Full width overrides this setting.</span></label>
        </div>{pendingInlineImage && <div className="mt-4 rounded-xl border border-violet-200 bg-white p-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><img src={pendingInlineImage.url} alt={pendingInlineImage.alt} className="h-28 w-40 rounded-lg border border-slate-200 bg-slate-50 object-contain"/><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-900">Image uploaded — ready to insert</p><p className="mt-1 text-xs text-slate-600">{pendingInlineImage.alt}</p><a href={pendingInlineImage.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs text-violet-700 underline">Open uploaded image</a></div></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={()=>insertPendingInlineImage(false)} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold text-white">Insert at selected position</button><button type="button" disabled={placeholderCount===0} onClick={()=>insertPendingInlineImage(true)} className="rounded-lg border border-violet-200 px-4 py-2 text-sm font-bold text-violet-800 disabled:opacity-40">Replace next placeholder ({placeholderCount})</button><button type="button" onClick={()=>setPendingInlineImage(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Cancel</button></div></div>}</div>
        {activeTab==="write" ? <textarea id="blog-content" name="content" value={content} onChange={e=>{setContent(e.target.value);selectionRef.current={start:e.target.selectionStart,end:e.target.selectionEnd};}} onSelect={e=>{selectionRef.current={start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd};}} onClick={e=>{selectionRef.current={start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd};}} onKeyUp={e=>{selectionRef.current={start:e.currentTarget.selectionStart,end:e.currentTarget.selectionEnd};}} rows={24} className={inputClass+" font-mono leading-7"} placeholder={"Start with a helpful introduction...\n\n## Your first section\nWrite useful content here..."} /> : <div className="overflow-hidden rounded-2xl border border-[#2b2140]/10 bg-[#fffdf8] p-3 shadow-sm sm:p-6"><p className="mb-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.16em] text-[#7549b8]"><span className="inline-block h-2 w-2 rounded-full bg-[#f2b928]"/> Live article preview · CraftColoring style</p><div className="mx-auto max-w-4xl rounded-2xl bg-white px-4 py-6 shadow-[0_8px_24px_rgba(43,33,64,.05)] sm:px-8 sm:py-9"><ArticleContent content={content}/></div></div>}
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-500"><span>{wordCount.toLocaleString()} words · {Math.max(1,Math.ceil(wordCount/220))} min estimated read</span><span>{headings.length} headings · {inlineImages.length} images · {placeholderCount} placeholders remaining</span></div>{inlineImages.length>0 && <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3"><p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Images currently in this article</p><div className="space-y-2">{inlineImages.map((image,index)=><div key={`${image.url}-${index}`} draggable onDragStart={() => setDraggedImageLine(image.line)} onDragOver={event => event.preventDefault()} onDrop={() => { if (draggedImageLine !== null) moveInlineImage(draggedImageLine, image.line); }} onDragEnd={() => setDraggedImageLine(null)} className={`flex cursor-grab items-center gap-3 rounded-lg border p-2 transition ${draggedImageLine === image.line ? "border-violet-400 bg-violet-50 opacity-60" : "border-transparent bg-slate-50 hover:border-violet-200"}`}><span aria-hidden="true" className="select-none text-slate-400">⠿</span><img src={image.url} alt={image.alt} className="h-14 w-20 rounded object-contain bg-white"/><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-slate-800">{image.alt}</p><p className="text-[11px] text-slate-500">Line {image.line} · Drag to reorder</p><a href={image.url} target="_blank" rel="noreferrer" className="block truncate text-[11px] text-violet-700 underline">Open image URL</a></div></div>)}</div></div>}
        <p className="mt-2 text-xs text-slate-500">The preview shows how headings, text, links, and images will appear on the published article. Select the insertion position before uploading. HTML is not accepted.</p>
      </section>

      <section className={panelClass}>
        <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">04 · Search engine optimization</p><h2 className="mt-1 text-xl font-black text-slate-900">On-page SEO settings</h2><p className="mt-1 text-sm text-slate-500">These fields control search snippets and help keep every post focused.</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          <label><span className={labelClass}>SEO title</span><input className={inputClass} name="seoTitle" maxLength={70} value={seoTitle} onChange={e=>setSeoTitle(e.target.value)} placeholder={autoSeoTitle || "Search result title"}/><span className={`mt-1 block text-xs ${seoTitle.length>60?"text-amber-700":"text-slate-500"}`}>{seoTitle.length}/60 characters · Recommended 45–60</span></label>
          <label><span className={labelClass}>Focus keyword</span><input className={inputClass} name="focusKeyword" value={focusKeyword} onChange={e=>setFocusKeyword(e.target.value)} placeholder="Main search phrase"/></label>
          <label className="md:col-span-2"><span className={labelClass}>SEO meta description</span><textarea className={inputClass} name="seoDescription" maxLength={160} rows={3} value={seoDescription} onChange={e=>setSeoDescription(e.target.value)} placeholder="Write a clear summary that encourages the right reader to click."/><span className={`mt-1 block text-xs ${seoDescription.length>160?"text-amber-700":"text-slate-500"}`}>{seoDescription.length}/160 characters · Suggested 140–160</span></label>
          <label className="md:col-span-2"><span className={labelClass}>Secondary keywords (comma separated)</span><input className={inputClass} name="secondaryKeywords" value={secondaryKeywords} onChange={e=>setSecondaryKeywords(e.target.value)} placeholder="related phrase 1, related phrase 2, question keyword"/></label>
          <label className="md:col-span-2"><span className={labelClass}>Canonical URL (optional)</span><input className={inputClass} name="canonicalUrl" defaultValue={post?.canonicalUrl ?? ""} placeholder="https://www.craftcoloring.com/blog/your-post/"/><span className="mt-1 block text-xs text-slate-500">Leave blank to use the article&apos;s own canonical URL.</span></label>
        </div>
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Google preview (approximate)</p><p className="mt-2 text-lg font-medium text-[#1a0dab]">{seoTitle || title || "Your article title"}</p><p className="text-xs text-emerald-800">https://www.craftcoloring.com/blog/{slug || "your-post"}/</p><p className="mt-1 text-sm text-slate-600">{seoDescription || excerpt || "Your article description will appear here."}</p></div>
      </section>

      <section className={panelClass}>
        <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">05 · Social sharing & rich results</p><h2 className="mt-1 text-xl font-black text-slate-900">Open Graph, FAQs & indexing</h2></div>
        <div className="grid gap-4 md:grid-cols-2">
          <label><span className={labelClass}>Open Graph title</span><input className={inputClass} name="ogTitle" defaultValue={post?.ogTitle ?? ""} placeholder="Defaults to article title"/></label>
          <label><span className={labelClass}>Open Graph description</span><input className={inputClass} name="ogDescription" defaultValue={post?.ogDescription ?? ""} placeholder="Defaults to SEO description"/></label>
        </div>
        <div className="mt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><span className={labelClass}>Frequently asked questions</span><p className="text-xs text-slate-500">Add each question and answer separately. Incomplete rows are ignored.</p></div><button type="button" onClick={() => setFaqs(rows => [...rows, { question: "", answer: "" }])} className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800">+ Add question</button></div>
          <input type="hidden" name="faqsText" value={serializedFaqs}/>
          <div className="space-y-3">{faqs.map((faq, index) => <div key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold text-slate-600">Question {index + 1}</span><button type="button" onClick={() => setFaqs(rows => rows.length > 1 ? rows.filter((_, i) => i !== index) : [{ question: "", answer: "" }])} className="text-xs font-semibold text-red-600">Remove</button></div>
            <input className={inputClass} value={faq.question} onChange={e => setFaqs(rows => rows.map((row, i) => i === index ? { ...row, question: e.target.value } : row))} placeholder="Write a question readers may ask…"/>
            <textarea className={inputClass + " mt-2"} rows={3} value={faq.answer} onChange={e => setFaqs(rows => rows.map((row, i) => i === index ? { ...row, answer: e.target.value } : row))} placeholder="Write a clear, helpful answer…"/>
          </div>)}</div>
          <p className="mt-2 text-xs text-slate-500">{faqCount} complete FAQ {faqCount === 1 ? "pair" : "pairs"} ready to save.</p>
        </div>
        <label className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"><input type="checkbox" name="noIndex" defaultChecked={post?.noIndex ?? false} className="mt-1 h-4 w-4 rounded border-slate-300"/><span><span className="block text-sm font-bold text-amber-900">Noindex this article</span><span className="mt-1 block text-xs text-amber-800">Only enable for private, duplicate, or intentionally excluded pages. Published SEO articles should normally remain indexable.</span></span></label>
      </section>

      <section className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur">
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" name="isPublished" defaultChecked={post?.isPublished ?? false} className="h-4 w-4 rounded border-slate-300"/> Publish article</label>
        <div className="flex flex-wrap gap-2"><button type="submit" className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700">{post ? "Save article" : "Create article"}</button><Link href="/admin/blog/" className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</Link></div>
      </section>
    </form>
  );
}
