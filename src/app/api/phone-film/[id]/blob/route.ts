import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { liveShoot } from "@/lib/phoneShoot";
import { keyOwner, MAX_BYTES } from "@/lib/storage";

// Vercel Blob upload tokens for the phone: like /api/upload/blob, but the shoot's link decides
// whose files these are, and only that creator's private files can be written.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const shoot = await liveShoot((await params).id);
  if (!shoot) return NextResponse.json({ error: "This link has expired" }, { status: 404 });
  const body = (await req.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      request: req,
      body,
      onBeforeGenerateToken: async (pathname) => {
        const owner = keyOwner(pathname);
        if (!owner || owner.creatorId !== shoot.creatorId || owner.visibility !== "private") throw new Error("Forbidden");
        return { addRandomSuffix: false, maximumSizeInBytes: MAX_BYTES.private, allowedContentTypes: ["video/*", "audio/*"] };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed" }, { status: 400 });
  }
}
