"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useStore } from "../context/StoreContext";

export default function Header() {
  const { cartCount, categories, products } = useStore();
  const { data: session } = useSession();
  const isCustomer = !!session?.user && (session.user as { role?: string }).role !== "admin";
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const buildShopUrl = (q: string, cat: string) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (cat !== "all") params.set("category", cat);
    const qs = params.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const instantMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const matchesCat =
          selectedCat === "all" ||
          p.categorySlug === selectedCat ||
          p.category.toLowerCase() === selectedCat.toLowerCase();
        if (!matchesCat) return false;
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.subcategoryName && p.subcategoryName.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [products, searchQuery, selectedCat]);

  const handleSearchInputChange = (val: string) => {
    setSearchQuery(val);
    setSearchOpen(val.trim().length > 0);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const targetUrl = buildShopUrl(val, selectedCat);
      if (pathname === "/shop") {
        router.replace(targetUrl);
      } else if (val.trim().length >= 2) {
        router.push(targetUrl);
      }
    }, 300);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCat(cat);
    if (pathname === "/shop" || searchQuery.trim()) {
      router.push(buildShopUrl(searchQuery, cat));
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!searchQuery.trim() && selectedCat === "all") return;
    setSearchOpen(false);
    router.push(buildShopUrl(searchQuery, selectedCat));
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

        {/* Search Bar with live instant results, category dropdown, input & search button */}
        <div ref={searchWrapRef} className="rw-header-search-wrap">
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
            onChange={(e) => handleCategoryChange(e.target.value)}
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
            {categories
              .filter((c) => !c.parentId)
              .map((c) => (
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
            onChange={(e) => handleSearchInputChange(e.target.value)}
            onFocus={() => {
              if (searchQuery.trim().length > 0) setSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchOpen(false);
            }}
            autoComplete="off"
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

          {/* Live Search Suggestions Dropdown */}
          {searchOpen && searchQuery.trim().length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 6px)",
                left: 0,
                right: 0,
                background: "#ffffff",
                borderRadius: 12,
                border: "1.5px solid #e2e8f0",
                boxShadow: "0 14px 32px rgba(0,0,0,0.12)",
                zIndex: 80,
                overflow: "hidden",
              }}
            >
              {instantMatches.length === 0 ? (
                <div style={{ padding: "16px", fontSize: 13, color: "#64748b", textAlign: "center" }}>
                  No products found for &ldquo;{searchQuery.trim()}&rdquo;
                </div>
              ) : (
                <div>
                  {instantMatches.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.id}`}
                      onClick={() => setSearchOpen(false)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "10px 14px",
                        textDecoration: "none",
                        borderBottom: "1px solid #f1f5f9",
                        background: "#ffffff",
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 8,
                          background: "#f8fafc",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          overflow: "hidden",
                        }}
                      >
                        <Image src={p.image} alt={p.name} width={34} height={34} style={{ objectFit: "contain" }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {p.name}
                        </p>
                        <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>
                          {p.category} • {p.unit}
                        </p>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 800, color: "#1a5c2a", flexShrink: 0 }}>
                        {p.priceDisplay}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(buildShopUrl(searchQuery, selectedCat));
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      background: "#f0fdf4",
                      border: "none",
                      color: "#1a5c2a",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      textAlign: "center",
                      fontFamily: "inherit",
                    }}
                  >
                    See all results for &ldquo;{searchQuery.trim()}&rdquo; →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions: Sign In (desktop), Cart, Mobile Menu Toggle */}
        <div className="rw-header-actions">
          {isCustomer ? (
            <div className="rw-desktop-only-action" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Link
                href="/signin"
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#1a5c2a",
                  textDecoration: "none",
                  padding: "6px 10px",
                  borderRadius: 8,
                  background: "#f0fdf4",
                  whiteSpace: "nowrap",
                }}
              >
                {session.user?.name?.split(" ")[0] || "Account"}
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#64748b",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "6px 8px",
                  fontFamily: "inherit",
                  whiteSpace: "nowrap",
                }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              href="/signin"
              className="rw-desktop-only-action"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#334155",
                textDecoration: "none",
                padding: "8px 12px",
                borderRadius: 8,
                whiteSpace: "nowrap",
              }}
            >
              Sign In
            </Link>
          )}

          <Link
            href="/cart"
            id="header-cart-link"
            aria-label={`Shopping cart with ${cartCount} items`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              height: 40,
              padding: "0 14px",
              borderRadius: 8,
              background: "#f0fdf4",
              border: "1.5px solid #bbf7d0",
              color: "#1a5c2a",
              textDecoration: "none",
              fontSize: 13,
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span className="rw-cart-label">Cart</span>
            <span
              style={{
                minWidth: 20,
                height: 20,
                padding: "0 6px",
                borderRadius: 999,
                background: "#1a5c2a",
                color: "#ffffff",
                fontSize: 11,
                fontWeight: 800,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            className="rw-mobile-menu-btn"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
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
              { label: `My Cart (${cartCount})`, href: "/cart" },
              { label: isCustomer ? `Account (${session.user?.name?.split(" ")[0] || "Signed In"})` : "Sign In with Google", href: "/signin" },
              { label: "About Rumwe360", href: "/about" },
              { label: "FAQ", href: "/faq" },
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
            <a
              href="https://wa.me/250788123456"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 700,
                color: "#15803d",
                textDecoration: "none",
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.57 0 11.9-5.33 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42zm-8.46 18.31h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.76.99 1-3.66-.23-.38a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.88 9.89zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
              </svg>
              WhatsApp Support
            </a>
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

          </div>
        </div>
      )}
    </header>
  );
}
