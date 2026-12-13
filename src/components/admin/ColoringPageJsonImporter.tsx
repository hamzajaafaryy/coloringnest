"use client";

import { useState } from "react";

type CategoryOption = { id: number; name: string };

function getValue(source: Record<string, unknown>, key: string) {
  if (source[key] !== undefined) return source[key];
  const seo = source.seo;
  if (seo && typeof seo === "object" && !Array.isArray(seo)) {
    return (seo as Record<string, unknown>)[key];
  }
  return undefined;
}

export default function ColoringPageJsonImporter({ categories }: { categories: CategoryOption[] }) {
  const [json, setJson] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [faqJson, setFaqJson] = useState("[]");

  function importJson() {
    setError("");
    setMessage("");
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      setError("JSON غير صالح. تأكد أنه object كامل وبلا Markdown fences.");
      return;
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      setError("خاص JSON يكون object واحد.");
      return;
    }

    const data = parsed as Record<string, unknown>;
    const form = document.getElementById("new-coloring-page-form") as HTMLFormElement | null;
    if (!form) {
      setError("ما قدرناش نلقاو الفورم.");
      return;
    }

    const learning = data.learningActivity && typeof data.learningActivity === "object" && !Array.isArray(data.learningActivity)
      ? data.learningActivity as Record<string, unknown> : {};
    const makeItYourOwn = data.makeItYourOwn && typeof data.makeItYourOwn === "object" && !Array.isArray(data.makeItYourOwn)
      ? data.makeItYourOwn as Record<string, unknown> : {};
    const rawTags = getValue(data, "tags");
    const rawKeywords = getValue(data, "keywords");
    const tagValues = [
      ...(Array.isArray(rawTags) ? rawTags : typeof rawTags === "string" ? rawTags.split(",") : []),
      ...(Array.isArray(rawKeywords) ? rawKeywords : []),
      ...(typeof getValue(data, "primaryKeyword") === "string" ? [getValue(data, "primaryKeyword") as string] : []),
    ].map(value => String(value).trim()).filter(Boolean);
    const fields: Record<string, unknown> = {
      title: getValue(data, "title"),
      slug: getValue(data, "slug"),
      altText: getValue(data, "altText"),
      description: getValue(data, "description"),
      svgContent: getValue(data, "svgContent"),
      seoTitle: getValue(data, "seoTitle"),
      seoDescription: getValue(data, "seoDescription"),
      tags: tagValues.length ? [...new Set(tagValues)] : undefined,
      ageRange: getValue(data, "ageRange"),
      difficulty: getValue(data, "difficulty"),
      meetYourColoringPage: getValue(data, "meetYourColoringPage"),
      whatYoullNeed: getValue(data, "whatYoullNeed"),
      funColoringIdeas: getValue(data, "funColoringIdeas"),
      learningActivityTitle: getValue(data, "learningActivityTitle") ?? learning.title,
      learningActivityDescription: getValue(data, "learningActivityDescription") ?? learning.description,
      learningActivityActivity: getValue(data, "learningActivityActivity") ?? learning.activity,
      makeItYourOwnDescription: getValue(data, "makeItYourOwnDescription") ?? makeItYourOwn.description,
      makeItYourOwnChallenge: getValue(data, "makeItYourOwnChallenge") ?? makeItYourOwn.challenge,
      printingTips: getValue(data, "printingTips"),
    };

    let imported = 0;
    for (const [name, value] of Object.entries(fields)) {
      if (value === undefined || value === null || (Array.isArray(value) && !value.length)) continue;
      const control = form.elements.namedItem(name);
      if (!control || !("value" in control)) continue;
      const element = control as unknown as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (Array.isArray(value)) element.value = name === "tags" ? value.map(String).join(", ") : value.map(String).join("\n");
      else if (typeof value === "string" || typeof value === "number") element.value = String(value);
      else continue;
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
      imported++;
    }

    const category = getValue(data, "category");
    const categoryId = getValue(data, "categoryId");
    const categorySelect = form.elements.namedItem("categoryId") as unknown as HTMLSelectElement | null;
    let categoryMissing = false;
    if (categorySelect && (category || categoryId)) {
      const match = categoryId !== undefined
        ? categories.find(item => String(item.id) === String(categoryId))
        : typeof category === "string"
          ? categories.find(item => item.name.trim().toLowerCase() === category.trim().toLowerCase())
          : undefined;
      if (match) {
        categorySelect.value = String(match.id);
        categorySelect.dispatchEvent(new Event("change", { bubbles: true }));
        imported++;
      } else categoryMissing = true;
    }

    if (Array.isArray(data.faqs)) setFaqJson(JSON.stringify(data.faqs));

    const notes = [
      `تم استيراد ${imported} حقل. راجع المعلومات قبل الحفظ.`,
      categoryMissing ? "Category ما تطابقتش مع التصنيفات الموجودة؛ اختارها يدوياً." : "",
      data.imageUrl || data.svgUrl ? "رفع الصور من خانات Image Upload؛ روابط الصور داخل JSON ما كتترفعش تلقائياً." : "",
    ].filter(Boolean);
    setMessage(notes.join(" "));
  }

  return (
    <>
    <input type="hidden" name="faqsJson" value={faqJson} readOnly />
    <section className="space-y-3 rounded-2xl border-2 border-violet-200 bg-violet-50/60 p-5">
      <div>
        <h2 className="text-lg font-black text-violet-950">Import coloring page JSON</h2>
        <p className="mt-1 text-sm text-violet-800">Paste the complete JSON object, then import it to fill the form below. Upload the coloring image and SVG separately using the upload fields.</p>
      </div>
      <textarea
        value={json}
        onChange={event => { setJson(event.target.value); setError(""); setMessage(""); }}
        rows={9}
        spellCheck={false}
        aria-label="Coloring page JSON"
        placeholder="Paste your complete JSON object here…"
        className="w-full rounded-xl border border-violet-200 bg-white p-3 font-mono text-xs"
      />
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm font-semibold text-violet-900">{message}</p>}
      <button type="button" onClick={importJson} disabled={!json.trim()} className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Import JSON into fields</button>
    </section>
    </>
  );
}
