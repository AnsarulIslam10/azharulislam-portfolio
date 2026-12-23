"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { createCategory, deleteCategory, updateCategory } from "@/lib/actions/categories";
import { categorySchema, type CategoryInput } from "@/lib/validations";
import { slugify } from "@/lib/utils";

type Cat = { id: string; name: string; slug: string; description: string | null; _count: { projects: number } };
const BLANK: CategoryInput = { name: "", slug: "", description: "" };

export function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState<Cat | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const { register, handleSubmit, reset, setValue, setError, formState: { errors } } = useForm<CategoryInput>({ resolver: zodResolver(categorySchema), defaultValues: BLANK });

  function stopEditing() {
    setEditing(null);
    setSlugTouched(false);
    reset(BLANK);
  }

  const onSubmit = handleSubmit((values) =>
    start(async () => {
      const res = editing ? await updateCategory(editing.id, values) : await createCategory(values);
      if (!res.ok) {
        for (const [k, message] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof CategoryInput, { message });
        return void toast.error(res.error);
      }
      toast.success(editing ? "Category updated" : "Category created");
      stopEditing();
      router.refresh();
    }),
  );

  const nameReg = register("name", { onChange: (e) => !slugTouched && !editing && setValue("slug", slugify(e.target.value)) });

  function remove(c: Cat) {
    start(async () => {
      const res = await deleteCategory(c.id);
      if (!res.ok) return void toast.error(res.error);
      toast.success("Category deleted");
      if (editing?.id === c.id) stopEditing();
      router.refresh();
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
      <form onSubmit={onSubmit} noValidate className="h-fit space-y-4 rounded-3xl border bg-card p-5">
        <h2 className="font-semibold">{editing ? "Edit category" : "New category"}</h2>
        <div>
          <Label htmlFor="cat-name">Name *</Label>
          <Input id="cat-name" {...nameReg} maxLength={60} aria-invalid={!!errors.name} />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <Label htmlFor="cat-slug">Slug *</Label>
          <Input id="cat-slug" {...register("slug", { onChange: () => setSlugTouched(true) })} maxLength={80} aria-invalid={!!errors.slug} />
          <FieldError message={errors.slug?.message} />
        </div>
        <div>
          <Label htmlFor="cat-desc">Description</Label>
          <Textarea id="cat-desc" {...register("description")} rows={3} maxLength={300} />
          <FieldError message={errors.description?.message} />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="brand" disabled={pending}>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {editing ? "Save" : "Create"}
          </Button>
          {editing && <Button type="button" variant="ghost" onClick={stopEditing}>Cancel</Button>}
        </div>
      </form>

      <div>
        {categories.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">No categories yet. Create one to start organising projects.</p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">/{c.slug} · {c._count.projects} {c._count.projects === 1 ? "project" : "projects"}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${c.name}`}
                  onClick={() => {
                    setEditing(c);
                    setSlugTouched(true);
                    reset({ name: c.name, slug: c.slug, description: c.description ?? "" });
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <ConfirmDialog
                  title={`Delete “${c.name}”?`}
                  description={c._count.projects ? `${c._count.projects} project(s) will stay but become uncategorised.` : "This category has no projects."}
                  onConfirm={() => remove(c)}
                  trigger={<Button variant="ghost" size="icon-sm" aria-label={`Delete ${c.name}`} disabled={pending} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
