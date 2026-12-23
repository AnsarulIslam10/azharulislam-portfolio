"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryImage = { url: string; width: number; height: number; alt: string };

function Lightbox({ images, start, onClose }: { images: GalleryImage[]; start: number; onClose: () => void }) {
  const [index, setIndex] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const go = useCallback(
    (d: number) => {
      setZoomed(false);
      setIndex((i) => (i + d + images.length) % images.length);
    },
    [images.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const img = images[index];
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Image viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/92"
      onClick={onClose}
    >
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <X className="h-5 w-5" />
      </button>
      {images.length > 1 && (
        <>
          <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous image" className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next image" className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
            <ChevronRight className="h-5 w-5" />
          </button>
          <p className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-xs text-white">{index + 1} / {images.length}</p>
        </>
      )}
      <div className="absolute inset-0 flex items-center justify-center overflow-auto p-4 sm:p-10">
        <Image
          key={img.url}
          src={img.url}
          alt={img.alt}
          width={img.width}
          height={img.height}
          sizes="100vw"
          onClick={(e) => { e.stopPropagation(); setZoomed((z) => !z); }}
          className={cn("max-h-full max-w-full object-contain transition-transform duration-300", zoomed ? "scale-[1.8] cursor-zoom-out" : "cursor-zoom-in")}
        />
      </div>
    </motion.div>
  );
}

export function ProjectGallery({ images }: { images: GalleryImage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const [first, ...rest] = images;

  return (
    <>
      <button type="button" onClick={() => setOpen(0)} aria-label="Open image viewer" className="group relative block w-full cursor-zoom-in overflow-hidden rounded-3xl bg-muted">
        <Image src={first.url} alt={first.alt} width={first.width} height={first.height} priority sizes="(min-width:1024px) 55vw, 100vw" className="h-auto w-full" />
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-card/95 opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Expand className="h-4 w-4" />
        </span>
      </button>
      {rest.length > 0 && (
        <div className="mt-4 grid grid-cols-2 items-start gap-4">
          {rest.map((img, i) => (
            <button key={img.url} type="button" onClick={() => setOpen(i + 1)} aria-label={`View image ${i + 2}`} className="cursor-zoom-in overflow-hidden rounded-2xl bg-muted">
              <Image src={img.url} alt={img.alt} width={img.width} height={img.height} sizes="(min-width:1024px) 27vw, 50vw" className="h-auto w-full transition-transform duration-300 hover:scale-[1.03]" />
            </button>
          ))}
        </div>
      )}
      <AnimatePresence>{open !== null && <Lightbox images={images} start={open} onClose={close} />}</AnimatePresence>
    </>
  );
}
