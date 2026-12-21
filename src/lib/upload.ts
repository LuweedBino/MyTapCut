import { upload as blobUpload } from "@vercel/blob/client";

/** Where to ask for an upload address; the phone's "Film on my phone" page uses its shoot's routes. */
export type UploadVia = { start: string; blob: string; extra?: Record<string, unknown> };
const SIGNED_IN: UploadVia = { start: "/api/upload", blob: "/api/upload/blob" };

// Browser-side: uploads straight to storage (S3 presigned URL, Vercel Blob, or the local dev
// endpoint) so files never pass through a server action. Returns the new storage key.
export async function uploadFile(file: File, visibility: "public" | "private", onPercent?: (percent: number) => void, via: UploadVia = SIGNED_IN) {
  const contentType = file.type || "application/octet-stream";
  const res = await fetch(via.start, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...via.extra, visibility, filename: file.name, contentType, size: file.size }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  if (data.url) await put(data.url, file, contentType, onPercent);
  else {
    await blobUpload(data.key, file, { access: "private", handleUploadUrl: via.blob, contentType: file.type || undefined, onUploadProgress: (e) => onPercent?.(Math.round(e.percentage)), multipart: file.size > 50 * 1024 * 1024 });
  }
  return data.key as string;
}

// XMLHttpRequest rather than fetch, because only it reports upload progress.
function put(url: string, file: File, contentType: string, onPercent?: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("content-type", contentType);
    xhr.upload.onprogress = (e) => e.lengthComputable && onPercent?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("Upload failed")));
    xhr.onerror = () => reject(new Error("Upload failed. Check your connection and try again."));
    xhr.send(file);
  });
}
