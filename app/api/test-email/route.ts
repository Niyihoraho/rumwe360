import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { sendOrderEmails } from "@/lib/mail";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const host = process.env.SMTP_HOST || "";
  const user = process.env.SMTP_USER || "";
  const hasPass = Boolean(process.env.SMTP_PASS);
  const port = process.env.SMTP_PORT || "465";
  const adminEmail = process.env.ADMIN_EMAIL || "";

  const isConfigured = Boolean(host && user && hasPass);

  return NextResponse.json({
    configured: isConfigured,
    smtp: {
      host,
      port,
      user: user ? `${user.substring(0, 3)}...` : "(not set)",
      hasPass,
      adminEmail,
    },
    message: isConfigured
      ? "SMTP configuration is present. POST to this endpoint with { email: 'your@email.com' } to test live delivery."
      : "SMTP is not fully configured. Please set SMTP_USER and SMTP_PASS in your .env file.",
  });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const testTo = body.email || process.env.ADMIN_EMAIL || "test@rumwe360.rw";

    const sampleOrder = {
      id: "TEST-" + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      customer: {
        firstName: "Test",
        lastName: "Customer",
        email: testTo,
        phone: "+250 788 000 111",
        address: "KG 123 St, Kimironko",
        city: "Kigali",
        district: "Gasabo",
        deliveryNote: "This is an automated test order to verify SMTP email delivery.",
      },
      items: [
        {
          id: 1,
          name: "Fresh Rwandan Bananas (1kg)",
          price: 1800,
          qty: 2,
        },
        {
          id: 2,
          name: "Red Plum Tomatoes (1kg)",
          price: 2500,
          qty: 1,
        },
      ],
      subtotal: 6100,
      deliveryFee: 1500,
      total: 7600,
      paymentMethod: "MTN Mobile Money",
      paymentStatus: "Paid",
      status: "Processing",
    };

    const result = await sendOrderEmails(sampleOrder);

    return NextResponse.json({
      success: result.customerSent || result.adminSent,
      result,
      sampleOrder,
      testRecipient: testTo,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
