"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { useStore, Order } from "../../context/StoreContext";
import { DeleteConfirmModal, UpdateConfirmModal } from "../components/ConfirmModal";

function formatRWF(n: number) {
  return "RWF " + n.toLocaleString("en-US");
}

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, deleteOrder } = useStore();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusNote, setStatusNote] = useState("");

  // Confirmation Modals State
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{
    status: Order["status"];
    paymentStatus?: Order["paymentStatus"];
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const currentOrder = useMemo(() => {
    if (!selectedOrder) return null;
    return orders.find((o) => o.id === selectedOrder.id) || selectedOrder;
  }, [selectedOrder, orders]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredOrders = useMemo(() => {
    let list = [...orders];

    if (statusFilter !== "all") {
      list = list.filter((o) => o.status.toLowerCase() === statusFilter.toLowerCase());
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customer.firstName.toLowerCase().includes(q) ||
          o.customer.lastName.toLowerCase().includes(q) ||
          o.customer.phone.includes(q) ||
          o.customer.district.toLowerCase().includes(q) ||
          o.customer.address.toLowerCase().includes(q)
      );
    }

    return list;
  }, [orders, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedOrders = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, safePage, pageSize]);

  const handleRequestStatusChange = (status: Order["status"]) => {
    if (!currentOrder) return;
    setPendingStatusUpdate({ status, paymentStatus: currentOrder.paymentStatus });
  };

  const handleRequestPaymentChange = (paymentStatus: Order["paymentStatus"]) => {
    if (!currentOrder) return;
    setPendingStatusUpdate({ status: currentOrder.status, paymentStatus });
  };

  const executeStatusUpdate = async () => {
    if (!currentOrder || !pendingStatusUpdate) return;
    setIsUpdating(true);
    try {
      await updateOrderStatus(
        currentOrder.id,
        pendingStatusUpdate.status,
        statusNote.trim() || undefined,
        pendingStatusUpdate.paymentStatus
      );
      showFeedback("success", `Order ${currentOrder.id} updated to "${pendingStatusUpdate.status}"!`);
      setStatusNote("");
      setPendingStatusUpdate(null);
    } catch (err: any) {
      showFeedback("error", "Failed to update order: " + (err.message || "Please try again."));
    } finally {
      setIsUpdating(false);
    }
  };

  const executeDeleteOrder = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteOrder(deleteTarget.id);
      showFeedback("success", `Order ${deleteTarget.id} deleted successfully.`);
      if (selectedOrder?.id === deleteTarget.id) {
        setSelectedOrder(null);
      }
      setDeleteTarget(null);
    } catch (err: any) {
      showFeedback("error", "Failed to delete order: " + (err.message || ""));
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "Delivered":
        return { bg: "#dcfce7", color: "#15803d" };
      case "Out for Delivery":
        return { bg: "#dbeafe", color: "#1d4ed8" };
      case "Processing":
        return { bg: "#fef3c7", color: "#b45309" };
      case "Confirmed":
        return { bg: "#e0e7ff", color: "#4338ca" };
      case "Cancelled":
        return { bg: "#fee2e2", color: "#b91c1c" };
      default:
        return { bg: "#f1f5f9", color: "#475569" };
    }
  };

  const updateSummary = useMemo(() => {
    if (!currentOrder || !pendingStatusUpdate) return [];
    const items = [];
    if (pendingStatusUpdate.status !== currentOrder.status) {
      items.push({
        label: "Fulfillment Status",
        value: `${currentOrder.status} → ${pendingStatusUpdate.status}`,
      });
    }
    if (pendingStatusUpdate.paymentStatus && pendingStatusUpdate.paymentStatus !== currentOrder.paymentStatus) {
      items.push({
        label: "Payment Status",
        value: `${currentOrder.paymentStatus} → ${pendingStatusUpdate.paymentStatus}`,
      });
    }
    if (statusNote.trim()) {
      items.push({
        label: "Dispatch Timeline Note",
        value: statusNote.trim(),
      });
    }
    return items.length > 0 ? items : [{ label: "Status", value: pendingStatusUpdate.status }];
  }, [currentOrder, pendingStatusUpdate, statusNote]);

  return (
    <div>
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div
          style={{
            position: "fixed",
            top: 24,
            right: 24,
            zIndex: 10000,
            background: feedbackMsg.type === "success" ? "#1a5c2a" : "#dc2626",
            color: "white",
            padding: "12px 20px",
            borderRadius: 12,
            boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <span>{feedbackMsg.type === "success" ? "✓" : "⚠"}</span>
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", margin: "0 0 6px 0" }}>
            Customer Orders Management
          </h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            Inspect customer delivery locations, update live order tracking status, and manage Kigali dispatches.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Order ID, name, phone, address..."
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 8,
              border: "1.5px solid #cbd5e1",
              fontSize: 13,
              width: 300,
              outline: "none",
              fontFamily: "inherit",
              background: "white",
            }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: 8, borderBottom: "1.5px solid #e2e8f0", paddingBottom: 12, marginBottom: 24, overflowX: "auto" }}>
        {[
          { id: "all", label: "All Orders", count: orders.length },
          { id: "Processing", label: "Processing", count: orders.filter((o) => o.status === "Processing").length },
          { id: "Out for Delivery", label: "Out for Delivery", count: orders.filter((o) => o.status === "Out for Delivery").length },
          { id: "Delivered", label: "Delivered", count: orders.filter((o) => o.status === "Delivered").length },
          { id: "Cancelled", label: "Cancelled", count: orders.filter((o) => o.status === "Cancelled").length },
        ].map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setCurrentPage(1);
              }}
              style={{
                background: isActive ? "#1a5c2a" : "white",
                color: isActive ? "white" : "#475569",
                border: `1px solid ${isActive ? "#1a5c2a" : "#cbd5e1"}`,
                borderRadius: 20,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "inherit",
                whiteSpace: "nowrap",
              }}
            >
              <span>{tab.label}</span>
              <span style={{ background: isActive ? "rgba(255,255,255,0.25)" : "#f1f5f9", color: isActive ? "white" : "#64748b", borderRadius: 10, padding: "1px 6px", fontSize: 10 }}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div style={{ background: "white", borderRadius: 16, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
        <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <table style={{ width: "100%", minWidth: 1080, borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <th style={{ padding: "12px 16px" }}>Order ID</th>
                <th style={{ padding: "12px 16px" }}>Date</th>
                <th style={{ padding: "12px 16px" }}>Customer</th>
                <th style={{ padding: "12px 16px" }}>Delivery Location</th>
                <th style={{ padding: "12px 16px" }}>Items</th>
                <th style={{ padding: "12px 16px" }}>Total</th>
                <th style={{ padding: "12px 16px" }}>Payment</th>
                <th style={{ padding: "12px 16px" }}>Status</th>
                <th style={{ padding: "12px 16px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ padding: "48px 16px", textAlign: "center", color: "#64748b" }}>
                    No orders found matching the filter.
                  </td>
                </tr>
              ) : (
                paginatedOrders.map((order) => {
                  const sColor = getStatusColor(order.status);
                  return (
                    <tr key={order.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "16px", fontWeight: 800, color: "#1a5c2a" }}>
                        {order.id}
                      </td>
                      <td style={{ padding: "16px", color: "#64748b", fontSize: 12 }}>
                        {order.createdAt}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <p style={{ fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>
                          {order.customer.firstName} {order.customer.lastName}
                        </p>
                        <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>
                          {order.customer.phone}
                        </p>
                      </td>
                      <td style={{ padding: "16px", color: "#334155" }}>
                        <p style={{ fontWeight: 600, margin: "0 0 2px 0" }}>{order.customer.district}, Kigali</p>
                        <p style={{ fontSize: 11, color: "#64748b", margin: 0, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {order.customer.address}
                        </p>
                      </td>
                      <td style={{ padding: "16px", color: "#475569" }}>
                        {order.items.reduce((s, i) => s + i.qty, 0)} items
                      </td>
                      <td style={{ padding: "16px", fontWeight: 800, color: "#0f172a" }}>
                        {formatRWF(order.total)}
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 4, background: order.paymentStatus === "Paid" ? "#f0fdf4" : "#fefce8", color: order.paymentStatus === "Paid" ? "#16a34a" : "#ca8a04", display: "inline-block", marginBottom: 2 }}>
                          {order.paymentStatus}
                        </span>
                        <p style={{ fontSize: 11, color: "#dc2626", fontWeight: 700, margin: 0 }}>
                          {order.paymentMethod?.includes("Momo") ? "🔴 MomoPay (00000)" : order.paymentMethod}
                        </p>
                      </td>
                      <td style={{ padding: "16px" }}>
                        <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 12, background: sColor.bg, color: sColor.color }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: "16px", whiteSpace: "nowrap" }}>
                        <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            style={{
                              background: "#1a5c2a",
                              color: "white",
                              border: "none",
                              borderRadius: 6,
                              padding: "6px 12px",
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Inspect & Update
                          </button>
                          <button
                            onClick={() => setDeleteTarget(order)}
                            style={{
                              background: "#fef2f2",
                              color: "#b91c1c",
                              border: "1px solid #fecaca",
                              borderRadius: 6,
                              padding: "6px 10px",
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredOrders.length > 0 && (
          <div
            style={{
              padding: "14px 20px",
              background: "#f8fafc",
              borderTop: "1.5px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredOrders.length)} of {filteredOrders.length} orders
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 12, color: "#94a3b8" }}>Rows:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    height: 28,
                    padding: "0 6px",
                    borderRadius: 6,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    background: "white",
                    cursor: "pointer",
                  }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>

            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={safePage === 1}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 6,
                    border: "1px solid #cbd5e1",
                    background: safePage === 1 ? "#f1f5f9" : "white",
                    color: safePage === 1 ? "#94a3b8" : "#0f172a",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: safePage === 1 ? "not-allowed" : "pointer",
                  }}
                >
                  ← Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setCurrentPage(pg)}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 6,
                      border: pg === safePage ? "1px solid #1a5c2a" : "1px solid #cbd5e1",
                      background: pg === safePage ? "#1a5c2a" : "white",
                      color: pg === safePage ? "white" : "#0f172a",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {pg}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={safePage === totalPages}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 6,
                    border: "1px solid #cbd5e1",
                    background: safePage === totalPages ? "#f1f5f9" : "white",
                    color: safePage === totalPages ? "#94a3b8" : "#0f172a",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: safePage === totalPages ? "not-allowed" : "pointer",
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Order Detail Modal / Inspector Drawer */}
      {currentOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedOrder(null);
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 20,
              width: "100%",
              maxWidth: 720,
              maxHeight: "92vh",
              overflowY: "auto",
              padding: "32px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1.5px solid #f0f0f0", paddingBottom: 18, marginBottom: 20 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Order Inspector</span>
                <h2 style={{ fontSize: 22, fontWeight: 800, color: "#1a5c2a", margin: "2px 0 0 0" }}>
                  {currentOrder.id}
                </h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", fontSize: 16, fontWeight: 700, color: "#475569" }}
              >
                ✕
              </button>
            </div>

            {/* Customer & Address Details */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24, background: "#f8fafc", padding: "18px", borderRadius: 12, border: "1px solid #e2e8f0" }}>
              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", margin: "0 0 4px 0" }}>Recipient</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>
                  {currentOrder.customer.firstName} {currentOrder.customer.lastName}
                </p>
                <p style={{ fontSize: 13, color: "#475569", margin: "0 0 2px 0" }}>Phone: {currentOrder.customer.phone}</p>
                <p style={{ fontSize: 13, color: "#475569", margin: 0 }}>Email: {currentOrder.customer.email}</p>
              </div>

              <div>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", margin: "0 0 4px 0" }}>Destination</p>
                <p style={{ fontSize: 13, color: "#0f172a", margin: "0 0 4px 0" }}>
                  <strong>{currentOrder.customer.address}</strong>
                </p>
                <p style={{ fontSize: 13, color: "#475569", margin: "0 0 4px 0" }}>
                  District: {currentOrder.customer.district}, Kigali
                </p>
                {currentOrder.customer.deliveryNote && (
                  <p style={{ fontSize: 12, color: "#b45309", background: "#fef3c7", padding: "6px 10px", borderRadius: 6, margin: "6px 0 0 0" }}>
                    Note: &quot;{currentOrder.customer.deliveryNote}&quot;
                  </p>
                )}
                <div style={{ marginTop: 10, background: "#fef2f2", border: "1px solid #fecaca", padding: "8px 12px", borderRadius: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#dc2626" }}>
                    🔴 MomoPay Verification:
                  </span>
                  <p style={{ fontSize: 11, color: "#475569", margin: "2px 0 0 0" }}>
                    Verify payment on merchant code <strong>00000 (rumwe360 Supermarket)</strong> from phone <strong>{currentOrder.customer.phone}</strong>
                  </p>
                </div>
              </div>
            </div>

            {/* Items Ordered */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: "#0f172a", marginBottom: 12 }}>
                Items to Pack ({currentOrder.items.length})
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, border: "1px solid #e2e8f0", borderRadius: 12, padding: "14px" }}>
                {currentOrder.items.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: idx < currentOrder.items.length - 1 ? "1px solid #f1f5f9" : "none", paddingBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 8, background: "#f8f9fa", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", border: "1px solid #e2e8f0" }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{ width: 38, height: 38, objectFit: "contain" }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/image/product-bananas.jpg";
                          }}
                        />
                      </div>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", margin: 0 }}>{item.name}</p>
                        <p style={{ fontSize: 12, color: "#64748b", margin: 0 }}>Qty: {item.qty} × {formatRWF(item.price)}</p>
                      </div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#1a5c2a" }}>
                      {formatRWF(item.price * item.qty)}
                    </span>
                  </div>
                ))}

                <div style={{ borderTop: "1.5px solid #e2e8f0", paddingTop: 10, display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 800, color: "#0f172a" }}>
                  <span>Total (inc. Delivery)</span>
                  <span style={{ color: "#1a5c2a" }}>{formatRWF(currentOrder.total)}</span>
                </div>
              </div>
            </div>

            {/* Change Status Workflow */}
            <div style={{ background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 14, padding: "20px", marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: "#1a5c2a", margin: 0 }}>
                  Update Order Status & Dispatch Timeline
                </h3>
                <span style={{ fontSize: 11, fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: getStatusColor(currentOrder.status).bg, color: getStatusColor(currentOrder.status).color }}>
                  Current: {currentOrder.status}
                </span>
              </div>

              <p style={{ fontSize: 12, color: "#475569", margin: "0 0 14px 0" }}>
                Select a target status below. You will be prompted with a confirmation popup before changes are applied.
              </p>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {(["Confirmed", "Processing", "Out for Delivery", "Delivered", "Cancelled"] as Order["status"][]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleRequestStatusChange(st)}
                    style={{
                      background: currentOrder.status === st ? "#1a5c2a" : "white",
                      color: currentOrder.status === st ? "white" : "#1a5c2a",
                      border: "1.5px solid #1a5c2a",
                      borderRadius: 6,
                      padding: "7px 14px",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      boxShadow: currentOrder.status === st ? "0 2px 6px rgba(26,92,42,0.2)" : "none",
                    }}
                  >
                    Set: {st}
                  </button>
                ))}
              </div>

              {/* Payment Status Quick Action */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#334155" }}>Payment:</span>
                {(["Paid", "Pending Payment", "Cash on Delivery"] as Order["paymentStatus"][]).map((pst) => (
                  <button
                    key={pst}
                    type="button"
                    onClick={() => handleRequestPaymentChange(pst)}
                    style={{
                      background: currentOrder.paymentStatus === pst ? "#e0f2fe" : "white",
                      color: currentOrder.paymentStatus === pst ? "#0369a1" : "#64748b",
                      border: `1px solid ${currentOrder.paymentStatus === pst ? "#38bdf8" : "#cbd5e1"}`,
                      borderRadius: 6,
                      padding: "4px 10px",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {pst}
                  </button>
                ))}
              </div>

              <div>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional custom dispatch note (e.g. Courier rider Mugabo departed hub)"
                  style={{
                    width: "100%",
                    height: 38,
                    padding: "0 12px",
                    borderRadius: 6,
                    border: "1px solid #cbd5e1",
                    fontSize: 12,
                    fontFamily: "inherit",
                    background: "white",
                  }}
                />
              </div>
            </div>

            {/* Timeline history */}
            <div style={{ marginBottom: 20 }}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#64748b", margin: "0 0 8px 0" }}>Tracking History</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, background: "#f8fafc", padding: 14, borderRadius: 10 }}>
                {currentOrder.trackingUpdates.map((t, i) => (
                  <div key={i} style={{ fontSize: 12, color: "#475569", display: "flex", gap: 10 }}>
                    <span style={{ fontWeight: 700, color: "#0f172a", minWidth: 100 }}>{t.time}:</span>
                    <span><strong>{t.title}</strong> — {t.description}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Close / Delete actions */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f0f0f0", paddingTop: 16 }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(currentOrder)}
                style={{ background: "none", border: "none", color: "#dc2626", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
              >
                <span>🗑</span> Delete / Archive Order
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                style={{ background: "#0f172a", color: "white", border: "none", borderRadius: 8, padding: "8px 22px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Popup */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Customer Order?"
        itemName={deleteTarget?.id || ""}
        itemDetails={deleteTarget ? `${deleteTarget.customer.firstName} ${deleteTarget.customer.lastName} • Total: ${formatRWF(deleteTarget.total)} • Status: ${deleteTarget.status}` : undefined}
        isDeleting={isDeleting}
        onConfirm={executeDeleteOrder}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Update Confirmation Modal Popup */}
      <UpdateConfirmModal
        isOpen={!!pendingStatusUpdate}
        title="Confirm Order Status Change"
        itemName={currentOrder?.id || ""}
        changesSummary={updateSummary}
        isSaving={isUpdating}
        onConfirm={executeStatusUpdate}
        onCancel={() => setPendingStatusUpdate(null)}
      />
    </div>
  );
}
