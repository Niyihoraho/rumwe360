"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlEmail = searchParams.get("email") || "";
  const urlToken = searchParams.get("token") || "";

  const [email, setEmail] = useState(urlEmail);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [resendNotice, setResendNotice] = useState("");

  const hasToken = Boolean(urlToken);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (!hasToken && !code.trim()) {
      setError("Please enter the 6-digit confirmation code sent to your email.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match. Please re-enter.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim() || undefined,
          token: urlToken || undefined,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to reset password.");
      }

      setSuccessMsg("Password reset successfully! Redirecting to login page...");
      setTimeout(() => {
        router.push("/admin/login?reset=success");
      }, 1800);
    } catch (err: any) {
      setError(err.message || "Failed to reset password. Please check your code or link.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email.trim()) {
      setError("Please provide your email to resend code.");
      return;
    }
    setResending(true);
    setResendNotice("");
    setError("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setResendNotice("A new 6-digit confirmation code has been dispatched to your email!");
        setTimeout(() => setResendNotice(""), 4000);
      } else {
        setError(data.error || "Failed to resend code.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to resend code.");
    } finally {
      setResending(false);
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
          maxWidth: 460,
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
            Password Reset
          </div>

          <h1 style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", margin: "4px 0" }}>
            Set New Password
          </h1>
          <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
            {hasToken
              ? "Your reset link has been verified. Enter your new password below."
              : "Enter the 6-digit confirmation code from your email and your new password."}
          </p>
        </div>

        {/* Content */}
        <div style={{ padding: "32px" }}>
          {hasToken && (
            <div
              style={{
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                color: "#15803d",
                fontSize: 12,
                fontWeight: 700,
                borderRadius: 8,
                padding: "8px 12px",
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span>✓</span>
              <span>Reset link verified from email</span>
            </div>
          )}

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
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {resendNotice && (
            <div
              style={{
                background: "#eff6ff",
                border: "1px solid #bfdbfe",
                color: "#1d4ed8",
                fontSize: 13,
                fontWeight: 700,
                borderRadius: 10,
                padding: "10px 14px",
                marginBottom: 18,
              }}
            >
              {resendNotice}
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
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>✓</span>
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Email Address */}
            <div>
              <label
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
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rumwe360.rw"
                required
                disabled={loading || !!successMsg}
                style={{
                  width: "100%",
                  height: 42,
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

            {/* 6-digit Code (if not arriving with direct token) */}
            {!hasToken && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#334155",
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    6-Digit Confirmation Code *
                  </label>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resending || loading}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#1a5c2a",
                      cursor: "pointer",
                      padding: 0,
                      textDecoration: "underline",
                    }}
                  >
                    {resending ? "Sending..." : "Resend Code"}
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="e.g. 582914"
                  required
                  disabled={loading || !!successMsg}
                  style={{
                    width: "100%",
                    height: 44,
                    padding: "0 14px",
                    borderRadius: 10,
                    border: "2px solid #86efac",
                    fontSize: 20,
                    fontWeight: 800,
                    letterSpacing: "4px",
                    textAlign: "center",
                    outline: "none",
                    fontFamily: "monospace",
                    boxSizing: "border-box",
                    background: "#f0fdf4",
                    color: "#166534",
                  }}
                />
              </div>
            )}

            {/* New Password */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#334155",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                  }}
                >
                  New Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    background: "none",
                    border: "none",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#1a5c2a",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
                disabled={loading || !!successMsg}
                style={{
                  width: "100%",
                  height: 42,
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

            {/* Confirm New Password */}
            <div>
              <label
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
                Confirm New Password *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                disabled={loading || !!successMsg}
                style={{
                  width: "100%",
                  height: 42,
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
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Save New Password & Login →</span>
              )}
            </button>

            <div style={{ textAlign: "center", marginTop: 8 }}>
              <Link
                href="/admin/login"
                style={{
                  color: "#64748b",
                  fontSize: 13,
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                ← Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e3d1a", color: "white" }}>
          Loading password reset...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
