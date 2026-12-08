import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code, token, newPassword } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { success: false, error: "Email is required." },
        { status: 400 }
      );
    }

    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (!code && !token) {
      return NextResponse.json(
        { success: false, error: "Confirmation code or reset token is required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Look up admin user
    const adminUser = await prisma.adminUser.findUnique({
      where: { email: cleanEmail },
    });

    if (!adminUser) {
      return NextResponse.json(
        { success: false, error: "Admin account not found." },
        { status: 404 }
      );
    }

    // 2. Check if code/token is expired
    if (!adminUser.resetExpires || new Date() > adminUser.resetExpires) {
      return NextResponse.json(
        {
          success: false,
          error: "Verification code or reset link has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    // 3. Match code or token
    const isCodeMatch = code && adminUser.resetCode && code.trim() === adminUser.resetCode.trim();
    const isTokenMatch = token && adminUser.resetToken && token.trim() === adminUser.resetToken.trim();

    if (!isCodeMatch && !isTokenMatch) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid confirmation code or link. Please verify and try again.",
        },
        { status: 400 }
      );
    }

    // 4. Hash new password with bcrypt
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 5. Update user and invalidate reset tokens
    await prisma.adminUser.update({
      where: { id: adminUser.id },
      data: {
        password: hashedPassword,
        resetCode: null,
        resetToken: null,
        resetExpires: null,
      },
    });

    console.log(`[Auth] Password successfully reset for admin: ${cleanEmail}`);

    return NextResponse.json({
      success: true,
      message: "Password updated successfully! You can now log in with your new password.",
    });
  } catch (error: any) {
    console.error("POST /api/auth/reset-password error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to reset password." },
      { status: 500 }
    );
  }
}
