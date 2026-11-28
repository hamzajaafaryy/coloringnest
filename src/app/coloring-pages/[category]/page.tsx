import CategoryCollection from "@/components/CategoryCollection";
import { getPublishedCardPage } from "@/db/page-cards";
import { getCategoryBySlugFromDb } from "@/db/queries";
import { constructMetadata, buildPaginatedCanonicalUrl } from "@/lib/seo";
import { parsePage } from "@/lib/paging";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ category: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const category = await getCategoryBySlugFromDb(slug);
  if (!category) return constructMetadata({ title: "Category Not Found", noindex: true });
  const page = parsePage((await searchParams).page);
  const listing = await getPublishedCardPage({ categorySlug: category.slug, page });
  const categorySeo: Record<string, { title: string; description: string }> = {
    ocean: {
      title: "Free Ocean & Sea Life Coloring Pages",
      description: "Explore free ocean coloring pages with dolphins, sea turtles, whales, and coral reefs. Print a favorite sheet or color online.",
    },
    dinosaurs: {
      title: "Free Dinosaur Coloring Pages for Kids",
      description: "Print free dinosaur coloring pages featuring T-Rex, Triceratops, and long-neck dinosaurs. Choose an easy sheet or color online.",
    },
    christmas: {
      title: "Free Christmas Coloring Pages for Kids",
      description: "Print free Christmas coloring pages with Santa, reindeer, penguins, and gingerbread. Download a festive sheet or color online.",
    },
    food: {
      title: "Free Food Coloring Pages to Print",
      description: "Print free food coloring pages with cupcakes, ice cream, fruit, pizza, and cute treats. Download a sheet or color online with kids.",
    },
  };
  const optimized = categorySeo[category.slug];
  const meta = constructMetadata({
    title: optimized?.title || category.seoTitle || category.name,
    description: optimized?.description || category.seoDescription || category.description || undefined,
    path: `/coloring-pages/${category.slug}/`,
    noindex: category.pageCount === 0,
  });
  return { ...meta, alternates: { canonical: buildPaginatedCanonicalUrl(`/coloring-pages/${category.slug}`, listing.page) } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  return <CategoryCollection slug={category} page={parsePage((await searchParams).page)} />;
}
