import { ProjectForm } from "@/components/admin/project-form";
import { getAllCategories } from "@/lib/queries";

export const metadata = { title: "New project" };

export default async function NewProjectPage() {
  const categories = await getAllCategories();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">New project</h1>
      <ProjectForm categories={categories} />
    </div>
  );
}
