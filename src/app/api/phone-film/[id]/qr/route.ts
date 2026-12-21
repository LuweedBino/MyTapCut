import QRCode from "qrcode";
import { getCreator } from "@/lib/auth";
import { db } from "@/lib/db";

/** The QR code for one scene, as an SVG picture. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const creator = await getCreator();
  if (!creator) return new Response("Not signed in", { status: 401 });
  const { id } = await params;
  if (!(await db.phoneShoot.count({ where: { id, creatorId: creator.id } }))) return new Response("Not found", { status: 404 });
  const s = new URL(req.url).searchParams.get("s");
  const query = s === "voice" ? "vo=1" : `s=${Math.max(0, Math.min(29, Number(s) || 0))}`;
  // The address the computer is on, so the phone talks to the same site.
  const origin = new URL(req.url).origin;
  const svg = await QRCode.toString(`${origin}/film/${id}?${query}`, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" } });
  return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "private, max-age=3600" } });
}
