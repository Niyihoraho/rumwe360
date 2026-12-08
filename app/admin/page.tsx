"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore, Order } from "../context/StoreContext";
import { useState, useEffect } from "react";
import { UpdateConfirmModal } from "./components/ConfirmModal";

function formatRWF(n: number) {
  return "RWF " + n.toLocaleString("en-US");
}

export default function AdminDashboardPage() {
  const { orders, products, categories, updateOrderStatus, isLoading } = useStore();
  const [stats, setStats] = useState<any>(null);
  const [pendingStatus, setPendingStatus] = useState<{
    orderId: string;
    status: Order["status"];
    prevStatus: Order["status"];
  } | null>(null);
  const [isSavingStatus, setIsSavingStatus] = useState(false);


  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { if (d.success) setStats(d.stats); })
      .catch(() => {});
  }, [orders]); // re-fetch whenever orders change

  const totalRevenue = stats?.totalRevenue ?? orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrders = stats?.activeOrders ?? orders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length;
  const deliveredOrders = stats?.deliveredOrders ?? orders.filter((o) => o.status === "Delivered").length;

  return (
    <div>
      {/* Title */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
          Operations Dashboard
        </h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
          Real-time summary of sales, orders, and grocery inventory for Rumwe360 Kigali.
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20, marginBottom: 32 }}>
        <div style={{ background: "white", borderRadius: 14, padding: "20px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px 0" }}>
            Total Revenue
          </p>
          <p style={{ fontSize: 26, fontWeight: 800, color: "#1a5c2a", margin: "0 0 6px 0" }}>
            {formatRWF(totalRevenue)}
          </p>
          <span style={{ fontSize: 12, color: "#16a34a", fontWeight: 600 }}>
            ↑ MoMo, Airtel & Card Sales
          </span>
        </div>

        <div style={{ background: "white", borderRadius: 14, padding: "20px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px 0" }}>
            Active Orders
          </p>
          <p style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
            {activeOrders}
          </p>
          <span style={{ fontSize: 12, color: "#f59e0b", fontWeight: 600 }}>
            In Fulfillment & Transit
          </span>
        </div>

        <div style={{ background: "white", borderRadius: 14, padding: "20px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px 0" }}>
            Delivered Orders
          </p>
          <p style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
            {deliveredOrders}
          </p>
          <span style={{ fontSize: 12, color: "#16a34a", fontWeight: 600 }}>
            ✓ Successfully Completed
          </span>
        </div>

        <div style={{ background: "white", borderRadius: 14, padding: "20px", border: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 8px 0" }}>
            Active Products
          </p>
          <p style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
            {products.length}
          </p>
          <span style={{ fontSize: 12, color: "#64748b" }}>
            Across {categories.length} Categories
          </span>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
        <Link
          href="/admin/orders"
          style={{
            background: "#f0fdf4",
            border: "1.5px solid #bbf7d0",
            borderRadius: 12,
            padding: "18px 20px",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p style={{ fontSize: 15, fontWeight: 800, color: "#1a5c2a", margin: "0 0 2px 0" }}>Manage Customer Orders</p>
            <p style={{ fontSize: 12, color: "#4a5568", margin: 0 }}>View addresses, items & update dispatch</p>
          </div>
          <span style={{ fontSize: 18, color: "#1a5c2a" }}>→</span>
        </Link>

        <Link
          href="/admin/products"
          style={{
            background: "#eff6ff",
            border: "1.5px solid #bfdbfe",
            borderRadius: 12,
            padding: "18px 20px",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p style={{ fontSize: 15, fontWeight: 800, color: "#1e40af", margin: "0 0 2px 0" }}>Product Catalog</p>
            <p style={{ fontSize: 12, color: "#4a5568", margin: 0 }}>Add fresh produce, change prices, update stock</p>
          </div>
          <span style={{ fontSize: 18, color: "#1e40af" }}>→</span>
        </Link>

        <Link
          href="/admin/categories"
          style={{
            background: "#fefce8",
            border: "1.5px solid #fef08a",
            borderRadius: 12,
            padding: "18px 20px",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p style={{ fontSize: 15, fontWeight: 800, color: "#854d0e", margin: "0 0 2px 0" }}>Category Sections</p>
            <p style={{ fontSize: 12, color: "#4a5568", margin: 0 }}>Create or organize department categories</p>
          </div>
          <span style={{ fontSize: 18, color: "#854d0e" }}>→</span>
        </Link>
      </div>

      {/* Recent Orders Section */}
      <div style={{ background: "white", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px", marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", margin: "0 0 4px 0" }}>
              Recent Customer Orders
            </h2>
            <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>
              Live customer orders from checkout. You can update their status below.
            </p>
          </div>
          <Link
            href="/admin/orders"
            style={{ fontSize: 13, fontWeight: 700, color: "#1a5c2a", textDecoration: "none" }}
          >
            View All ({orders.length}) →
          </Link>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1.5px solid #e2e8f0", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <th style={{ padding: "10px 12px" }}>Order ID</th>
                <th style={{ padding: "10px 12px" }}>Customer</th>
                <th style={{ padding: "10px 12px" }}>Kigali District</th>
                <th style={{ padding: "10px 12px" }}>Items</th>
                <th style={{ padding: "10px 12px" }}>Total</th>
                <th style={{ padding: "10px 12px" }}>Payment</th>
                <th style={{ padding: "10px 12px" }}>Status</th>
                <th style={{ padding: "10px 12px" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "14px 12px", fontWeight: 700, color: "#1a5c2a" }}>
                    {order.id}
                  </td>
                  <td style={{ padding: "14px 12px" }}>
                    <p style={{ fontWeight: 600, color: "#0f172a", margin: "0 0 2px 0" }}>
                      {order.customer.firstName} {order.customer.lastName}
                    </p>
                    <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>
                      {order.customer.phone}
                    </p>
                  </td>
                  <td style={{ padding: "14px 12px", color: "#334155" }}>
                    {order.customer.district}
                  </td>
                  <td style={{ padding: "14px 12px", color: "#64748b" }}>
                    {order.items.reduce((s, i) => s + i.qty, 0)} items
                  </td>
                  <td style={{ padding: "14px 12px", fontWeight: 700, color: "#0f172a" }}>
                    {formatRWF(order.total)}
                  </td>
                  <td style={{ padding: "14px 12px" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: order.paymentStatus === "Paid" ? "#f0fdf4" : "#fefce8", color: order.paymentStatus === "Paid" ? "#16a34a" : "#ca8a04" }}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td style={{ padding: "14px 12px" }}>
                    <select
                      value={order.status}
                      onChange={(e) => {
                        const newStatus = e.target.value as Order["status"];
                        if (newStatus !== order.status) {
                          setPendingStatus({ orderId: order.id, status: newStatus, prevStatus: order.status });
                        }
                      }}
                      style={{
                        padding: "4px 8px",
                        borderRadius: 6,
                        border: "1px solid #cbd5e1",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#0f172a",
                        background:
                          order.status === "Delivered"
                            ? "#dcfce7"
                            : order.status === "Out for Delivery"
                            ? "#dbeafe"
                            : "#fef3c7",
                        cursor: "pointer",
                      }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Processing">Processing</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td style={{ padding: "14px 12px" }}>
                    <Link
                      href={`/admin/orders`}
                      style={{ color: "#1a5c2a", fontWeight: 700, textDecoration: "none", fontSize: 12 }}
                    >
                      Details →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Confirmation Modal Popup */}
      <UpdateConfirmModal
        isOpen={!!pendingStatus}
        title="Confirm Order Status Change"
        itemName={pendingStatus?.orderId || ""}
        changesSummary={
          pendingStatus
            ? [{ label: "Status Transition", value: `${pendingStatus.prevStatus} → ${pendingStatus.status}` }]
            : []
        }
        isSaving={isSavingStatus}
        onConfirm={async () => {
          if (!pendingStatus) return;
          setIsSavingStatus(true);
          try {
            await updateOrderStatus(pendingStatus.orderId, pendingStatus.status);
            setPendingStatus(null);
          } catch (err: any) {
            alert("Failed to update status: " + (err.message || ""));
          } finally {
            setIsSavingStatus(false);
          }
        }}
        onCancel={() => setPendingStatus(null)}
      />
    </div>
  );
}
