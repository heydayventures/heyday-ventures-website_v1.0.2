import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Heyday Ventures",
    short_name: "Heyday",
    description:
      "Weather monitoring stations, dataloggers and SCADA software for solar power plants, supplied and supported in India.",
    start_url: "/",
    display: "browser",
    background_color: "#0b0f14",
    theme_color: "#c1122d",
    icons: [
      { src: "/icon.png", sizes: "any", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
