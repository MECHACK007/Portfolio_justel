import { ImageResponse } from "next/og";
import { findLogoMark, logoDataUrl } from "@/server/services/logo";

// Favicon généré au build : symbole du logo si /public/logo-mark.png existe, sinon « DJP »
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  const logo = findLogoMark();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          borderRadius: 14,
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoDataUrl(logo)} alt="" width={46} height={57} style={{ objectFit: "contain" }} />
        ) : (
          <span style={{ color: "#C8176F", fontSize: 24, fontWeight: 700, letterSpacing: 1 }}>DJP</span>
        )}
      </div>
    ),
    size,
  );
}
