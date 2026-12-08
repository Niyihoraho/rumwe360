"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function VerifyCodeRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const email = searchParams.get("email") || "";
    const token = searchParams.get("token") || "";
    const params = new URLSearchParams();
    if (email) params.set("email", email);
    if (token) params.set("token", token);

    router.replace(`/admin/reset-password?${params.toString()}`);
  }, [router, searchParams]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0e3d1a", color: "white" }}>
      Loading confirmation page...
    </div>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense fallback={null}>
      <VerifyCodeRedirect />
    </Suspense>
  );
}
