import { canonicalCategorySlug } from "@/lib/category-catalog";

export const STUDIO_CATEGORIES = ["Animal", "Anime", "Christmas", "Adults", "Dinosaur", "Easter", "Fantasy & Fairy Tales", "Flower & Garden", "Food & Sweet Treat", "Halloween", "Holiday & Season", "Kindergarten", "Mandala", "Nature & Landscape", "Ocean & Sea Life", "Outer Space", "Preschool & Toddler", "Princess", "Sports", "Unicorn", "Vehicle & Car"];

const APPROVED_CATEGORY_SLUGS = new Set(STUDIO_CATEGORIES.map(canonicalCategorySlug));

export interface StudioSeo {
  title: string; slug: string; seoTitle: string; seoDescription: string;
  description: string; primaryKeyword: string; keywords: string[];
  altText: string; category: string; tags: string[]; ageRange: string;
  difficulty: string; faqs: { question: string; answer: string }[];
  meetYourColoringPage: string;
  whatYoullNeed: string[];
  funColoringIdeas: string[];
  learningActivity: { title: string; description: string; activity: string };
  makeItYourOwn: { description: string; challenge: string };
  printingTips: string[];
}

export const SEO_RULES = [
  { key: "title", label: "Page title", min: 35, max: 75, unit: "chars" },
  { key: "slug", label: "URL slug", min: 15, max: 85, unit: "chars" },
  { key: "seoTitle", label: "SEO title", min: 45, max: 60, unit: "chars" },
  { key: "seoDescription", label: "Meta description / card summary", min: 120, max: 155, unit: "chars" },
  { key: "description", label: "Article", min: 250, max: 350, unit: "words" },
  { key: "primaryKeyword", label: "Primary search phrase", min: 3, max: 7, unit: "words" },
  { key: "keywords", label: "Related search phrases", min: 4, max: 6, unit: "items" },
  { key: "altText", label: "Descriptive image alt text", min: 20, max: 180, unit: "chars" },
  { key: "tags", label: "Tags", min: 4, max: 6, unit: "items" },
  { key: "faqs", label: "Questions", min: 3, max: 3, unit: "items" },
] as const;

export const wordCount = (value: string) => value.trim().split(/\s+/).filter(Boolean).length;
export function fieldCount(value: unknown, unit: "chars" | "words" | "items") {
  if (unit === "items") return Array.isArray(value) ? value.length : 0;
  if (typeof value !== "string") return 0;
  return unit === "words" ? wordCount(value) : value.length;
}

export function validateStudioSeo(value: unknown): { seo: StudioSeo | null; issues: string[] } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { seo: null, issues: ["JSON must be one object."] };
  const input = value as Record<string, unknown>;
  const issues: string[] = [];
  const allowedKeys = new Set([
    "title", "slug", "seoTitle", "seoDescription", "description", "primaryKeyword",
    "keywords", "altText", "category", "tags", "ageRange", "difficulty", "faqs",
    "meetYourColoringPage", "whatYoullNeed", "funColoringIdeas", "learningActivity",
    "makeItYourOwn", "printingTips", "cardDescription",
  ]);
  for (const key of Object.keys(input)) {
    if (!allowedKeys.has(key)) issues.push(`Unrecognized field: ${key}.`);
  }
  const string = (key: string) => typeof input[key] === "string" ? input[key].trim() : "";
  const strings = (key: string) => {
    const items = input[key];
    if (!Array.isArray(items) || items.some(item => typeof item !== "string" || !item.trim() || item.length > 100)) {
      issues.push(`${key} must be an array of non-empty strings (max 100 characters each).`);
      return [];
    }
    return [...new Set(items.map(item => item.trim()))];
  };
  const rawFaqs = Array.isArray(input.faqs) ? input.faqs : [];
  const faqs = rawFaqs.map(item => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return { question: "", answer: "" };
    const row = item as Record<string, unknown>;
    return { question: typeof row.question === "string" ? row.question.trim() : "", answer: typeof row.answer === "string" ? row.answer.trim() : "" };
  });
  const requiredText = (key: string) => {
    if (typeof input[key] !== "string" || !input[key].trim()) {
      issues.push(`${key} must be a non-empty string.`);
      return "";
    }
    return input[key].trim();
  };
  const requiredTextArray = (key: string) => {
    const items = input[key];
    if (!Array.isArray(items) || !items.length || items.some(item => typeof item !== "string" || !item.trim())) {
      issues.push(`${key} must be a non-empty array of non-empty strings.`);
      return [];
    }
    return items.map(item => (item as string).trim());
  };
  const requiredObject = <K extends string>(key: string, keys: readonly K[]) => {
    const value = input[key];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      issues.push(`${key} must be an object with ${keys.join(", ")}.`);
      return Object.fromEntries(keys.map(field => [field, ""])) as Record<K, string>;
    }
    const object = value as Record<string, unknown>;
    const invalidKeys = Object.keys(object).filter(field => !keys.includes(field as K));
    const result = Object.fromEntries(keys.map(field => {
      const fieldValue = object[field];
      if (typeof fieldValue !== "string" || !fieldValue.trim()) {
        issues.push(`${key}.${field} must be a non-empty string.`);
        return [field, ""];
      }
      return [field, fieldValue.trim()];
    })) as Record<K, string>;
    if (invalidKeys.length) issues.push(`${key} contains unrecognized fields: ${invalidKeys.join(", ")}.`);
    return result;
  };
  const seo: StudioSeo = {
    title: string("title"), slug: string("slug"), seoTitle: string("seoTitle"),
    seoDescription: string("seoDescription"), description: string("description"),
    primaryKeyword: string("primaryKeyword"), keywords: strings("keywords"), altText: string("altText"),
    category: string("category"), tags: strings("tags"), ageRange: string("ageRange"),
    difficulty: string("difficulty"), faqs,
    meetYourColoringPage: requiredText("meetYourColoringPage"),
    whatYoullNeed: requiredTextArray("whatYoullNeed"),
    funColoringIdeas: requiredTextArray("funColoringIdeas"),
    learningActivity: requiredObject("learningActivity", ["title", "description", "activity"] as const),
    makeItYourOwn: requiredObject("makeItYourOwn", ["description", "challenge"] as const),
    printingTips: requiredTextArray("printingTips"),
  };
  for (const rule of SEO_RULES) {
    const count = fieldCount(seo[rule.key], rule.unit);
    if (count < rule.min || count > rule.max) issues.push(`${rule.label}: ${count}; expected ${rule.min}–${rule.max} ${rule.unit}.`);
  }
  if (!/Coloring Pages?$/.test(seo.title)) issues.push("Page title must end in Coloring Page or Coloring Pages.");
  if (!seo.seoTitle.endsWith("| CraftColoring")) issues.push("SEO title must end in | CraftColoring.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(seo.slug)) issues.push("Slug must use lowercase words separated by hyphens.");
  if (!APPROVED_CATEGORY_SLUGS.has(canonicalCategorySlug(seo.category))) issues.push("Choose an approved category.");
  if (!["Easy", "Medium", "Hard"].includes(seo.difficulty)) issues.push("Difficulty must be Easy, Medium, or Hard.");
  if (!seo.ageRange || seo.ageRange.length > 50) issues.push("Age range must contain 1–50 characters.");
  if (faqs.some(faq => !faq.question || faq.question.length > 250 || wordCount(faq.answer) < 35 || wordCount(faq.answer) > 70)) issues.push("Each FAQ needs a question (max 250 characters) and an answer of 35–70 words.");
  return { seo, issues };
}
