import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Which version a page was built from. Open tabs compare theirs with /api/version (NewVersion.tsx). Empty outside Vercel.
  env: { NEXT_PUBLIC_BUILD: (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 12) },
  // The stickers' pictures never change under the same name: a changed picture gets a new one.
  async headers() {
    return [{ source: "/stickers/:file", headers: [{ key: "cache-control", value: "public, max-age=31536000, immutable" }] }];
  },
  // The studio asset route reads the original editor files from disk, so ship them with it.
  outputFileTracingIncludes: {
    "/dashboard/studio/**/*": ["./vendor/tapshop-studio/**/*"],
    "/api/phone-film/**/*": ["./vendor/tapshop-studio/video-camera.js", "./vendor/tapshop-studio/video-voiceover.js"],
  },
};

export default nextConfig;
