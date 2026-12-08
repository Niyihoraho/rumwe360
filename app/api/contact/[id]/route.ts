import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const inqId = Number(id);
    const body = await request.json();
    const { status } = body;

    const dbConnected = await isDatabaseConnected();
    let updated: any = null;

    if (dbConnected) {
      updated = await prisma.contactInquiry.update({
        where: { id: inqId },
        data: { status },
      });
    } else {
      const inquiries = memoryStore.getInquiries();
      const idx = inquiries.findIndex((i: any) => i.id === inqId);
      if (idx !== -1) {
        inquiries[idx] = { ...inquiries[idx], status };
        updated = inquiries[idx];
      }
    }

    if (!updated) {
      return NextResponse.json({ success: false, error: "Inquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, inquiry: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const inqId = Number(id);
    const dbConnected = await isDatabaseConnected();

    if (dbConnected) {
      await prisma.contactInquiry.delete({ where: { id: inqId } });
    } else {
      const inquiries = memoryStore.getInquiries().filter((i: any) => i.id !== inqId);
      // rebuild
      const store = memoryStore.getInquiries();
      store.splice(0, store.length, ...inquiries);
    }

    return NextResponse.json({ success: true, message: `Inquiry ${id} deleted` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
