"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { label: "Shop All", href: "/shop" },
  { label: "Fruits & Vegetables", href: "/categories/fruits-vegetables" },
  { label: "Groceries", href: "/categories/groceries" },
  { label: "Beverages", href: "/categories/beverages" },
  { label: "Household", href: "/categories/household" },
  { label: "Personal Care", href: "/categories/personal-care" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav style={{ background: "#1a5c2a", borderBottom: "1px solid #144820" }}>
      <div
        style={{
          maxWidth: 1320,
          margin: "0 auto",
          padding: "0 24px",
          height: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", height: "100%", overflowX: "auto" }}>
          {/* All Categories Link */}
          <Link
            href="/categories"
            id="all-categories-btn"
            style={{
              display: "flex",
              alignItems: "center",
              color: "white",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 700,
              paddingRight: 18,
              marginRight: 6,
              borderRight: "1px solid rgba(255,255,255,0.2)",
              height: 24,
              whiteSpace: "nowrap",
            }}
          >
            All Categories
          </Link>

          {/* Category Links */}
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  color: active ? "#84cc16" : "rgba(255,255,255,0.9)",
                  fontSize: 13,
                  fontWeight: active ? 700 : 500,
                  textDecoration: "none",
                  padding: "0 14px",
                  height: 44,
                  display: "flex",
                  alignItems: "center",
                  transition: "color 0.15s, background 0.15s",
                  whiteSpace: "nowrap",
                  borderBottom: active ? "3px solid #84cc16" : "3px solid transparent",
                }}
                onMouseEnter={(e) => {
                  if (!active) (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.08)";
                }}
                onMouseLeave={(e) => {
                  if (!active) (e.currentTarget as HTMLAnchorElement).style.background = "transparent";
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Quick Contact & Info */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", fontWeight: 500 }}>
            Kigali Hub: <strong style={{ color: "#ffffff" }}>+250 788 123 456</strong>
          </span>
        </div>
      </div>
    </nav>
  );
}
