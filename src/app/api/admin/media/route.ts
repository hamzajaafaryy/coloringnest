import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts, categories, coloringPages, mediaAssets } from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { coloringImagePaths } from "@/lib/coloring-image-assets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const BUCKET = "coloring-pages";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase Storage is not configured.");
  return { url, key };
}
function publicUrl(path: string) {
  const { url } = config();
  return `${url}/storage/v1/object/public/${BUCKET}/${path}`;
}
async function usageFor(path: string) {
  const url = publicUrl(path);
  const [posts, pages, cats] = await Promise.all([
    db.select({ title: blogPosts.title, slug: blogPosts.slug, featuredImage: blogPosts.featuredImage, ogImage: blogPosts.ogImage, content: blogPosts.content }).from(blogPosts),
    db.select({ title: coloringPages.title, slug: coloringPages.slug, imageUrl: coloringPages.imageUrl, svgUrl: coloringPages.svgUrl }).from(coloringPages),
    db.select({ name: categories.name, slug: categories.slug, imageUrl: categories.imageUrl }).from(categories),
  ]);
  const usedIn = [
    ...posts.filter(x => [x.featuredImage, x.ogImage, x.content].some(v => v?.includes(path) || v?.includes(url))).map(x => ({ type: "Blog article", title: x.title, href: x.slug ? `/blog/${x.slug}/` : undefined })),
    ...pages.filter(x => [x.imageUrl, x.svgUrl].some(v => v?.includes(path) || v?.includes(url))).map(x => ({ type: "Coloring page", title: x.title, href: x.slug ? `/coloring-pages/${x.slug}/` : undefined })),
    ...cats.filter(x => x.imageUrl?.includes(path) || x.imageUrl?.includes(url)).map(x => ({ type: "Category", title: x.name, href: x.slug ? `/coloring-pages/category/${x.slug}/` : undefined })),
  ];
  return usedIn;
}

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const rows = await db.select().from(mediaAssets).orderBy(desc(mediaAssets.createdAt));
    const items = await Promise.all(rows.map(async row => ({ ...row, url: publicUrl(row.objectPath), usedIn: await usageFor(row.objectPath) })));
    return NextResponse.json({ items });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load media." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { id?: number; displayName?: string; altText?: string };
    if (!Number.isSafeInteger(body.id) || !body.id || typeof body.displayName !== "string" || !body.displayName.trim() || typeof body.altText !== "string") {
      return NextResponse.json({ error: "Enter a display name and alt text." }, { status: 400 });
    }
    await db.update(mediaAssets).set({ displayName: body.displayName.trim().slice(0, 180), altText: body.altText.trim().slice(0, 300), updatedAt: new Date() }).where(eq(mediaAssets.id, body.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update media." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json() as { id?: number };
    if (!Number.isSafeInteger(body.id) || !body.id) return NextResponse.json({ error: "Invalid media item." }, { status: 400 });
    const [row] = await db.select().from(mediaAssets).where(eq(mediaAssets.id, body.id)).limit(1);
    if (!row) return NextResponse.json({ error: "Media item not found." }, { status: 404 });
    const usedIn = await usageFor(row.objectPath);
    if (usedIn.length) return NextResponse.json({ error: "This image is still used on the site. Replace it in these locations before deleting.", usedIn }, { status: 409 });
    const { url, key } = config();
    const paths = coloringImagePaths(row.objectPath);
    const response = await fetch(`${url}/storage/v1/object/${BUCKET}`, {
      method: "DELETE",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ prefixes: paths }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Storage could not delete this file. The media record was kept.");
    await db.delete(mediaAssets).where(eq(mediaAssets.id, row.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete media." }, { status: 500 });
  }
}
