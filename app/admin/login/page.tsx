"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  const resetSuccess = searchParams.get("reset") === "success";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (!res || res.error) {
        if (res?.error && res.error !== "CredentialsSignin") {
          setError(`Authentication error (${res.error}). Check server logs.`);
        } else {
          setError("Invalid admin email or password. Please verify your credentials.");
        }
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred during sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0e3d1a 0%, #134e23 50%, #1a5c2a 100%)",
        padding: "24px",
        fontFamily: "var(--font-inter), sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#ffffff",
          borderRadius: 20,
          boxShadow: "0 20px 40px rgba(0,0,0,0.25), 0 1px 3px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        {/* Top Header Card */}
        <div
          style={{
            background: "#f0fdf4",
            borderBottom: "1.5px solid #dcfce7",
            padding: "32px 32px 24px",
            textAlign: "center",
          }}
        >
          <Link href="/" style={{ display: "inline-block", marginBottom: 12 }}>
            <Image
              src="/image/logo-rumwe.png"
              alt="Rumwe360"
              width={160}
              height={44}
              style={{ objectFit: "contain" }}
              priority
            />
          </Link>
          <div
            style={{
              display: "inline-block",
              background: "#1a5c2a",
              color: "#ffffff",
              fontSize: 10,
              fontWeight: 800,
              padding: "3px 10px",
              borderRadius: 6,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Operations & Catalog Admin
          </div>
          <h1
            style={{
              margin: "14px 0 4px",
              fontSize: 22,
              fontWeight: 800,
              color: "#0f172a",
            }}
          >
            Sign in to Dashboard
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
            Enter your authorized staff credentials to continue
          </p>
        </div>

        {/* Form Body */}
        <div style={{ padding: "32px" }}>
          {resetSuccess && (
            <div
              style={{
                marginBottom: 20,
                padding: "12px 14px",
                borderRadius: 10,
                background: "#f0fdf4",
                border: "1.5px solid #bbf7d0",
                color: "#15803d",
                fontSize: 13,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>✓</span>
              <span>Password reset successfully! Please log in with your new password.</span>
            </div>
          )}

          {error && (
            <div
              style={{
                marginBottom: 20,
                padding: "12px 14px",
                borderRadius: 10,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                fontSize: 13,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label
                htmlFor="admin-email"
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#334155",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Staff Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rumwe360.rw"
                required
                disabled={loading}
                style={{
                  width: "100%",
                  height: 44,
                  padding: "0 14px",
                  borderRadius: 10,
                  border: "1.5px solid #cbd5e1",
                  fontSize: 14,
                  outline: "none",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  background: "#f8fafc",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#1a5c2a";
                  e.target.style.background = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#cbd5e1";
                  e.target.style.background = "#f8fafc";
                }}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <label
                  htmlFor="admin-password"
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#334155",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  Password
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <Link
                    href="/admin/forgot-password"
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#1a5c2a",
                      textDecoration: "underline",
                    }}
                  >
                    Forgot Password?
                  </Link>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#64748b",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                disabled={loading}
                style={{
                  width: "100%",
                  height: 44,
                  padding: "0 14px",
                  borderRadius: 10,
                  border: "1.5px solid #cbd5e1",
                  fontSize: 14,
                  outline: "none",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  background: "#f8fafc",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#1a5c2a";
                  e.target.style.background = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#cbd5e1";
                  e.target.style.background = "#f8fafc";
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 6,
                height: 46,
                background: loading ? "#144820" : "#1a5c2a",
                color: "#ffffff",
                border: "none",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: "0 4px 12px rgba(26,92,42,0.3)",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.background = "#144820";
              }}
              onMouseLeave={(e) => {
                if (!loading) e.currentTarget.style.background = "#1a5c2a";
              }}
            >
              {loading ? (
                <>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      border: "2px solid #ffffff",
                      borderTopColor: "transparent",
                      borderRadius: "50%",
                      animation: "spin 0.6s linear infinite",
                    }}
                  />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Sign in to Operations Hub →</span>
              )}
            </button>
          </form>

          {/* Return link */}
          <div style={{ marginTop: 24, textAlign: "center" }}>
            <Link
              href="/"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#64748b",
                textDecoration: "none",
              }}
            >
              ← Return to Rumwe360 Customer Store
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e3d1a", color: "white" }}>
          <p>Loading Admin Portal...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
