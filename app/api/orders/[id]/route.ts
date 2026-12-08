import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const dbConnected = await isDatabaseConnected();

    let order: any = null;

    if (dbConnected) {
      const o = await prisma.order.findFirst({
        where: {
          OR: [
            { id: { equals: id, mode: "insensitive" } },
            { phone: { contains: id } },
            { email: { equals: id, mode: "insensitive" } },
          ],
        },
        include: { items: true, trackingUpdates: { orderBy: { createdAt: "asc" } } },
      });

      if (o) {
        order = {
          id: o.id,
          createdAt: o.createdAt.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          customer: {
            firstName: o.firstName,
            lastName: o.lastName,
            email: o.email,
            phone: o.phone,
            address: o.address,
            city: o.city,
            district: o.district,
            deliveryNote: o.deliveryNote,
          },
          items: o.items,
          subtotal: o.subtotal,
          deliveryFee: o.deliveryFee,
          total: o.total,
          paymentMethod: o.paymentMethod,
          paymentStatus: o.paymentStatus,
          status: o.status,
          trackingUpdates: o.trackingUpdates,
        };
      }
    } else {
      const q = id.trim().toLowerCase();
      order = memoryStore.getOrders().find(
        (o) =>
          o.id.toLowerCase() === q ||
          o.customer?.phone?.replace(/\s+/g, "").includes(q) ||
          o.customer?.email?.toLowerCase() === q
      );
    }

    if (!order) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error("GET /api/orders/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { status, note, paymentStatus } = body;

    const now = new Date().toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      month: "short",
      day: "numeric",
    });

    const defaultNotes: Record<string, string> = {
      Confirmed: "Order verified and accepted by kitchen dispatch.",
      Processing: "Fresh produce inspected and packed in temperature-controlled bag.",
      "Out for Delivery": "Courier rider picked up order and is on the way to address.",
      Delivered: "Delivered successfully to customer.",
      Cancelled: "Order has been cancelled.",
    };

    const trackingTitle = status ? `Status: ${status}` : "Order Updated";
    const trackingDesc = note || (status ? defaultNotes[status] : "Order details updated.") || "Status updated.";

    const dbConnected = await isDatabaseConnected();
    let updated: any = null;

    if (dbConnected) {
      const updateData: any = {};
      if (status) updateData.status = status;
      if (paymentStatus) updateData.paymentStatus = paymentStatus;

      if (status || note) {
        updateData.trackingUpdates = {
          create: {
            time: now,
            title: trackingTitle,
            description: trackingDesc,
          },
        };
      }

      await prisma.order.update({
        where: { id },
        data: updateData,
      });

      const o = await prisma.order.findUnique({
        where: { id },
        include: { items: true, trackingUpdates: { orderBy: { createdAt: "asc" } } },
      });

      if (o) {
        updated = {
          id: o.id,
          createdAt: o.createdAt.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: o.status,
          paymentStatus: o.paymentStatus,
          paymentMethod: o.paymentMethod,
          subtotal: o.subtotal,
          deliveryFee: o.deliveryFee,
          total: o.total,
          customer: {
            firstName: o.firstName,
            lastName: o.lastName,
            email: o.email,
            phone: o.phone,
            address: o.address,
            city: o.city,
            district: o.district,
            deliveryNote: o.deliveryNote,
          },
          items: o.items,
          trackingUpdates: o.trackingUpdates,
        };
      }
    }

    // Keep memoryStore in sync
    const orders = memoryStore.getOrders();
    const idx = orders.findIndex((o) => o.id === id);
    if (idx !== -1) {
      const existing = orders[idx];
      const newUpdates = status || note
        ? [...(existing.trackingUpdates || []), { time: now, title: trackingTitle, description: trackingDesc }]
        : existing.trackingUpdates;

      orders[idx] = {
        ...existing,
        status: status || existing.status,
        paymentStatus: paymentStatus || existing.paymentStatus,
        trackingUpdates: newUpdates,
      };
      if (!updated) updated = orders[idx];
    }

    if (!updated) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updated });
  } catch (error: any) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const dbConnected = await isDatabaseConnected();

    if (dbConnected) {
      const existing = await prisma.order.findUnique({ where: { id } });
      if (existing) {
        await prisma.order.delete({
          where: { id },
        });
      }
    }

    // Keep memoryStore in sync
    const orders = memoryStore.getOrders().filter((o) => o.id !== id);
    memoryStore.setOrders(orders);

    return NextResponse.json({ success: true, message: `Order ${id} deleted successfully` });
  } catch (error: any) {
    console.error("DELETE /api/orders/[id] error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
