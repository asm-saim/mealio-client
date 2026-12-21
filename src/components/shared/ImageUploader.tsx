"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Spinner } from "@/components/shared/Loader";
import { uploadImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

const SHAPES = {
  wide: "aspect-[16/9] w-full rounded-xl",
  square: "size-28 rounded-xl",
  round: "size-24 rounded-full",
} as const;

export function ImageUploader({
  value,
  onChange,
  shape = "wide",
  maxMB = 5,
  removable = true,
  hint,
  error,
  className,
}: {
  value?: string;
  onChange: (url: string | undefined) => void;
  shape?: keyof typeof SHAPES;
  maxMB?: number;
  removable?: boolean;
  hint?: string;
  error?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLocalError("Please choose an image file");
      return;
    }
    if (file.size > maxMB * 1024 * 1024) {
      setLocalError(`Image must be ${maxMB} MB or smaller`);
      return;
    }

    setLocalError(null);
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const message = localError ?? error;

  return (
    <div className={cn("space-y-2", className)}>
      <div className={cn("relative", shape === "wide" ? "w-full" : "w-fit")}>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-label={value ? "Replace image" : "Upload image"}
          className={cn(
            "bg-muted text-muted-foreground hover:border-navy hover:text-navy relative grid place-items-center overflow-hidden border-2 transition-colors",
            value ? "border-border border-solid" : "border-dashed",
            SHAPES[shape]
          )}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1 px-2 text-center text-xs font-medium">
              <ImagePlus className="size-6" />
              Upload image
            </span>
          )}
          {uploading && (
            <span className="absolute inset-0 grid place-items-center bg-black/50 text-white">
              <Spinner className="size-5" />
            </span>
          )}
        </button>

        {value && removable && !uploading && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            aria-label="Remove image"
            className="bg-destructive absolute -top-2 -right-2 grid size-7 place-items-center rounded-full text-white shadow"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        onChange={handleFile}
      />

      {hint && !message && <p className="text-muted-foreground text-xs">{hint}</p>}
      {message && (
        <p role="alert" className="text-destructive text-sm">
          {message}
        </p>
      )}
    </div>
  );
}