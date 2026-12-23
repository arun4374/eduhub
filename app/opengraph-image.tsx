import { ImageResponse } from "next/og"

export const runtime = "edge"

export const alt =
  "Arivon — Anna University Question Papers, Notes, Syllabus & Tools"
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0F0F12",
          backgroundImage:
            "radial-gradient(circle at 80% 15%, rgba(99, 102, 241, 0.28), transparent 45%), radial-gradient(circle at 15% 85%, rgba(139, 92, 246, 0.22), transparent 45%)",
          color: "#F9FAFB",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Brand Pill */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            A
          </div>
          <span
            style={{
              fontSize: "30px",
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            Ariv<span style={{ color: "#818CF8" }}>on</span>
          </span>
        </div>

        {/* Main Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              maxWidth: "960px",
            }}
          >
            Anna University Question Papers, Notes &amp; Student Tools
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#9CA3AF",
              maxWidth: "820px",
              lineHeight: 1.4,
            }}
          >
            Search past exam papers, browse CSE · ECE · EEE · MECH · CIVIL
            syllabi, and calculate GPA, CGPA &amp; attendance.
          </div>
        </div>

        {/* Footer Badges */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: "12px" }}>
            {["Question Papers", "Important Questions", "CGPA & GPA", "Live News"].map(
              (tag) => (
                <div
                  key={tag}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "999px",
                    border: "1px solid rgba(255,255,255,0.14)",
                    backgroundColor: "rgba(255,255,255,0.06)",
                    fontSize: "18px",
                    fontWeight: 600,
                    color: "#E5E7EB",
                  }}
                >
                  {tag}
                </div>
              )
            )}
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              color: "#818CF8",
            }}
          >
            www.myarivon.in
          </span>
        </div>
      </div>
    ),
    { ...size }
  )
}
