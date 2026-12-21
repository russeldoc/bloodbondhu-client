/** Uploads an image to imgbb and returns its URL. */
export async function uploadImage(file: File): Promise<string> {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("Image upload is not configured.");

  const body = new FormData();
  body.append("image", file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
    method: "POST",
    body,
  });
  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.data?.display_url) {
    throw new Error("The image could not be uploaded. Please try again.");
  }

  return result.data.display_url;
}
