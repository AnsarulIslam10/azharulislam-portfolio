"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, NativeSelect, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "@/components/admin/image-uploader";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { TagInput } from "@/components/admin/tag-input";
import { LINK_TYPE_LABELS } from "@/components/projects/link-icon";
import { createProject, updateProject } from "@/lib/actions/projects";
import { LINK_TYPES, projectSchema, type ProjectInput } from "@/lib/validations";
import { slugify } from "@/lib/utils";

const EMPTY: Partial<ProjectInput> = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  gallery: [],
  categoryId: null,
  tags: [],
  technologies: [],
  links: [],
  isFeatured: false,
  isPublished: false,
};

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border bg-card p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      {hint && <p className="mb-4 mt-0.5 text-sm text-muted-foreground">{hint}</p>}
      <div className={hint ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

export function ProjectForm({ categories, projectId, initial }: { categories: { id: string; name: string }[]; projectId?: string; initial?: ProjectInput }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [slugTouched, setSlugTouched] = useState(!!initial);

  const form = useForm<ProjectInput>({ resolver: zodResolver(projectSchema), defaultValues: initial ?? EMPTY });
  const { register, control, handleSubmit, setValue, setError, formState: { errors } } = form;
  const links = useFieldArray({ control, name: "links" });

  const onSubmit = handleSubmit((values) =>
    start(async () => {
      const res = projectId ? await updateProject(projectId, values) : await createProject(values);
      if (!res.ok) {
        for (const [path, message] of Object.entries(res.fieldErrors ?? {})) setError(path as keyof ProjectInput, { message });
        toast.error(res.error);
        return;
      }
      toast.success(projectId ? "Project updated" : "Project created");
      router.push("/admin/projects");
      router.refresh();
    }),
  );

  const titleReg = register("title", {
    onChange: (e) => {
      if (!slugTouched) setValue("slug", slugify(e.target.value), { shouldValidate: form.formState.isSubmitted });
    },
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <Section title="Basics">
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input id="title" {...titleReg} aria-invalid={!!errors.title} maxLength={120} />
            <FieldError message={errors.title?.message} />
          </div>
          <div>
            <Label htmlFor="slug">Slug *</Label>
            <Input id="slug" {...register("slug", { onChange: () => setSlugTouched(true) })} aria-invalid={!!errors.slug} maxLength={140} />
            <p className="mt-1 text-xs text-muted-foreground">Used in the URL: /projects/your-slug</p>
            <FieldError message={errors.slug?.message} />
          </div>
          <div>
            <Label htmlFor="shortDescription">Short description</Label>
            <Textarea id="shortDescription" {...register("shortDescription")} rows={2} maxLength={300} aria-invalid={!!errors.shortDescription} />
            <p className="mt-1 text-xs text-muted-foreground">Shown on the card hover and in search results.</p>
            <FieldError message={errors.shortDescription?.message} />
          </div>
          <div>
            <Label>Full description</Label>
            <Controller control={control} name="description" render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} />} />
            <FieldError message={errors.description?.message} />
          </div>
        </div>
      </Section>

      <Section title="Images" hint="The featured image appears in the feed. Gallery images show on the project page.">
        <div className="space-y-6">
          <div>
            <Label htmlFor="featured">Featured image *</Label>
            <Controller
              control={control}
              name="featuredImage"
              render={({ field }) => (
                <ImageUploader id="featured" value={field.value ? [field.value] : []} onChange={(v) => field.onChange(v[0] ?? undefined)} max={1} invalid={!!errors.featuredImage} />
              )}
            />
            <FieldError message={errors.featuredImage?.message ?? (errors.featuredImage as { url?: { message?: string } } | undefined)?.url?.message} />
          </div>
          <div>
            <Label>Gallery images</Label>
            <Controller control={control} name="gallery" render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} max={20} showAlt />} />
            <FieldError message={errors.gallery?.message} />
          </div>
        </div>
      </Section>

      <Section title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="categoryId">Category</Label>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <NativeSelect id="categoryId" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value || null)}>
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </NativeSelect>
              )}
            />
            <FieldError message={errors.categoryId?.message} />
          </div>
          <div>
            <Label htmlFor="tags">Tags</Label>
            <Controller control={control} name="tags" render={({ field }) => <TagInput id="tags" value={field.value} onChange={field.onChange} placeholder="Type and press Enter" max={15} />} />
            <FieldError message={errors.tags?.message} />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="technologies">Technologies / tools used</Label>
            <Controller control={control} name="technologies" render={({ field }) => <TagInput id="technologies" value={field.value} onChange={field.onChange} placeholder="Figma, React, Blender…" max={20} />} />
            <FieldError message={errors.technologies?.message} />
          </div>
        </div>
      </Section>

      <Section title="External links" hint="Live site, repository, Figma file, case study, demo video…">
        <div className="space-y-3">
          {links.fields.map((f, i) => (
            <div key={f.id} className="grid gap-2 rounded-2xl bg-secondary/50 p-3 sm:grid-cols-[10rem_1fr_1.4fr_auto]">
              <NativeSelect aria-label="Link type" {...register(`links.${i}.type`)}>
                {LINK_TYPES.map((t) => <option key={t} value={t}>{LINK_TYPE_LABELS[t]}</option>)}
              </NativeSelect>
              <div>
                <Input aria-label="Link label" placeholder="Label" {...register(`links.${i}.label`)} aria-invalid={!!errors.links?.[i]?.label} />
                <FieldError message={errors.links?.[i]?.label?.message} />
              </div>
              <div>
                <Input aria-label="Link URL" placeholder="https://" inputMode="url" {...register(`links.${i}.url`)} aria-invalid={!!errors.links?.[i]?.url} />
                <FieldError message={errors.links?.[i]?.url?.message} />
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => links.remove(i)} aria-label="Remove link"><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          <FieldError message={errors.links?.message} />
          <Button type="button" variant="outline" size="sm" disabled={links.fields.length >= 10} onClick={() => links.append({ type: "LIVE", label: "", url: "" })}>
            <Plus className="h-4 w-4" />Add link
          </Button>
        </div>
      </Section>

      <Section title="Visibility">
        <div className="space-y-4">
          <Controller control={control} name="isPublished" render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="isPublished" className="mb-0">Published<span className="block text-xs font-normal text-muted-foreground">Drafts are visible to admins only.</span></Label>
              <Switch id="isPublished" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )} />
          <Controller control={control} name="isFeatured" render={({ field }) => (
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="isFeatured" className="mb-0">Featured<span className="block text-xs font-normal text-muted-foreground">Appears under the “Featured” filter.</span></Label>
              <Switch id="isFeatured" checked={field.value} onCheckedChange={field.onChange} />
            </div>
          )} />
        </div>
      </Section>

      <div className="sticky bottom-4 z-10 flex justify-end gap-2 rounded-full border bg-background/90 p-2 shadow-lg backdrop-blur">
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/projects")} disabled={pending}>Cancel</Button>
        <Button type="submit" variant="brand" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {projectId ? "Save changes" : "Create project"}
        </Button>
      </div>
    </form>
  );
}
