"use client";

import { useState } from "react";

type CategoryOption = { id: number; name: string };

function readPath(source: Record<string, unknown>, key: string, nested?: string) {
  const value = source[key];
  if (value !== undefined) return value;
  if (nested) {
    const parent = source[nested];
    if (parent && typeof parent === "object" && !Array.isArray(parent)) {
      return (parent as Record<string, unknown>)[key];
    }
  }
  return undefined;
}

export default function ColoringPageJsonImporter({ categories }: { categories: CategoryOption[] }) {
  const [json, setJson] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

    const root = parsed as Record<string, unknown>;
    const data = root.seo && typeof root.seo === "object" && !Array.isArray(root.seo)
      ? root.seo as Record<string, unknown>
      : root;
    const form = document.getElementById("new-coloring-page-form") as HTMLFormElement | null;
    if (!form) {
      setError("ما قدرناش نلقاو الفورم.");
      return;
    }

    const fields: Record<string, unknown> = {
      title: readPath(data, "title"),
      slug: readPath(data, "slug"),
      altText: readPath(data, "altText", "seo"),
      description: readPath(data, "description"),
      imageUrl: readPath(data, "imageUrl"),
      svgUrl: readPath(data, "svgUrl"),
      svgContent: readPath(data, "svgContent"),
      seoTitle: readPath(data, "seoTitle"),
      seoDescription: readPath(data, "seoDescription"),
      tags: readPath(data, "tags"),
      ageRange: readPath(data, "ageRange"),
      difficulty: readPath(data, "difficulty"),
      meetYourColoringPage: readPath(data, "meetYourColoringPage"),
      whatYoullNeed: readPath(data, "whatYoullNeed"),
      funColoringIdeas: readPath(data, "funColoringIdeas"),
      learningActivityTitle: readPath(data, "learningActivityTitle") ?? (data.learningActivity as Record<string, unknown> | undefined)?.title,
      learningActivityDescription: readPath(data, "learningActivityDescription") ?? (data.learningActivity as Record<string, unknown> | undefined)?.description,
      learningActivityActivity: readPath(data, "learningActivityActivity") ?? (data.learningActivity as Record<string, unknown> | undefined)?.activity,
      makeItYourOwnDescription: readPath(data, "makeItYourOwnDescription") ?? (data.makeItYourOwn as Record<string, unknown> | undefined)?.description,
      makeItYourOwnChallenge: readPath(data, "makeItYourOwnChallenge") ?? (data.makeItYourOwn as Record<string, unknown> | undefined)?.challenge,
      printingTips: readPath(data, "printingTips"),
    };

    let imported = 0;
    for (const [name, value] of Object.entries(fields)) {
      if (value === undefined || value === null) continue;
      const control = form.elements.namedItem(name);
      if (!control || !("value" in control)) continue;
      const element = control as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
      if (Array.isArray(value)) element.value = name === "tags" ? value.map(String).join(", ") : value.map(String).join("\n");
      else if (typeof value === "string" || typeof value === "number") element.value = String(value);
      else continue;
      element.dispatchEvent(new Event("input", { bubbles: true }));
      element.dispatchEvent(new Event("change", { bubbles: true }));
      imported++;
    }

    const category = readPath(data, "category");
    const categoryId = readPath(data, "categoryId");
    const categorySelect = form.elements.namedItem("categoryId") as HTMLSelectElement | null;
    if (categorySelect) {
      const match = categoryId !== undefined
        ? categories.find(item => String(item.id) === String(categoryId))
        : typeof category === "string"
          ? categories.find(item => item.name.trim().toLowerCase() === category.trim().toLowerCase())
          : undefined;
      if (match) {
        categorySelect.value = String(match.id);
        categorySelect.dispatchEvent(new Event("change", { bubbles: true }));
        imported++;
      } else if (category || categoryId) {
        setMessage("تم استيراد الحقول، ولكن Category ما تطابقتش مع التصنيفات الموجودة. اختارها يدوياً.");
      }
    }

    if (!message) setMessage(`تم استيراد ${imported} حقل. راجع المعلومات والصور قبل الحفظ.`);
  }

  return (
    <section className="space-y-3 rounded-2xl border-2 border-violet-200 bg-violet-50/60 p-5">
      <div>
        <h2 className="text-lg font-black text-violet-950">Import coloring page JSON</h2>
        <p className="mt-1 text-sm text-violet-800">Paste the JSON generated for this coloring page, then import it to fill the form below. Images can still be uploaded using the image fields.</p>
      </div>
      <textarea
        value={json}
        onChange={event => { setJson(event.target.value); setError(""); setMessage(""); }}
        rows={9}
        spellCheck={false}
        aria-label="Coloring page JSON"
        placeholder={'Paste your complete JSON object here…'}
        className="w-full rounded-xl border border-violet-200 bg-white p-3 font-mono text-xs"
      />
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm font-semibold text-violet-900">{message}</p>}
      <button type="button" onClick={importJson} disabled={!json.trim()} className="rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Import JSON into fields</button>
    </section>
  );
}
