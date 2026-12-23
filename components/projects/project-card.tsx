"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectCard as Card } from "@/lib/types";
import { useSaved } from "@/components/projects/use-saved";

export function ProjectCard({ project }: { project: Card }) {
  const [loaded, setLoaded] = useState(false);
  const [saved, toggleSaved] = useSaved(project.id);

  return (
    <motion.article initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }} className="group">
      <div className="relative overflow-hidden rounded-2xl bg-muted" style={{ aspectRatio: `${project.featuredWidth} / ${project.featuredHeight}` }}>
        {!loaded && <div className="absolute inset-0 animate-pulse bg-muted" aria-hidden />}
        <Image
          src={project.featuredImage}
          alt={project.title}
          fill
          sizes="(min-width:1600px) 16vw, (min-width:1280px) 20vw, (min-width:900px) 25vw, (min-width:640px) 33vw, 50vw"
          onLoad={() => setLoaded(true)}
          className={cn("object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.03]", loaded ? "opacity-100" : "opacity-0")}
        />
        <Link href={`/projects/${project.slug}`} aria-label={`Open ${project.title}`} className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <div className="pointer-events-none absolute inset-0 z-20 flex items-end bg-gradient-to-t from-black/65 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
          {project.shortDescription && <p className="line-clamp-3 text-sm leading-snug text-white">{project.shortDescription}</p>}
        </div>
        <button
          type="button"
          onClick={toggleSaved}
          aria-pressed={saved}
          aria-label={saved ? "Remove from saved" : "Save"}
          className={cn(
            "absolute right-2.5 top-2.5 z-30 grid h-9 w-9 place-items-center rounded-full bg-card/95 shadow-sm transition-all hover:scale-105 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            saved ? "opacity-100 text-brand" : "opacity-0 group-hover:opacity-100 max-md:opacity-100",
          )}
        >
          <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
        </button>
      </div>
      <div className="px-1 pb-1 pt-2">
        <h3 className="truncate text-sm font-medium">{project.title}</h3>
        {project.category && <p className="truncate text-xs text-muted-foreground">{project.category.name}</p>}
      </div>
    </motion.article>
  );
}
