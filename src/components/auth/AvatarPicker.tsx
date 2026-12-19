"use client";

import { useEffect, useMemo, useRef } from "react";
import { Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

export function AvatarPicker({
  file,
  onChange,
  onError,
  error,
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  onError: (message: string | null) => void;
  error?: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again
    if (!selected) return;
    if (!selected.type.startsWith("image/")) return onError("Please choose an image file");
    if (selected.size > MAX_SIZE) return onError("Image must be 2 MB or smaller");
    onError(null);
    onChange(selected);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Choose profile photo"
          className="bg-muted text-muted-foreground hover:border-forest hover:text-forest grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-dashed transition-colors"
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="Profile preview" className="size-full object-cover" />
          ) : (
            <Camera className="size-5" />
          )}
        </button>

        <div className="text-sm">
          <p className="font-medium">Profile photo</p>
          <p className="text-muted-foreground text-xs">Optional. JPG or PNG, up to 2 MB.</p>
          {file && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive -ml-2 h-7 px-2"
              onClick={() => onChange(null)}
            >
              <X className="size-3.5" /> Remove
            </Button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleChange}
          tabIndex={-1}
        />
      </div>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
}