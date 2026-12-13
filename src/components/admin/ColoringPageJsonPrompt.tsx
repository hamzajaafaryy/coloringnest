"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

const COLORING_JSON_PROMPT = `# CraftColoring — Coloring Page JSON Generator

You are preparing content for the CraftColoring admin panel. Your output will be pasted directly into:
Admin → Coloring Pages → New Coloring Page → Import coloring page JSON.

## Mandatory output rules
- Return exactly ONE valid JSON object and nothing else.
- Do not add an introduction, explanation, notes, Markdown, or \`\`\`json fences.
- Use double quotes for every JSON key and string.
- No trailing commas, comments, undefined values, or extra text.
- Ensure the JSON parses with JSON.parse().
- Do not invent image URLs, SVG URLs, image files, category IDs, or assets. The user uploads the image and SVG separately in the admin form.
- Do not include imageUrl, svgUrl, svgContent, categoryId, collectionSheets, or any unsupported fields.
- Use the exact category name already present in the project's categories. Inspect the repository's category seed/data if available. If you cannot verify a matching category, set category to an empty string and do not invent one.
- Make the content specific to the actual illustration and the user's supplied subject/image details. Never claim to see an image that was not supplied.

## Exact supported JSON structure
Return these keys only:
{
  "title": "Subject Coloring Page",
  "slug": "subject-coloring-page",
  "category": "Exact existing category name",
  "altText": "Accurate description of the actual coloring illustration, 20–180 characters",
  "description": "Original useful page description. If intended for publishing, write at least 200 words, naturally and without repetition.",
  "meetYourColoringPage": "A short, friendly description of what is visibly shown in the illustration.",
  "whatYoullNeed": ["Crayons", "Colored pencils", "Washable markers"],
  "funColoringIdeas": ["A specific creative coloring idea.", "Another useful idea."],
  "learningActivity": {
    "title": "A short activity title",
    "description": "Explain the learning activity in child-friendly language.",
    "activity": "Give one clear activity children can try."
  },
  "makeItYourOwn": {
    "description": "Explain how children can personalize their finished page.",
    "challenge": "Give one simple creative challenge."
  },
  "printingTips": ["Choose Fit to Page in print settings.", "Check the paper size before printing."],
  "tags": ["subject", "coloring page", "printable coloring", "relevant tag"],
  "ageRange": "4-8",
  "difficulty": "Easy",
  "seoTitle": "Subject Coloring Page | CraftColoring",
  "seoDescription": "A natural, accurate search description between 140 and 160 characters.",
  "faqs": [
    {
      "question": "Is this coloring page free to print?",
      "answer": "Yes. Explain the actual availability accurately."
    }
  ]
}

## Field validation requirements
- title must end with the exact words "Coloring Page".
- slug must be lowercase, use hyphens, and contain only letters, numbers, and hyphens.
- altText must accurately describe the illustration and contain 20–180 characters.
- description should be original, useful, natural English, and at least 200 words for a page intended to be published.
- whatYoullNeed, funColoringIdeas, printingTips, and tags must be JSON arrays of strings, not comma-separated strings.
- learningActivity must contain all three string properties: title, description, activity.
- makeItYourOwn must contain both string properties: description, challenge.
- Include at least four relevant tags.
- seoTitle must be 35–65 characters and end exactly with "| CraftColoring".
- seoDescription must be 140–160 characters.
- faqs must be an array of objects, each with non-empty question and answer strings. Use only accurate, genuinely useful FAQs.
- Do not set publishing status; the admin form controls that separately.
- Keep all copy natural and helpful for parents, teachers, and children in the United States, Canada, the UK, and Australia. Avoid keyword stuffing and unsupported educational/scientific claims.

Before responding, silently validate every key, value type, character limit, required section, and JSON syntax. If information needed for an accurate answer is missing, use a safe empty string where allowed rather than inventing facts. Output the JSON object only.`;

export default function ColoringPageJsonPrompt() {
  const [copied, setCopied] = useState(false);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(COLORING_JSON_PROMPT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-black text-emerald-950">Coloring Page JSON Generator</h2>
          <p className="mt-1 text-sm text-emerald-900">Copy this instruction into Claude whenever you want a coloring page JSON ready for the admin importer.</p>
        </div>
        <button type="button" onClick={copyPrompt} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied!" : "Copy JSON instructions"}
        </button>
      </div>
      <p className="mt-3 text-xs leading-5 text-emerald-800">The format follows the actual Coloring Page JSON importer. Image and SVG files must still be uploaded separately. Always review the generated content before publishing.</p>
    </section>
  );
}
