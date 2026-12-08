"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your registered admin email address.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to send reset code.");
      }

      setSuccessMsg(data.message);
      // Wait 1.5s then redirect to the confirmation code / reset page
      setTimeout(() => {
        router.push(`/admin/reset-password?email=${encodeURIComponent(email.trim())}`);
      }, 1500);
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.");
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
        {/* Header */}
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
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              padding: "3px 10px",
              borderRadius: 20,
              marginBottom: 8,
            }}
          >
            Security & Recovery
          </div>

          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: "4px 0" }}>
            Forgot Password
          </h1>
          <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
            Enter your admin email to receive a 6-digit confirmation code and reset link.
          </p>
        </div>

        {/* Content */}
        <div style={{ padding: "32px" }}>
          {error && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                fontSize: 13,
                fontWeight: 600,
                borderRadius: 10,
                padding: "12px 14px",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              style={{
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#15803d",
                fontSize: 13,
                fontWeight: 700,
                borderRadius: 10,
                padding: "12px 14px",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>✓</span>
              <span>{successMsg} Redirecting to confirmation page...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label
                htmlFor="admin-reset-email"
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
                Registered Admin Email
              </label>
              <input
                id="admin-reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rumwe360.rw"
                required
                disabled={loading || !!successMsg}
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
              />
            </div>

            <button
              type="submit"
              disabled={loading || !!successMsg}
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
                  <span>Sending Code...</span>
                </>
              ) : (
                <span>Send Confirmation Code →</span>
              )}
            </button>

            <div style={{ textAlign: "center", marginTop: 12 }}>
              <Link
                href="/admin/login"
                style={{
                  color: "#1a5c2a",
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                ← Back to Admin Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
