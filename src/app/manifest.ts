import type { MetadataRoute } from "next";

// What phones and computers need to install MyTapCut like an app: its name, icon and how it opens.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/dashboard/studio",
    name: "MyTapCut",
    short_name: "MyTapCut",
    description: "A video editor with an AI helper, captions, free music and a private Media Vault.",
    start_url: "/dashboard/studio?app=1",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0f0f13",
    theme_color: "#0f0f13",
    categories: ["photo", "video", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "New video", url: "/dashboard/studio", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Media Vault", url: "/dashboard/studio?view=vault", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    // Android: MyTapCut shows up when sharing videos from the gallery. public/sw.js catches the files.
    share_target: {
      action: "/share-video",
      method: "POST",
      enctype: "multipart/form-data",
      params: { files: [{ name: "media", accept: ["video/*"] }] },
    },
  };
}
