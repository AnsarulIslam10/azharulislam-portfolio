"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/constants";
import type { ImageInput } from "@/lib/validations";

type Pending = { id: string; name: string; preview: string; progress: number };

function uploadFile(file: File, onProgress: (pct: number) => void): Promise<Omit<ImageInput, "altText">> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const body = new FormData();
    body.append("file", file);
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve({ url: json.url, publicId: json.publicId, width: json.width, height: json.height, fresh: true });
        else reject(new Error(json.error ?? "Upload failed"));
      } catch {
        reject(new Error("Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(body);
  });
}

export function ImageUploader({
  value,
  onChange,
  max = 1,
  showAlt = false,
  invalid = false,
  id,
}: {
  value: ImageInput[];
  onChange: (next: ImageInput[]) => void;
  max?: number;
  showAlt?: boolean;
  invalid?: boolean;
  id?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const [pending, setPending] = useState<Pending[]>([]);
  const [dragging, setDragging] = useState(false);
  const slots = max - value.length - pending.length;

  async function handleFiles(list: FileList | File[]) {
    let files = Array.from(list);
    const valid = files.filter((f) => {
      if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(f.type)) return void toast.error(`${f.name}: use JPEG, PNG, WebP or GIF`);
      if (f.size > MAX_IMAGE_SIZE) return void toast.error(`${f.name}: must be under ${MAX_IMAGE_SIZE / 1024 / 1024} MB`);
      return true;
    });
    files = valid.slice(0, Math.max(slots, 0));
    if (valid.length > files.length) toast.error(`You can add up to ${max} image${max > 1 ? "s" : ""} here`);

    await Promise.all(
      files.map(async (file) => {
        const pid = crypto.randomUUID();
        const preview = URL.createObjectURL(file);
        setPending((p) => [...p, { id: pid, name: file.name, preview, progress: 0 }]);
        try {
          const img = await uploadFile(file, (progress) => setPending((p) => p.map((x) => (x.id === pid ? { ...x, progress } : x))));
          valueRef.current = [...valueRef.current, { ...img, altText: "" }];
          onChange(valueRef.current);
          toast.success(`${file.name} uploaded`);
        } catch (e) {
          toast.error(`${file.name}: ${(e as Error).message}`);
        } finally {
          URL.revokeObjectURL(preview);
          setPending((p) => p.filter((x) => x.id !== pid));
        }
      }),
    );
  }

  function remove(img: ImageInput) {
    if (img.fresh) {
      // uploaded in this session and never saved — clean it up on Cloudinary
      void fetch("/api/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicId: img.publicId }) });
    }
    valueRef.current = valueRef.current.filter((i) => i.publicId !== img.publicId);
    onChange(valueRef.current);
  }

  return (
    <div className="space-y-3">
      {slots > 0 && (
        <div
          role="button"
          tabIndex={0}
          id={id}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), inputRef.current?.click())}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            dragging ? "border-brand bg-brand/5" : invalid ? "border-destructive" : "border-input hover:bg-secondary/50",
          )}
        >
          <ImagePlus className="h-7 w-7 text-muted-foreground" aria-hidden />
          <p className="text-sm font-medium">Drop {max > 1 ? "images" : "an image"} here or click to browse</p>
          <p className="text-xs text-muted-foreground">JPEG, PNG, WebP or GIF · up to {MAX_IMAGE_SIZE / 1024 / 1024} MB{max > 1 ? ` · ${slots} more allowed` : ""}</p>
          <input ref={inputRef} type="file" hidden multiple={max > 1} accept={ALLOWED_IMAGE_TYPES.join(",")} onChange={(e) => { if (e.target.files) void handleFiles(e.target.files); e.target.value = ""; }} />
        </div>
      )}

      {(value.length > 0 || pending.length > 0) && (
        <ul className={cn("grid gap-3", max > 1 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:max-w-xs")}>
          {value.map((img) => (
            <li key={img.publicId} className="space-y-2">
              <div className="group relative overflow-hidden rounded-xl bg-muted" style={{ aspectRatio: max > 1 ? "1 / 1" : `${img.width} / ${img.height}` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.altText || "Uploaded image"} className="h-full w-full object-cover" />
                <button type="button" onClick={() => remove(img)} aria-label="Remove image" className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {showAlt && (
                <Input
                  value={img.altText}
                  onChange={(e) => { valueRef.current = valueRef.current.map((i) => (i.publicId === img.publicId ? { ...i, altText: e.target.value } : i)); onChange(valueRef.current); }}
                  placeholder="Alt text"
                  aria-label="Alt text"
                  maxLength={200}
                  className="h-9 text-xs"
                />
              )}
            </li>
          ))}
          {pending.map((p) => (
            <li key={p.id}>
              <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.preview} alt={p.name} className="h-full w-full object-cover opacity-50" />
                <div className="absolute inset-x-3 bottom-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium"><Loader2 className="h-3.5 w-3.5 animate-spin" />{p.progress}%</div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuenow={p.progress} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full bg-brand transition-all" style={{ width: `${p.progress}%` }} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
