"use client";

export default function TrustBadges() {
  const points = [
    {
      title: "Same-Day Kigali Delivery",
      desc: "Delivered straight to your doorstep across Gasabo, Kicukiro & Nyarugenge.",
    },
    {
      title: "Direct From Local Farmers",
      desc: "Fresh vegetables, seasonal fruits, and dairy harvested daily across Rwanda.",
    },
    {
      title: "Pay With Mobile Money",
      desc: "Instant checkout with MTN MoMo, Airtel Money, or cash on delivery.",
    },
    {
      title: "Quality Guaranteed",
      desc: "If any item does not meet your freshness standard, we replace it immediately.",
    },
  ];

  return (
    <section
      style={{
        background: "#0e3d1a",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        color: "white",
        padding: "40px 24px",
      }}
      aria-label="Customer Guarantees"
    >
      <div
        style={{
          maxWidth: 1320,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 32,
        }}
      >
        {points.map((p, i) => (
          <div
            key={i}
            style={{
              borderLeft: "2px solid #84cc16",
              paddingLeft: 18,
            }}
          >
            <h3
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#ffffff",
                margin: "0 0 4px 0",
                letterSpacing: "-0.01em",
              }}
            >
              {p.title}
            </h3>
            <p
              style={{
                fontSize: 13,
                color: "rgba(255,255,255,0.7)",
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {p.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
