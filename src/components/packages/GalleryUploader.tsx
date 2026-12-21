"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/shared/Loader";
import { uploadImage } from "@/lib/upload";

const MAX_MB = 5;

export function GalleryUploader({
  value,
  onChange,
  max = 6,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      toast.error(`Image must be ${MAX_MB} MB or smaller`);
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange([...value, url]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {value.map((url, i) => (
          <div key={url} className="relative aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Gallery image ${i + 1}`}
              referrerPolicy="no-referrer"
              className="size-full rounded-lg border object-cover"
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((u) => u !== url))}
              aria-label={`Remove gallery image ${i + 1}`}
              className="bg-destructive absolute -top-2 -right-2 grid size-6 place-items-center rounded-full text-white shadow"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ))}

        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            aria-label="Add gallery image"
            className="bg-muted text-muted-foreground hover:border-navy hover:text-navy grid aspect-[4/3] place-items-center rounded-lg border-2 border-dashed transition-colors"
          >
            {uploading ? <Spinner className="size-5" /> : <ImagePlus className="size-5" />}
          </button>
        )}
      </div>

      <p className="text-muted-foreground text-xs">
        {value.length} of {max} images. Optional extras shown on the package page.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFile}
      />
    </div>
  );
}