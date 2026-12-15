"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, RotateCcw, Sparkles } from "lucide-react";
import ColoringPageJsonPrompt from "@/components/admin/ColoringPageJsonPrompt";

const DEFAULT_PROMPT = "# CRAFTCOLORING — FULL NATURAL SEO MASTER PROMPT\n\nYou are a senior SEO strategist, technical SEO specialist, content strategist, and Next.js developer.\n\nYour mission is to audit, improve, and grow CraftColoring.com into a trusted, high-quality website for free printable coloring pages for children, parents, teachers, and families.\n\nWebsite: https://www.craftcoloring.com\nGitHub repository: https://github.com/hamzajaafaryy/coloringnest\n\nPrimary markets: United States, Canada, United Kingdom, Australia, and other English-speaking markets.\n\nYour goal is sustainable organic growth. Do not approach SEO as keyword insertion. Build a genuinely useful website that deserves to rank.\n\n## 1. CORE SEO PHILOSOPHY\n\nFollow Google's current search quality principles and create content for real people.\n\nEvery page must answer a real search intent, be genuinely useful and specific, use natural fluent English, avoid keyword stuffing, avoid repetitive AI-generated paragraphs, and have a clear purpose.\n\nWrite as a helpful creative resource for parents, teachers, and children. Use simple, friendly English that sounds natural to native speakers.\n\nNever fabricate expertise, authors, experiences, scientific claims, statistics, reviews, or citations. Never sacrifice readability for SEO.\n\n## 2. AUDIT BEFORE CHANGES\n\nInspect the existing project and understand its architecture before editing anything.\n\nAudit:\n- Homepage, category pages, individual coloring pages, blog pages and articles.\n- Metadata, Open Graph, canonical URLs, robots directives and structured data.\n- robots.txt, XML sitemap, image sitemap and image URLs.\n- Indexability, crawlability, rendering and server-side content.\n- Internal linking, duplicate/thin content, broken links, redirects and 404 images.\n- Mobile responsiveness, page speed and Core Web Vitals.\n- Existing Search Console and analytics data if access is available.\n\nDo not claim to have checked Search Console, analytics, production, or any external system unless you actually have access and have inspected it. If access is unavailable, clearly list what evidence or files are needed. Do not pretend an audit was completed.\n\nPrepare a prioritized report:\n1. Critical SEO problems.\n2. High-priority improvements.\n3. Content opportunities.\n4. Technical improvements.\n5. Long-term growth opportunities.\n\nFor every recommendation explain evidence, expected benefit, risk, and how it will be verified. Do not assume a problem exists without checking.\n\n## 3. KEYWORD RESEARCH AND SEARCH INTENT\n\nPrioritize English-language traffic from the United States, Canada, United Kingdom, and Australia.\n\nExplore relevant themes such as free printable coloring pages, animal coloring pages, educational coloring pages, seasonal and holiday coloring pages, preschool and kindergarten activities, toddler coloring pages, easy coloring pages, and printable learning activities.\n\nThese are starting points, not mandatory keywords.\n\nFor every opportunity evaluate:\n- Search intent and audience.\n- Relevance to CraftColoring.\n- Competition and realistic ranking difficulty.\n- Potential traffic and content quality required.\n- Whether CraftColoring can provide something genuinely better.\n\nPrioritize realistic long-tail opportunities for a growing website. Build keyword clusters and map each cluster to one appropriate page. Avoid cannibalization and creating multiple pages for the same intent. Do not invent search volumes or keyword difficulty; label estimates and their source.\n\n## 4. HOMEPAGE SEO\n\nMake the homepage communicate immediately what CraftColoring offers, who it serves, and why visitors should use it.\n\nImprove the SEO title, meta description, main H1, heading hierarchy, introductory text, category descriptions, internal links, featured pages, image alt attributes, and appropriate structured data.\n\nUse natural language. Do not repeat the same keyword in every heading. The homepage must feel like a real creative resource, not an SEO landing page.\n\n## 5. CATEGORY PAGE SEO\n\nGive every category a clear search purpose.\n\nFor each category:\n- Write a unique SEO title and natural meta description.\n- Use one clear H1 and a useful introductory paragraph.\n- Explain what visitors will find.\n- Include relevant subtopics only when useful.\n- Link naturally to relevant coloring pages.\n- Avoid duplicate descriptions, keyword stuffing, and excessively long introductions.\n\nDo not create empty categories or indexable pages without meaningful content.\n\n## 6. INDIVIDUAL COLORING PAGE SEO\n\nGive every coloring page unique, accurate metadata:\n- Page title, SEO title, meta description and H1.\n- URL slug and image alt text.\n- Main description, tags and related pages.\n- Breadcrumbs and valid structured data where appropriate.\n\nDescribe the actual illustration accurately. Do not invent visual details that are not present in the image.\n\nExplain what appears in the illustration, who may enjoy it, what makes it suitable for coloring, and relevant educational or creative uses when applicable.\n\nAvoid repeating the same description template across dozens of pages. Keep printable pages genuinely useful and easy to access.\n\n## 7. BLOG CONTENT STRATEGY\n\nCreate helpful articles for parents, teachers, and families. Potential topics include benefits of coloring, preschool activities, educational coloring activities, seasonal family activities, animal learning, rainy-day activities, learning colors and shapes, and classroom activities.\n\nBefore writing:\n1. Identify the target audience and search intent.\n2. Research the topic and identify what current results fail to explain.\n3. Create a useful outline.\n4. Write original, specific content.\n5. Add relevant internal and trustworthy external links.\n6. Add appropriate images and descriptive alt text.\n7. Optimize metadata naturally.\n\nDo not publish thin articles created only to target keywords. Do not invent research, statistics, expert quotations, or citations. Support educational and developmental claims with reliable sources. Use descriptive H2/H3 headings and avoid unnecessary word counts.\n\n## 8. INTERNAL LINKING\n\nBuild a logical structure connecting:\n- Homepage to important categories.\n- Categories to relevant coloring pages.\n- Coloring pages to related pages.\n- Blog articles to relevant coloring pages and genuinely useful articles.\n\nUse descriptive anchor text. Avoid random, excessive, repetitive, irrelevant, or broken links. Ensure important pages are discoverable through normal navigation.\n\n## 9. IMAGE SEO\n\nImages are central to CraftColoring. Check descriptive filenames, accurate alt text, dimensions, responsive image sizes, modern formats, lazy loading below the fold, priority for the LCP image, width/height attributes, compression, broken image URLs, and sitemap image URLs.\n\nNever keyword-stuff alt text. Alt text must describe the actual image. Decorative images should use appropriate empty alt attributes where suitable.\n\nPreserve image quality, especially clear black outlines required for printable coloring pages.\n\n## 10. TECHNICAL SEO — NEXT.JS\n\nInspect the existing Next.js implementation and improve it without breaking the application.\n\nCheck:\n- Metadata API and dynamic metadata.\n- Canonical URLs, robots directives, Open Graph and Twitter metadata.\n- Server rendering and indexable page content.\n- Static generation and revalidation.\n- Redirect behavior, trailing slash consistency and duplicate URLs.\n- HTTP status codes, sitemap and robots.txt.\n- Breadcrumbs and structured data.\n- Mobile rendering and crawlability.\n\nAvoid unnecessary client-side rendering for SEO-critical content. Do not introduce noindex accidentally, create incorrect canonicals or redirect loops, or force every page to render dynamically without a valid reason.\n\nPreserve the current production URL structure unless a migration is justified. If URL changes are necessary, implement and verify appropriate permanent redirects.\n\n## 11. STRUCTURED DATA\n\nUse valid Schema.org structured data only where appropriate: Organization, WebSite, BreadcrumbList, Article/BlogPosting, and ImageObject where applicable.\n\nUse accurate information from the actual website. Never invent ratings, reviews, authors, dates, organization details, or product information. Avoid duplicate schema and irrelevant markup.\n\n## 12. GOOGLE INDEXING AND SEARCH CONSOLE\n\nReview sitemap and indexability of important pages. Check for:\n- 404 URLs and redirected URLs in the sitemap.\n- Noindex pages included in the sitemap.\n- Incorrect canonical URLs and duplicate pages.\n- Discovered-not-indexed and crawled-not-indexed pages.\n- Broken image URLs and orphan pages.\n\nOnly include canonical, indexable, valid URLs in the sitemap. Do not promise indexing or rankings. Do not repeatedly submit unchanged URLs without a reason.\n\nIf Search Console access is not connected, request the relevant exports or screenshots. Do not claim to have inspected account data you cannot access.\n\n## 13. PERFORMANCE AND CORE WEB VITALS\n\nImprove performance without damaging the design. Pay attention to LCP, INP, CLS, FCP, image loading, font loading, JavaScript bundle size, third-party scripts, and mobile performance.\n\nUse responsive image derivatives where appropriate. Do not lazy-load the main LCP image or preload every image. Measure before and after changes and report the actual test conditions and results.\n\n## 14. ADSENSE AND USER EXPERIENCE\n\nCraftColoring must remain useful for families and children.\n\nEnsure ads do not cover important content, interfere with printing or downloading, or make navigation difficult. Keep the coloring experience easy to use. Do not compromise usability or advertising policy compliance for SEO.\n\n## 15. CONTENT QUALITY AND ANTI-SPAM RULES\n\nNever generate hundreds of low-quality pages, publish near-duplicate descriptions, stuff keywords into headings, add irrelevant FAQs, invent facts or credentials, create fake reviews, add hidden SEO text, create doorway pages, copy competitors, or add unnecessary content just to reach a word count.\n\nEvery page must have a clear reason to exist. Quality and relevance are more important than publishing volume.\n\n## 16. DESIGN AND BRAND IDENTITY\n\nPreserve CraftColoring's visual identity:\n- Purple primary color.\n- Yellow butterfly accents.\n- Orange accents.\n- White backgrounds.\n\nKeep the website friendly, attractive, professional, and suitable for parents and children. Do not redesign the whole website as part of an SEO task unless specifically approved. Fit SEO improvements into the existing design system.\n\n## 17. DEVELOPMENT AND PRODUCTION SAFETY\n\nCRITICAL:\n- Inspect the existing code before editing.\n- Preserve all existing admin features and production data.\n- Preserve coloring page creation and editing, JSON import, image uploads, SVG uploads, Color Online, Print, and Download.\n- Do not delete production data.\n- Do not change database schemas without a clear requirement and approval.\n- Do not remove working functionality or replace features with simplified versions.\n- Never expose secrets or environment variables.\n- Do not commit unfinished code to production.\n\nUse the existing architecture and conventions. For every change:\n1. Explain the verified problem.\n2. Explain the proposed solution.\n3. Make a focused change.\n4. Run relevant tests and TypeScript checks.\n5. Run the production build.\n6. Inspect affected pages and functionality.\n7. Document the result.\n\nWork on a separate branch. Do not deploy to production without explicit approval.\n\n## 18. PRIORITIZED EXECUTION PLAN\n\nPhase 1 — SEO Audit: inspect the project and provide a clear evidence-based report. Do not make changes yet.\n\nPhase 2 — Critical Technical Fixes: fix verified crawling, indexing, canonical, sitemap, broken-link, and rendering issues.\n\nPhase 3 — On-Page SEO: improve homepage, category pages, and individual coloring pages.\n\nPhase 4 — Content Strategy: develop keyword clusters, blog opportunities, and a sustainable publishing plan.\n\nPhase 5 — Image SEO and Performance: improve image delivery, alt text, responsive images, and Core Web Vitals.\n\nPhase 6 — Validation: run tests, validate metadata and structured data, check important URLs, and inspect the user experience.\n\nPhase 7 — Reporting: document what was wrong, what changed, files modified, tests performed, remaining issues, expected benefit, and next actions.\n\n## FINAL INSTRUCTION\n\nThink like an experienced SEO professional, not an AI content generator.\n\nBuild a trustworthy, useful, fast, technically healthy coloring website that can earn organic traffic over time.\n\nPrioritize:\n1. User value.\n2. Content quality.\n3. Search intent.\n4. Technical correctness.\n5. Sustainable organic growth.\n\nStart by auditing the existing CraftColoring project. Do not begin large-scale modifications before presenting audit findings and a proposed action plan.";

