import Link from "next/link";
import { createBlogPost } from "@/lib/admin-crud-actions";
import { AdminShell } from "@/components/admin/AdminForm";
import BlogEditor from "@/components/admin/BlogEditor";

export default function NewBlogPost() {
  return <AdminShell title="Create a Blog Article" description="Build a complete, beautifully structured and search-ready CraftColoring article.">
    <div className="mb-5"><Link href="/admin/blog/" className="text-sm font-semibold text-violet-700 hover:underline">← Back to Blog Manager</Link></div>
    <BlogEditor action={createBlogPost}/>
  </AdminShell>;
}
