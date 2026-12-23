export const dynamic = "force-dynamic";

// The version that's live now. Nothing private, so no sign-in is needed.
export function GET() {
  return Response.json({ build: process.env.NEXT_PUBLIC_BUILD ?? "" }, { headers: { "cache-control": "no-store" } });
}
