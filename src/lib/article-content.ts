export type ArticleInline =
  | { type: "text" | "strong" | "em" | "code" | "mark"; text: string }
  | { type: "link"; text: string; href: string };

export type ArticleBlock =
  | { type: "heading"; level: 2 | 3 | 4 | 5 | 6; text: string }
  | { type: "paragraph" | "code" | "quote"; text: string }
  | { type: "image"; alt: string; src: string; caption?: string; align?: "left" | "center" | "right" | "full"; width?: number }
  | { type: "divider" }
  | { type: "list"; ordered: boolean; start: number; items: string[] };

export function safeArticleHref(value: string): string | null {
  if (!value || /[\u0000-\u0020\u007f\\]/.test(value)) return null;
  if (value.startsWith("#")) return value;
  if (value.startsWith("/") && !value.startsWith("//")) {
    const parsed = new URL(value, "https://article.invalid");
    return parsed.origin === "https://article.invalid" ? value : null;
  }
  if (!/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

// Deliberately support a small, non-HTML Markdown subset. Everything is
// rendered as React text, never injected HTML or executable article content.
export function parseArticleInline(text: string): ArticleInline[] {
  const nodes: ArticleInline[] = [];
  const pattern = /\[([^\]\n]+)\]\(([^\s)]+)\)|\*\*([^*\n]+)\*\*|==([^=\n]+)==|\*([^*\n]+)\*|`([^`\n]+)`/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor) nodes.push({ type: "text", text: text.slice(cursor, match.index) });
    if (match[1] !== undefined) {
      const href = safeArticleHref(match[2]);
      nodes.push(href ? { type: "link", text: match[1], href } : { type: "text", text: match[1] });
    } else if (match[3] !== undefined) nodes.push({ type: "strong", text: match[3] });
    else if (match[5] !== undefined) nodes.push({ type: "em", text: match[5] });
    else if (match[6] !== undefined) nodes.push({ type: "code", text: match[6] });
    else if (match[4] !== undefined) nodes.push({ type: "mark", text: match[4] });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) nodes.push({ type: "text", text: text.slice(cursor) });
  return nodes;
}

const heading = /^(#{1,6})\s+(.+)$/;
const listItem = /^\s*(?:([-*+])|(\d+)[.)])\s+(.+)$/;
const imageLine = /^!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)(?:\s+"([^"]*)")?\)$/;
const isBlockStart = (line: string) => heading.test(line) || listItem.test(line) || imageLine.test(line) || line === "---" || line.startsWith(">") || line.startsWith("\`\`\`");

export function parseArticleContent(content: string): ArticleBlock[] {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ArticleBlock[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index++; continue; }
    if (line.startsWith("```")) {
      const text: string[] = [];
      index++;
      while (index < lines.length && !lines[index].trim().startsWith("```")) text.push(lines[index++]);
      if (index < lines.length) index++;
      blocks.push({ type: "code", text: text.join("\n") });
      continue;
    }
    const title = heading.exec(line);
    if (title) {
      blocks.push({ type: "heading", level: Math.max(2, title[1].length) as 2 | 3 | 4 | 5 | 6, text: title[2] });
      index++;
      continue;
    }
    const image = imageLine.exec(line);
    if (image) {
      const src = safeArticleHref(image[2]);
      if (src) {
        const base = { type: "image" as const, alt: image[1] || "Article illustration", src };
        if (image[3]) {
          const metadata = image[3].split("|");
          const align = ["left", "center", "right", "full"].includes(metadata[1]) ? metadata[1] as "left" | "center" | "right" | "full" : "center";
          const widthValue = Number(metadata[2] || 100);
          const width = Number.isFinite(widthValue) ? Math.min(100, Math.max(25, widthValue)) : 100;
          blocks.push({ ...base, caption: metadata[0] || undefined, align, width });
        } else {
          blocks.push(base);
        }
      }
      index++;
      continue;
    }
    if (line === "---") {
      blocks.push({ type: "divider" });
      index++;
      continue;
    }
    if (line.startsWith(">")) {
      blocks.push({ type: "quote", text: line.replace(/^>\s?/, "") });
      index++;
      continue;
    }
    const firstItem = listItem.exec(line);
    if (firstItem) {
      const ordered = Boolean(firstItem[2]);
      const items: string[] = [];
      while (index < lines.length) {
        const item = listItem.exec(lines[index]);
        if (!item || Boolean(item[2]) !== ordered) break;
        items.push(item[3]);
        index++;
      }
      blocks.push({ type: "list", ordered, start: ordered ? Number(firstItem[2]) : 1, items });
      continue;
    }
    const text = [line];
    index++;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index].trim())) text.push(lines[index++].trim());
    blocks.push({ type: "paragraph", text: text.join(" ") });
  }
  return blocks;
}

export function articleHeadingId(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function extractArticleHeadings(content: string) {
  return content.replace(/\\r\\n?/g, "\\n").split("\\n").flatMap(line => {
    const match = /^(#{2,3})\\s+(.+)$/.exec(line.trim());
    return match ? [{ level: match[1].length, text: match[2], id: articleHeadingId(match[2]) }] : [];
  });
}
