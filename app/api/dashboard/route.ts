import { NextResponse } from "next/server";
import { prisma, isDatabaseConnected } from "@/lib/prisma";
import { memoryStore } from "@/lib/dbStore";

export async function GET() {
  try {
    const dbConnected = await isDatabaseConnected();

    let stats = {
      totalOrders: 0,
      totalRevenue: 0,
      activeOrders: 0,
      deliveredOrders: 0,
      totalProducts: 0,
      totalCategories: 0,
      totalInquiries: 0,
      totalSubscribers: 0,
      recentOrders: [] as any[],
      ordersByStatus: {} as Record<string, number>,
      revenueBreakdown: {
        momo: 0,
        airtel: 0,
        card: 0,
        cod: 0,
      },
    };

    if (dbConnected) {
      const [orders, products, categories, inquiries, subscribers] = await Promise.all([
        prisma.order.findMany({
          include: { items: true },
          orderBy: { createdAt: "desc" },
        }),
        prisma.product.count(),
        prisma.category.count(),
        prisma.contactInquiry.count(),
        prisma.newsletterSubscriber.count(),
      ]);

      const statusCounts: Record<string, number> = {};
      let totalRevenue = 0;
      let activeOrders = 0;
      let deliveredOrders = 0;
      const revenueBreakdown = { momo: 0, airtel: 0, card: 0, cod: 0 };

      for (const o of orders) {
        statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
        totalRevenue += o.total;
        if (o.status === "Delivered") deliveredOrders++;
        else if (o.status !== "Cancelled") activeOrders++;

        const method = o.paymentMethod as keyof typeof revenueBreakdown;
        if (method in revenueBreakdown) revenueBreakdown[method] += o.total;
      }

      stats = {
        totalOrders: orders.length,
        totalRevenue,
        activeOrders,
        deliveredOrders,
        totalProducts: products,
        totalCategories: categories,
        totalInquiries: inquiries,
        totalSubscribers: subscribers,
        recentOrders: orders.slice(0, 5).map((o) => ({
          id: o.id,
          createdAt: o.createdAt.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          customer: `${o.firstName} ${o.lastName}`,
          total: o.total,
          status: o.status,
          paymentMethod: o.paymentMethod,
        })),
        ordersByStatus: statusCounts,
        revenueBreakdown,
      };
    } else {
      const orders = memoryStore.getOrders();
      const products = memoryStore.getProducts();
      const categories = memoryStore.getCategories();
      const inquiries = memoryStore.getInquiries();
      const subscribers = memoryStore.getSubscribers();

      const statusCounts: Record<string, number> = {};
      let totalRevenue = 0;
      let activeOrders = 0;
      let deliveredOrders = 0;
      const revenueBreakdown = { momo: 0, airtel: 0, card: 0, cod: 0 };

      for (const o of orders) {
        statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
        totalRevenue += o.total;
        if (o.status === "Delivered") deliveredOrders++;
        else if (o.status !== "Cancelled") activeOrders++;

        const method = o.paymentMethod as keyof typeof revenueBreakdown;
        if (method in revenueBreakdown) revenueBreakdown[method] += o.total;
      }

      stats = {
        totalOrders: orders.length,
        totalRevenue,
        activeOrders,
        deliveredOrders,
        totalProducts: products.length,
        totalCategories: categories.length,
        totalInquiries: inquiries.length,
        totalSubscribers: subscribers.length,
        recentOrders: orders.slice(0, 5).map((o) => ({
          id: o.id,
          createdAt: o.createdAt,
          customer: `${o.customer?.firstName || ""} ${o.customer?.lastName || ""}`.trim(),
          total: o.total,
          status: o.status,
          paymentMethod: o.paymentMethod,
        })),
        ordersByStatus: statusCounts,
        revenueBreakdown,
      };
    }

    return NextResponse.json({ success: true, stats });
  } catch (error: any) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