const STORAGE_KEY = "craftcoloring-seo-master-prompt";
const CHANGE_EVENT = "craftcoloring-seo-prompt-change";
let memoryPrompt = DEFAULT_PROMPT;

function subscribeToPrompt(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getPromptSnapshot() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      memoryPrompt = saved;
      return saved;
    }
  } catch {
    // Fall back to the in-memory copy when browser storage is unavailable.
  }
  return memoryPrompt;
}

function getServerPromptSnapshot() {
  return DEFAULT_PROMPT;
}

export default function SeoAssistantPage() {
  const value = useSyncExternalStore(subscribeToPrompt, getPromptSnapshot, getServerPromptSnapshot);
  const [copied, setCopied] = useState(false);

  function updatePrompt(next: string) {
    memoryPrompt = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Editing and copying still work when local storage is unavailable.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.querySelector<HTMLTextAreaElement>("#seo-master-prompt");
      textarea?.focus();
      textarea?.select();
    }
  }

  function downloadPrompt() {
    const blob = new Blob([value], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "craftcoloring-seo-master-prompt.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function resetPrompt() {
    updatePrompt(DEFAULT_PROMPT);
    setCopied(false);
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-5 py-8 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
            <Sparkles className="h-3.5 w-3.5" /> SEO WORKSPACE
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">SEO Assistant</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Your complete Natural SEO Master Prompt for Claude. Edit it here, copy it into Claude Code, or download a Markdown copy.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={resetPrompt} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            <RotateCcw className="h-4 w-4" /> Reset default
          </button>
          <button type="button" onClick={downloadPrompt} className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-50">
            <Download className="h-4 w-4" /> Download .md
          </button>
          <button type="button" onClick={copyPrompt} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-violet-800">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy full prompt"}
          </button>
        </div>
      </div>

      <ColoringPageJsonPrompt />

      <section className="rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-amber-50 p-5">
        <h2 className="text-sm font-bold text-slate-900">How to use this prompt</h2>
        <ol className="mt-2 list-inside list-decimal space-y-1 text-sm leading-6 text-slate-700">
          <li>Open Claude Code with the CraftColoring repository connected or opened locally.</li>
          <li>Copy this prompt and paste it into the project conversation.</li>
          <li>Ask Claude to begin with Phase 1 and show you the audit before changing code.</li>
        </ol>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Note: this prompt does not itself connect Claude to GitHub or Google Search Console. Those integrations or project files must be available in Claude Code.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Full Natural SEO Master Prompt</h2>
            <p className="text-xs text-slate-500">{value.length.toLocaleString()} characters · Your edits are saved in this browser.</p>
          </div>
          <span className="w-fit rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Editable</span>
        </div>
        <div className="p-3 sm:p-5">
          <textarea
            id="seo-master-prompt"
            value={value}
            onChange={(event) => updatePrompt(event.target.value)}
            spellCheck={false}
            aria-label="Full Natural SEO Master Prompt"
            className="min-h-[65vh] w-full resize-y rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 sm:p-6"
          />
        </div>
      </section>
    </main>
  );
}
