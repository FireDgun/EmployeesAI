import { put } from "@vercel/blob";

export async function uploadFile(
  file: File,
  folder: string
): Promise<{ url: string; fileName: string }> {
  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const pathname = `${folder}/${timestamp}-${safeName}`;

  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return {
    url: blob.url,
    fileName: file.name,
  };
}

export async function uploadBuffer(
  buffer: Buffer,
  fileName: string,
  folder: string,
  contentType: string
): Promise<{ url: string; fileName: string }> {
  const timestamp = Date.now();
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const pathname = `${folder}/${timestamp}-${safeName}`;

  const blob = await put(pathname, buffer, {
    access: "public",
    addRandomSuffix: true,
    contentType,
  });

  return {
    url: blob.url,
    fileName,
  };
}
