import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";
import { deleteBlogPost, updateBlogPost } from "@/lib/admin-crud-actions";
import { AdminShell } from "@/components/admin/AdminForm";
import BlogEditor from "@/components/admin/BlogEditor";
import DeleteConfirmButton from "@/components/admin/DeleteConfirmButton";

export const dynamic = "force-dynamic";

export default async function EditBlogPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const postId = Number(id);
  if (!Number.isFinite(postId)) notFound();
  const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  if (!post) notFound();
  const update = updateBlogPost.bind(null, postId);
  const remove = deleteBlogPost.bind(null, postId);
  return <AdminShell title="Edit Blog Article" description={post.title}>
    <div className="mb-5"><Link href="/admin/blog/" className="text-sm font-semibold text-violet-700 hover:underline">← Back to Blog Manager</Link></div>
    <BlogEditor action={update} post={post}/>
    <form action={remove} className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5"><p className="mb-3 text-sm font-semibold text-red-900">Danger zone</p><DeleteConfirmButton label="Delete article" name={post.title}/></form>
  </AdminShell>;
}
