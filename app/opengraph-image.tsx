import { ImageResponse } from "next/og";
import { me } from "./_lib/site";

export const alt = `${me.name}: ${me.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 72,
          background: "#0c0a09",
          color: "#efe8da",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 80,
            width: 300,
            height: 300,
            borderRadius: 300,
            background: "#25e6b0",
          }}
        />
        <div style={{ fontSize: 34, color: "#25e6b0" }}>{`${me.handle} / ${me.role}`}</div>
        <div style={{ fontSize: 112, fontWeight: 900, textTransform: "uppercase", lineHeight: 1 }}>
          {me.name}
        </div>
        <div style={{ fontSize: 38, marginTop: 20 }}>{me.line}</div>
      </div>
    ),
    size,
  );
}
