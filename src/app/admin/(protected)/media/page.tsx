import { AdminShell } from "@/components/admin/AdminForm";
import MediaLibrary from "@/components/admin/MediaLibrary";

export default function MediaLibraryPage() {
  return <AdminShell title="Media Library" description="Manage uploaded images, alt text, file details, and safe deletion.">
    <MediaLibrary />
  </AdminShell>;
}
