import { ImageResponse } from "next/og";
import { findLogo, logoDataUrl } from "@/server/services/logo";
import { profile } from "@/shared/profile";

// Image Open Graph générée au build, avec le logo (ou le placeholder « DJP »)
export const alt = `${profile.name} — ${profile.titles[0]}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const logo = findLogo();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 70,
          background: "#f1ede5",
          color: "#1b1520",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: 6, color: "#C8176F" }}>PORTFOLIO</div>
          <div style={{ display: "flex", fontSize: 78, fontWeight: 800, marginTop: 24, lineHeight: 1.03 }}>{profile.name}</div>
          <div style={{ display: "flex", fontSize: 30, marginTop: 26, color: "#1b1520", opacity: 0.75 }}>
            {profile.titles.slice(0, 3).join(" • ")}
          </div>
          <div style={{ display: "flex", width: 90, height: 5, background: "#C8176F", marginTop: 34 }} />
          <div style={{ display: "flex", fontSize: 26, marginTop: 22, opacity: 0.6 }}>{profile.location}</div>
        </div>
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoDataUrl(logo)} alt="" width={420} height={413} style={{ objectFit: "contain" }} />
        ) : (
          <div style={{ display: "flex", fontSize: 120, fontWeight: 800, color: "#C8176F" }}>DJP</div>
        )}
      </div>
    ),
    size,
  );
}
