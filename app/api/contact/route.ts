import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const dbConnected = await isDatabaseConnected();

    let inquiries: any[] = [];

    if (dbConnected) {
      const where: any = {};
      if (status && status !== "all") where.status = status;
      inquiries = await prisma.contactInquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
      });
    } else {
      inquiries = [...memoryStore.getInquiries()];
      if (status && status !== "all") {
        inquiries = inquiries.filter((i) => i.status === status);
      }
    }

    return NextResponse.json({ success: true, count: inquiries.length, inquiries });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, error: "Name, email, and message are required" },
        { status: 400 }
      );
    }

    const dbConnected = await isDatabaseConnected();
    let inquiry: any;

    if (dbConnected) {
      inquiry = await prisma.contactInquiry.create({
        data: {
          name,
          email,
          phone: phone || "",
          subject: subject || "order",
          message,
          status: "New",
        },
      });
    } else {
      inquiry = {
        id: Date.now(),
        name,
        email,
        phone: phone || "",
        subject: subject || "order",
        message,
        status: "New",
        createdAt: new Date().toISOString(),
      };
      memoryStore.addInquiry(inquiry);
    }

    return NextResponse.json({ success: true, inquiry }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
