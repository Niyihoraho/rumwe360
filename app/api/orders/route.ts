import { NextRequest, NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";
import { sendOrderEmails } from "@/lib/mail";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.toLowerCase();

    // Pagination parameters
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const isPaginated = searchParams.has("page") || (searchParams.has("limit") && limitParam !== "all");

    const page = Math.max(1, parseInt(pageParam || "1", 10));
    const limit = limitParam && limitParam !== "all"
      ? Math.max(1, Math.min(100, parseInt(limitParam, 10)))
      : (isPaginated ? 10 : undefined);

    const dbConnected = await isDatabaseConnected();
    let orders: any[] = [];
    let total = 0;

    if (dbConnected) {
      const where: any = {};
      if (status && status !== "all") {
        where.status = status;
      }
      if (q) {
        where.OR = [
          { id: { contains: q, mode: "insensitive" } },
          { firstName: { contains: q, mode: "insensitive" } },
          { lastName: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
          { district: { contains: q, mode: "insensitive" } },
        ];
      }

      const [countResult, dbOrders] = await Promise.all([
        prisma.order.count({ where }),
        prisma.order.findMany({
          where,
          include: { items: true, trackingUpdates: true },
          orderBy: { createdAt: "desc" },
          skip: limit ? (page - 1) * limit : undefined,
          take: limit || undefined,
        }),
      ]);

      total = countResult;

      orders = dbOrders.map((o) => ({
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
      }));
    } else {
      let allOrders = [...memoryStore.getOrders()];

      if (status && status !== "all") {
        allOrders = allOrders.filter((o) => o.status.toLowerCase() === status.toLowerCase());
      }
      if (q) {
        allOrders = allOrders.filter(
          (o) =>
            o.id.toLowerCase().includes(q) ||
            o.customer?.firstName?.toLowerCase().includes(q) ||
            o.customer?.lastName?.toLowerCase().includes(q) ||
            o.customer?.phone?.includes(q) ||
            o.customer?.district?.toLowerCase().includes(q)
        );
      }

      total = allOrders.length;
      if (limit) {
        const startIndex = (page - 1) * limit;
        orders = allOrders.slice(startIndex, startIndex + limit);
      } else {
        orders = allOrders;
      }
    }

    const totalPages = limit ? Math.max(1, Math.ceil(total / limit)) : 1;
    const hasMore = limit ? page < totalPages : false;
    const hasPrev = limit ? page > 1 : false;

    return NextResponse.json({
      success: true,
      count: orders.length,
      total,
      page: limit ? page : 1,
      limit: limit || total,
      totalPages,
      hasMore,
      hasPrev,
      orders,
    });
  } catch (error: any) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer, items, subtotal, deliveryFee, total, paymentMethod, paymentStatus } = body;

    if (!customer || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Customer details and cart items are required" },
        { status: 400 }
      );
    }

    const orderId = "RW-" + Math.floor(10000000 + Math.random() * 90000000);
    const dateStr = new Date().toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const initialUpdate = {
      time: dateStr,
      title: "Order Placed & Confirmed",
      description: `Payment ${paymentStatus || "verified"}. Sent to Kimironko fulfillment hub.`,
    };

    const dbConnected = await isDatabaseConnected();
    let createdOrder: any = null;

    if (dbConnected) {
      const order = await prisma.order.create({
        data: {
          id: orderId,
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
          city: customer.city || "Kigali",
          district: customer.district || "Gasabo",
          deliveryNote: customer.deliveryNote || "",
          subtotal: Number(subtotal),
          deliveryFee: Number(deliveryFee) || 0,
          total: Number(total),
          paymentMethod: paymentMethod || "momo",
          paymentStatus: paymentStatus || "Paid",
          status: "Processing",
          items: {
            create: items.map((i: any) => ({
              productId: i.id ? Number(i.id) : null,
              name: i.name,
              price: Number(i.price),
              qty: Number(i.qty),
              image: i.image,
            })),
          },
          trackingUpdates: {
            create: [initialUpdate],
          },
        },
        include: { items: true, trackingUpdates: true },
      });

      createdOrder = {
        id: order.id,
        createdAt: dateStr,
        customer,
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        status: order.status,
        trackingUpdates: order.trackingUpdates,
      };
    } else {
      createdOrder = {
        id: orderId,
        createdAt: dateStr,
        customer,
        items,
        subtotal,
        deliveryFee: deliveryFee || 0,
        total,
        paymentMethod: paymentMethod || "momo",
        paymentStatus: paymentStatus || "Paid",
        status: "Processing",
        trackingUpdates: [initialUpdate],
      };

      const existing = memoryStore.getOrders();
      memoryStore.setOrders([createdOrder, ...existing]);
    }

    // Trigger SMTP emails for customer confirmation and admin notification
    let emailStatus = null;
    try {
      emailStatus = await sendOrderEmails(createdOrder);
    } catch (mailErr: any) {
      console.error("[Orders] Error invoking sendOrderEmails:", mailErr?.message);
    }

    return NextResponse.json({ success: true, order: createdOrder, emailStatus }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
