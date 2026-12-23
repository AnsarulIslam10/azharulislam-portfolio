"use client";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButton({ title, url }: { title: string; url: string }) {
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast.error("Couldn't share this project");
    }
  }
  return (
    <Button type="button" variant="outline" onClick={share}>
      <Share2 className="h-4 w-4" />
      Share
    </Button>
  );
}
