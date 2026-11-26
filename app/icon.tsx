import { ImageResponse } from "next/og";
import { findLogo, logoDataUrl } from "@/lib/logo";

// Favicon généré au build : logo si /public/logo.* existe, sinon « DJP » sur fond rose
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  const logo = findLogo();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#FADADD",
          borderRadius: 14,
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoDataUrl(logo)} alt="" width={50} height={50} style={{ objectFit: "contain" }} />
        ) : (
          <span style={{ color: "#D6336C", fontSize: 24, fontWeight: 700, letterSpacing: 1 }}>DJP</span>
        )}
      </div>
    ),
    size,
  );
}
