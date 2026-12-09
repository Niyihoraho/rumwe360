"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "../context/StoreContext";

export default function Header() {
  const { cartCount, categories } = useStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [scrolled, setScrolled] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() && selectedCat === "all") return;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (selectedCat !== "all") params.set("category", selectedCat);
    router.push(`/shop?${params.toString()}`);
  };

  return (
    <header
      style={{
        background: "#ffffff",
        borderBottom: "1px solid #e5e5e5",
        position: "sticky",
        top: 0,
        zIndex: 50,
        boxShadow: scrolled ? "0 2px 12px rgba(0,0,0,0.08)" : "none",
        transition: "box-shadow 0.2s",
      }}
    >
      <div className="rw-header-inner">
        {/* Brand Logo */}
        <Link href="/" style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
          <Image
            src="/image/logo-rumwe.png"
            alt="Rumwe360"
            width={165}
            height={46}
            priority
            className="rw-header-logo-img"
            style={{ objectFit: "contain", height: "auto" }}
          />
        </Link>

        {/* Search Bar with category dropdown, input, search button & cart-logo emblem */}
        <form
          onSubmit={handleSearch}
          className="rw-header-search"
        >
          {/* Cart / Store Emblem Icon next to search categories */}
          <div
            className="rw-header-emblem"
            style={{
              padding: "0 8px 0 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRight: "1px solid #e2e8f0",
              height: 42,
              flexShrink: 0,
            }}
            title="Rumwe360 Fresh Groceries"
          >
            <Image
              src="/image/cart-logo-for-searchbar.png"
              alt="Rumwe Fresh Market"
              width={24}
              height={28}
              style={{ objectFit: "contain" }}
            />
          </div>

          {/* Category Filter Select */}
          <select
            className="rw-header-cat-select"
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            style={{
              height: 42,
              padding: "0 10px",
              background: "transparent",
              border: "none",
              borderRight: "1px solid #e2e8f0",
              fontSize: 12,
              fontWeight: 600,
              color: "#4a5568",
              outline: "none",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Search Input */}
          <input
            type="search"
            id="search-input"
            placeholder="Search fresh fruits, milk, rice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              minWidth: 0,
              height: 42,
              paddingLeft: 12,
              paddingRight: 8,
              border: "none",
              fontSize: 13,
              outline: "none",
              fontFamily: "inherit",
              color: "#1a1a1a",
              background: "transparent",
            }}
          />

          {/* Search Submit Button */}
          <button
            type="submit"
            id="search-btn"
            style={{
              height: 42,
              padding: "0 16px",
              background: "#1a5c2a",
              color: "#ffffff",
              border: "none",
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              transition: "background 0.2s",
              flexShrink: 0,
              fontFamily: "inherit",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#144820")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#1a5c2a")}
          >
            Search
          </button>
        </form>

        {/* Right Nav Actions: Track Order, Account, Cart, Mobile Menu */}
        <div className="rw-header-actions">
          {/* Track Order */}
          <Link
            href="/track-order"
            className="rw-desktop-only-action"
            style={{
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 600,
              color: "#475569",
              padding: "8px 12px",
              borderRadius: 6,
              transition: "color 0.15s, background 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#1a5c2a";
              e.currentTarget.style.background = "#f0fdf4";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#475569";
              e.currentTarget.style.background = "transparent";
            }}
          >
            Track Order
          </Link>

          {/* Account Dropdown */}
          <div ref={accountRef} className="rw-desktop-only-action" style={{ position: "relative" }}>
            <button
              id="account-btn"
              onClick={() => setAccountOpen(!accountOpen)}
              style={{
                background: "transparent",
                border: "1px solid #cbd5e1",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
                color: "#0f172a",
                fontFamily: "inherit",
                padding: "7px 14px",
                borderRadius: 6,
              }}
            >
              Account
            </button>

            {accountOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "100%",
                  marginTop: 6,
                  width: 200,
                  background: "white",
                  borderRadius: 10,
                  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                  border: "1px solid #e2e8f0",
                  padding: "6px 0",
                  zIndex: 100,
                }}
              >
                <div style={{ padding: "10px 16px", borderBottom: "1px solid #f1f5f9" }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: 0 }}>Customer Portal</p>
                  <p style={{ fontSize: 11, color: "#64748b", margin: "2px 0 0 0" }}>Rumwe360 Kigali</p>
                </div>
                <Link
                  href="/track-order"
                  onClick={() => setAccountOpen(false)}
                  style={{
                    display: "block",
                    padding: "9px 16px",
                    fontSize: 13,
                    color: "#334155",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  My Orders & Tracking
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setAccountOpen(false)}
                  style={{
                    display: "block",
                    padding: "9px 16px",
                    fontSize: 13,
                    color: "#1a5c2a",
                    fontWeight: 700,
                    textDecoration: "none",
                    borderTop: "1px solid #f1f5f9",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f0fdf4")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  Admin Operations →
                </Link>
              </div>
            )}
          </div>

          {/* Cart Button */}
          <Link
            id="cart-btn"
            href="/cart"
            style={{
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 700,
              color: "#ffffff",
              background: "#1a5c2a",
              padding: "8px 14px",
              borderRadius: 8,
              transition: "background 0.2s",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#144820")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#1a5c2a")}
          >
            <span>Cart</span>
            <span
              style={{
                background: "#84cc16",
                color: "#0e3d1a",
                borderRadius: 10,
                padding: "1px 7px",
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {cartCount}
            </span>
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="rw-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          className="rw-mobile-drawer"
          style={{
            borderTop: "1px solid #e2e8f0",
            background: "#ffffff",
            padding: "12px 16px 16px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[
              { label: "Shop All Products", href: "/shop" },
              { label: "Browse All Categories", href: "/categories" },
              { label: "Track My Order", href: "/track-order" },
              { label: "About Rumwe360", href: "/about" },
              { label: "Help & FAQs", href: "/faq" },
              { label: "Contact Support", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#1e293b",
                  textDecoration: "none",
                  background: "#f8fafc",
                }}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                marginTop: 4,
                padding: "10px 12px",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
                color: "#1a5c2a",
                textDecoration: "none",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}
            >
              Admin Operations →
            </Link>
            <p style={{ fontSize: 12, color: "#64748b", margin: "8px 4px 0" }}>
              Kigali Hub: <strong style={{ color: "#0f172a" }}>+250 788 123 456</strong>
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
