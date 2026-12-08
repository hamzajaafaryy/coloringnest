import Link from "next/link";
import { articleHeadingId, parseArticleContent, parseArticleInline } from "@/lib/article-content";

function inline(text: string) {
  return parseArticleInline(text).map((node, index) => {
    switch (node.type) {
      case "link": return node.href.startsWith("/")
        ? <Link key={index} href={node.href} className="font-semibold text-[#59398a] underline underline-offset-4">{node.text}</Link>
        : <a key={index} href={node.href} className="font-semibold text-[#59398a] underline underline-offset-4">{node.text}</a>;
      case "strong": return <strong key={index}>{node.text}</strong>;
      case "em": return <em key={index}>{node.text}</em>;
      case "code": return <code key={index} className="rounded-lg border border-[#2b2140]/15 bg-[#fff3d6] px-2 py-1 text-[0.9em] text-[#2b2140]">{node.text}</code>;
      case "mark": return <span key={index} className="rounded-md bg-[#fff0b8] px-1.5 py-0.5 font-semibold text-[#493515]">{node.text}</span>;
      default: return node.text;
    }
  });
}

export default function ArticleContent({ content }: { content: string }) {
  return <div data-article-content className="cc-content-page max-w-none space-y-6 break-words text-base sm:text-lg">
    {parseArticleContent(content).map((block, index) => {
      if (block.type === "heading") {
        const Heading = `h${block.level}` as "h2" | "h3" | "h4" | "h5" | "h6";
        return <Heading key={index} id={articleHeadingId(block.text)} className={block.level === 2 ? "relative mb-4 mt-12 scroll-mt-24 rounded-2xl border border-[#7549b8]/15 border-l-[6px] border-l-[#7549b8] bg-gradient-to-r from-[#f4edff] via-white to-[#fff8df] px-5 py-4 text-[1.65rem] font-black leading-tight tracking-tight text-[#2b2140] shadow-[0_8px_24px_rgba(89,57,138,.07)] sm:px-6 sm:py-5 sm:text-3xl" : "mb-3 mt-8 scroll-mt-24 flex items-start gap-2 text-xl font-extrabold leading-snug text-[#59398a] sm:text-2xl before:mt-2 before:inline-block before:h-2.5 before:w-2.5 before:shrink-0 before:rounded-full before:bg-[#f2b928] before:shadow-[0_0_0_4px_rgba(242,185,40,.18)]"}>{inline(block.text)}</Heading>;
      }
      if (block.type === "image") {
        const alignment = block.align ?? "center";
        const width = block.width ?? 100;
        const alignmentClass = alignment === "left" ? "mr-auto" : alignment === "right" ? "ml-auto" : "mx-auto";
        const fullWidth = alignment === "full";
        return <figure key={index} className={`my-9 overflow-hidden rounded-3xl border border-[#2b2140]/10 bg-white shadow-[0_12px_36px_rgba(43,33,64,0.08)] ${alignmentClass} ${fullWidth ? "w-full" : ""}`} style={{ width: fullWidth ? "100%" : `${width}%` }}>
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" className="h-auto max-h-[720px] w-full object-contain" />
          {block.caption && <figcaption className="px-4 pt-3 text-center text-sm font-semibold text-[#2b2140]">{block.caption}</figcaption>}
          <p className={`px-4 pb-3 ${block.caption ? "pt-1" : "pt-3"} text-center text-xs text-[#625973]`}>{block.alt}</p>
        </figure>;
      }
      if (block.type === "divider") return <hr key={index} className="my-10 border-0 border-t-2 border-dashed border-[#2b2140]/20"/>;
      if (block.type === "quote") return <blockquote key={index} className="my-7 rounded-r-2xl border-l-4 border-[#f2b928] bg-[#fff7df] px-5 py-4 text-lg font-medium leading-8 text-[#2b2140]">{inline(block.text)}</blockquote>;
      if (block.type === "list") {
        const items = block.items.map((item, itemIndex) => <li key={itemIndex}>{inline(item)}</li>);
        return block.ordered
          ? <ol key={index} start={block.start} className="list-decimal space-y-2 pl-6">{items}</ol>
          : <ul key={index} className="list-disc space-y-2 pl-6">{items}</ul>;
      }
      if (block.type === "code") return <pre key={index} className="overflow-x-auto rounded-xl bg-slate-100 p-4 text-sm"><code>{block.text}</code></pre>;
      return <p key={index} className="text-[1.0rem] leading-8 text-[#514761] sm:text-[1.075rem] sm:leading-[2.05]">{inline(block.text)}</p>;
    })}
  </div>;
}
