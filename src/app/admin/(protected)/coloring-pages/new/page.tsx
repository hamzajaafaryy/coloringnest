import CollectionSheetsField from "@/components/admin/CollectionSheetsField";
import ColoringPageJsonImporter from "@/components/admin/ColoringPageJsonImporter";
import Link from "next/link";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { createColoringPage } from "@/lib/admin-crud-actions";
import { AdminShell, Check, Field, Submit, TextArea } from "@/components/admin/AdminForm";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import SeoMetadataFields from "@/components/admin/SeoMetadataFields";

export const dynamic = "force-dynamic";

export default async function NewColoringPage() {
  const categoryRows = await db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(categories.name);

  return (
    <AdminShell title="New Coloring Page" description="Add a page with optimized images and complete SEO metadata.">
      <form id="new-coloring-page-form" action={createColoringPage} className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <ColoringPageJsonImporter categories={categoryRows} />

        <section className="grid gap-5 md:grid-cols-2">
          <Field label="Title" name="title" required placeholder="Unicorn Rainbow Coloring Page" />
          <Field label="Slug" name="slug" placeholder="unicorn-rainbow-coloring-page" />
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Category</span>
            <select name="categoryId" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <option value="">No category</option>
              {categoryRows.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <Field label="Alt text" name="altText" required placeholder="Cute unicorn with a rainbow coloring page" />
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <ImageUploadField label="Coloring image" name="imageUrl" slugField="slug" kind="image" profile="coloring" required />
          <ImageUploadField label="SVG line art" name="svgUrl" slugField="slug" kind="svg" />
        </section>

        <CollectionSheetsField />

        <TextArea label="Description" name="description" rows={5} placeholder="Write useful, original page content for visitors and search engines." />
        <section className="space-y-5 rounded-2xl border-2 border-violet-200 bg-violet-50/60 p-5">
          <div><h2 className="text-lg font-black text-violet-950">✨ Coloring page guide</h2><p className="mt-1 text-sm text-violet-800">Complete all six helpful sections before publishing.</p></div>
          <TextArea label="Meet your coloring page" name="meetYourColoringPage" rows={3} placeholder="Describe the actual picture and its visible details." />
          <TextArea label="What you’ll need — one material per line" name="whatYoullNeed" rows={3} placeholder={"Crayons\nColored pencils\nWashable markers"} />
          <TextArea label="Fun coloring ideas — one idea per line" name="funColoringIdeas" rows={4} placeholder={"Try a bright rainbow palette.\nAdd a colorful background."} />
          <div className="grid gap-4 md:grid-cols-2">
            <TextArea label="Learning activity title" name="learningActivityTitle" rows={2} />
            <TextArea label="Learning activity description" name="learningActivityDescription" rows={3} />
            <TextArea label="Learning activity — Try it" name="learningActivityActivity" rows={3} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <TextArea label="Make it your own — description" name="makeItYourOwnDescription" rows={3} />
            <TextArea label="Make it your own — challenge" name="makeItYourOwnChallenge" rows={3} />
          </div>
          <TextArea label="Printing tips — one tip per line" name="printingTips" rows={4} placeholder={"Choose Fit to Page in print settings.\nCheck the paper size before printing."} />
        </section>

        <TextArea label="SVG content" name="svgContent" rows={8} placeholder="Optional inline SVG markup when the editor needs it." />

        <section className="grid gap-5 md:grid-cols-3">
          <Field label="Tags" name="tags" placeholder="unicorn, rainbow, fantasy" />
          <Field label="Age range" name="ageRange" placeholder="4-8" />
          <Field label="Difficulty" name="difficulty" placeholder="Easy" />
        </section>

        <SeoMetadataFields />

        <div className="flex flex-wrap gap-6">
          <Check label="Published" name="isPublished" />
          <Check label="Featured" name="featured" />
          <Check label="Popular" name="popular" />
        </div>

        <div className="flex items-center gap-3">
          <Submit label="Create page" />
          <Link href="/admin/coloring-pages/" className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700">Cancel</Link>
        </div>
      </form>
    </AdminShell>
  );
}
