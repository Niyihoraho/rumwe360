"use client";

import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function SignInContent() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const authError = searchParams.get("error");
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    await signIn("google", { callbackUrl });
  };

  return (
    <main
      className="rw-main"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "65vh",
      }}
    >
      <div
        className="rw-card-pad"
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#ffffff",
          borderRadius: 18,
          border: "1.5px solid #e2e8f0",
          boxShadow: "0 10px 30px rgba(0,0,0,0.04)",
          padding: "40px 32px",
          textAlign: "center",
        }}
      >
        <span
          style={{
            display: "inline-block",
            background: "#f0fdf4",
            color: "#1a5c2a",
            fontSize: 11,
            fontWeight: 800,
            padding: "4px 12px",
            borderRadius: 999,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            marginBottom: 14,
          }}
        >
          Rumwe360 Customer Account
        </span>

        {status === "authenticated" && session?.user ? (
          <div>
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: "#1a5c2a",
                color: "#ffffff",
                fontSize: 22,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              {(session.user.name?.[0] || session.user.email?.[0] || "R").toUpperCase()}
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
              Welcome, {session.user.name || "Customer"}
            </h1>
            <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 24px 0" }}>
              Signed in as {session.user.email}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Link
                href="/shop"
                style={{
                  display: "block",
                  width: "100%",
                  padding: "13px 20px",
                  background: "#1a5c2a",
                  color: "#ffffff",
                  borderRadius: 10,
                  fontSize: 14,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                Continue Shopping →
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                style={{
                  width: "100%",
                  padding: "12px 20px",
                  background: "#f8fafc",
                  color: "#475569",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div>
            <h1 className="rw-page-title" style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 8px 0" }}>
              Sign In or Sign Up
            </h1>
            <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, margin: "0 0 28px 0" }}>
              Use your Google account to sign in or create your Rumwe360 Fresh Market account in one click.
            </p>

            {authError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13,
                  fontWeight: 600,
                  marginBottom: 20,
                  textAlign: "left",
                }}
              >
                Unable to complete Google sign-in. Please try again.
              </div>
            )}

            <button
              type="button"
              id="google-signin-btn"
              onClick={handleGoogleSignIn}
              disabled={loading || status === "loading"}
              style={{
                width: "100%",
                height: 48,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                background: "#ffffff",
                color: "#0f172a",
                border: "1.5px solid #cbd5e1",
                borderRadius: 10,
                fontSize: 15,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "inherit",
                boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                transition: "border-color 0.15s, background 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.borderColor = "#1a5c2a";
                  e.currentTarget.style.background = "#f8fafc";
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.currentTarget.style.borderColor = "#cbd5e1";
                  e.currentTarget.style.background = "#ffffff";
                }
              }}
            >
              <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                <path fill="#FF3D00" d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
                <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
              </svg>
              {loading ? "Redirecting to Google..." : "Continue with Google"}
            </button>

            <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 22, lineHeight: 1.5 }}>
              New to Rumwe360? Signing in with Google automatically creates your customer account.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default function SignInPage() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#fbfbfa" }}>
      <Header />
      <Navbar />
      <Suspense fallback={<div style={{ flex: 1, padding: "80px 24px", textAlign: "center", color: "#64748b" }}>Loading...</div>}>
        <SignInContent />
      </Suspense>
      <Footer />
    </div>
  );
}
