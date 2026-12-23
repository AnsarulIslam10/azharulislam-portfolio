import { CategoryManager } from "@/components/admin/category-manager";
import { getCategoriesWithCounts } from "@/lib/queries";

export const metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const categories = await getCategoriesWithCounts();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Categories</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
