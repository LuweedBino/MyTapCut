import { NextResponse } from "next/server";

// Shared videos are caught on the device by public/sw.js and never reach the server. This only answers
// when that hasn't started yet, so the person still lands in the editor.
export function POST(req: Request) {
  return NextResponse.redirect(new URL("/dashboard/studio?shared=0", req.url), 303);
}

export function GET(req: Request) {
  return NextResponse.redirect(new URL("/dashboard/studio", req.url));
}
