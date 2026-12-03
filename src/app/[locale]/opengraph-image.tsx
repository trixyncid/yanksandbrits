import { getBundle, getSettings } from "@/lib/content";
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${getSettings().companyName}: ${getBundle("en").seo.home.title}`;

// The brand logo, recoloured white for the blue card.
const logo = `data:image/svg+xml;base64,${Buffer.from(
  (await readFile(join(process.cwd(), "public/yb-logo.svg"), "utf8")).replaceAll("#253ca1", "#ffffff"),
).toString("base64")}`;

export default function OpenGraphImage() {
  const settings = getSettings();
  const seo = getBundle("en").seo.home;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#253CA1",
          color: "white",
          padding: 72,
        }}
      >
        <img src={logo} alt={settings.companyName} height={120} width={419} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 72, lineHeight: 1.05 }}>{seo.title}</div>
          <div style={{ fontSize: 30, marginTop: 20, color: "rgba(255,255,255,0.8)", maxWidth: 940 }}>{seo.description}</div>
        </div>
      </div>
    ),
    size,
  );
}
