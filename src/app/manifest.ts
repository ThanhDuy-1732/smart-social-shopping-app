import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mình dùng — Social Shopping",
    short_name: "Mình dùng",
    description: "Chia sẻ trải nghiệm và mua sắm cùng cộng đồng",
    lang: "vi",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f4f2fb",
    theme_color: "#5b4bff",
    icons: [
      { src: "/icon-192.png?v=3", sizes: "192x192", type: "image/png" },
      {
        src: "/icon-512.png?v=3",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/app-icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
