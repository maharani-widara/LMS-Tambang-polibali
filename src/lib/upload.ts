import { put } from "@vercel/blob";

export async function saveUploadedFile(file: File, subdir: string) {
  const blob = await put(`${subdir}/${file.name}`, file, {
    access: "public",
    addRandomSuffix: true,
  });

  return {
    url: blob.url,
    name: file.name,
  };
}
