import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function GET() {
  try {
    const dbConnected = await isDatabaseConnected();
    let subscribers: any[] = [];

    if (dbConnected) {
      subscribers = await prisma.newsletterSubscriber.findMany({
        orderBy: { subscribedAt: "desc" },
      });
    } else {
      subscribers = memoryStore.getSubscribers().map((email: string, idx: number) => ({
        id: idx + 1,
        email,
        subscribedAt: new Date().toISOString(),
      }));
    }

    return NextResponse.json({ success: true, count: subscribers.length, subscribers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid email address is required" },
        { status: 400 }
      );
    }

    const dbConnected = await isDatabaseConnected();
    let subscriber: any;

    if (dbConnected) {
      // Upsert — ignore if already exists
      const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { success: false, error: "Email already subscribed" },
          { status: 409 }
        );
      }
      subscriber = await prisma.newsletterSubscriber.create({
        data: { email },
      });
    } else {
      const existing = memoryStore.getSubscribers().includes(email);
      if (existing) {
        return NextResponse.json(
          { success: false, error: "Email already subscribed" },
          { status: 409 }
        );
      }
      memoryStore.addSubscriber(email);
      subscriber = { email, subscribedAt: new Date().toISOString() };
    }

    return NextResponse.json({ success: true, subscriber }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
