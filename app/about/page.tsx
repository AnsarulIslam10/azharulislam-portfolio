import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About", description: site.bio };

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 pb-20 pt-12 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">{site.owner}</h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{site.bio}</p>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        {site.name} is a collection of recent work. Browse the feed, filter by category, or search by tag to find something specific.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="brand">
          <a href={`mailto:${site.email}`}><Mail className="h-4 w-4" />Get in touch</a>
        </Button>
        <Button asChild variant="outline"><Link href="/">Browse projects</Link></Button>
      </div>
    </main>
  );
}
