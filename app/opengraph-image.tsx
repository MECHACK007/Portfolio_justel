import { ImageResponse } from "next/og";
import { findLogo, logoDataUrl } from "@/lib/logo";
import { profile } from "@/lib/profile";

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
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(135deg, #FFF5F7 0%, #FADADD 100%)",
          color: "#2B1B24",
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoDataUrl(logo)} alt="" height={90} style={{ height: 90, objectFit: "contain", alignSelf: "flex-start" }} />
        ) : (
          <div style={{ display: "flex", fontSize: 56, fontWeight: 700, letterSpacing: 10, color: "#D6336C" }}>DJP</div>
        )}
        <div style={{ display: "flex", fontSize: 84, fontWeight: 700, marginTop: 40, lineHeight: 1.05 }}>{profile.name}</div>
        <div style={{ display: "flex", fontSize: 32, marginTop: 24, color: "#D6336C" }}>
          {profile.titles.slice(0, 3).join(" • ")}
        </div>
        <div style={{ display: "flex", width: 80, height: 4, background: "#C9A24D", marginTop: 36 }} />
        <div style={{ display: "flex", fontSize: 26, marginTop: 24, opacity: 0.7 }}>{profile.location}</div>
      </div>
    ),
    size,
  );
}
