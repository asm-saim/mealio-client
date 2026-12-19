export async function uploadImage(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
  if (!key) throw new Error("Image upload is not configured");

  const body = new FormData();
  body.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body,
  });
  const json = await res.json().catch(() => null);

  if (!res.ok || !json?.data?.url) {
    throw new Error(json?.error?.message ?? "Image upload failed. Please try again.");
  }
  return (json.data.display_url ?? json.data.url) as string;
}