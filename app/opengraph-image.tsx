import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "kindyTech: websites, apps, software, AI and automation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          backgroundColor: "#0A0B10",
          backgroundImage:
            "radial-gradient(circle at 15% 15%, rgba(79,93,240,0.45) 0%, rgba(10,11,16,0) 45%), radial-gradient(circle at 85% 85%, rgba(198,244,50,0.25) 0%, rgba(10,11,16,0) 45%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline" }}>
          <span style={{ fontSize: 34, fontStyle: "italic", color: "#6B78F8" }}>kindy</span>
          <span style={{ fontSize: 34, fontWeight: 700, color: "#F4F5F7" }}>Tech</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              fontSize: 60,
              fontWeight: 700,
              color: "#F4F5F7",
              lineHeight: 1.2,
              maxWidth: 980,
            }}
          >
            Software that moves your business forward.
          </span>
          <span style={{ fontSize: 26, color: "#C6F432", marginTop: 28 }}>
            Websites · Apps · Software · AI · Automation
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
