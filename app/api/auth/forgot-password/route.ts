import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/mail";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Look up admin in database
    const adminUser = await prisma.adminUser.findUnique({
      where: { email: cleanEmail },
    });

    if (!adminUser) {
      return NextResponse.json(
        {
          success: false,
          error: `No admin account registered with ${cleanEmail}. Please verify the email address.`,
        },
        { status: 404 }
      );
    }

    // 2. Generate 6-digit confirmation code & random secure token
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // 3. Save reset code and token in DB
    await prisma.adminUser.update({
      where: { id: adminUser.id },
      data: {
        resetCode: code,
        resetToken: token,
        resetExpires: expires,
      },
    });

    // 4. Construct direct reset URL
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${appUrl}/admin/reset-password?token=${token}&email=${encodeURIComponent(cleanEmail)}`;

    // 5. Dispatch email
    const mailResult = await sendPasswordResetEmail(cleanEmail, code, resetUrl);

    return NextResponse.json({
      success: true,
      message: `A 6-digit verification code and reset link have been sent to ${cleanEmail}.`,
      email: cleanEmail,
      simulated: mailResult.simulated,
    });
  } catch (error: any) {
    console.error("POST /api/auth/forgot-password error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process forgot password request." },
      { status: 500 }
    );
  }
}
