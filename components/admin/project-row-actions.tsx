"use client";
import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ExternalLink, Loader2, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteProject, setFeatured, setPublished } from "@/lib/actions/projects";
import type { ActionResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProjectRowActions({ id, slug, title, isPublished, isFeatured }: { id: string; slug: string; title: string; isPublished: boolean; isFeatured: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<ActionResult>, success: string) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error(r.error);
      toast.success(success);
      router.refresh();
    });

  return (
    <div className="flex items-center gap-1">
      {pending && <Loader2 className="mr-1 h-4 w-4 animate-spin text-muted-foreground" aria-label="Working" />}
      <Button variant="ghost" size="icon-sm" disabled={pending} onClick={() => run(() => setFeatured(id, !isFeatured), isFeatured ? "Removed from featured" : "Marked as featured")} aria-label={isFeatured ? "Unfeature" : "Feature"} aria-pressed={isFeatured}>
        <Star className={cn("h-4 w-4", isFeatured && "fill-brand text-brand")} />
      </Button>
      <Button variant="ghost" size="icon-sm" disabled={pending} onClick={() => run(() => setPublished(id, !isPublished), isPublished ? "Moved to drafts" : "Published")} aria-label={isPublished ? "Unpublish" : "Publish"}>
        {isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
      </Button>
      <Button asChild variant="ghost" size="icon-sm"><Link href={`/projects/${slug}`} target="_blank" aria-label="View page"><ExternalLink className="h-4 w-4" /></Link></Button>
      <Button asChild variant="ghost" size="icon-sm"><Link href={`/admin/projects/${id}/edit`} aria-label="Edit"><Pencil className="h-4 w-4" /></Link></Button>
      <ConfirmDialog
        title="Delete this project?"
        description={`“${title}” and its images will be permanently removed. This can't be undone.`}
        onConfirm={() => run(() => deleteProject(id), "Project deleted")}
        trigger={<Button variant="ghost" size="icon-sm" disabled={pending} aria-label="Delete" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>}
      />
    </div>
  );
}
