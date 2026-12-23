"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { useStore, Product } from "../../context/StoreContext";
import { DeleteConfirmModal, UpdateConfirmModal } from "../components/ConfirmModal";
import { ImageUploadField } from "../components/ImageUploadField";

function formatRWF(n: number) {
  return "RWF " + n.toLocaleString("en-US");
}

const AVAILABLE_IMAGES = [
  { label: "Avocado", path: "/image/product-avocado.jpg" },
  { label: "Bananas", path: "/image/product-bananas.jpg" },
  { label: "Carrots", path: "/image/product-carrots.jpg" },
  { label: "Crisp Apples", path: "/image/product-apples.jpg" },
  { label: "Lettuce", path: "/image/product-lettuce.jpg" },
  { label: "Milk", path: "/image/product-milk.jpg" },
  { label: "Oil", path: "/image/product-oil.jpg" },
  { label: "Rice", path: "/image/product-rice.jpg" },
  { label: "Rwandan Coffee", path: "/image/product-coffee.jpg" },
  { label: "Tomatoes", path: "/image/product-tomatoes.jpg" },
];

export default function AdminProductsPage() {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();

  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Confirmation Modals State
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isUpdateConfirmOpen, setIsUpdateConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form State for Add / Edit
  const [form, setForm] = useState({
    name: "",
    category: "Fruits & Vegetables",
    categorySlug: "fruits-vegetables",
    subcategoryName: "",
    subcategorySlug: "",
    price: 2000,
    unit: "1 kg",
    origin: "Musanze, Rwanda",
    fresh: true,
    stockCount: 50,
    image: "/image/product-bananas.jpg",
    description: "",
  });

  const topLevelCategories = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories]
  );

  const availableSubcategories = useMemo(() => {
    const parent = topLevelCategories.find((c) => c.slug === form.categorySlug);
    if (!parent) return [];
    if (parent.subcategories && parent.subcategories.length > 0) return parent.subcategories;
    return categories.filter((c) => c.parentId === parent.id);
  }, [topLevelCategories, categories, form.categorySlug]);

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (selectedCat !== "all") {
      list = list.filter((p) => p.categorySlug === selectedCat);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, selectedCat, search]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, safePage, pageSize]);

  const openAddModal = () => {
    const firstCat = topLevelCategories[0] || categories[0];
    setForm({
      name: "",
      category: firstCat?.name || "Fruits & Vegetables",
      categorySlug: firstCat?.slug || "fruits-vegetables",
      subcategoryName: "",
      subcategorySlug: "",
      price: 2000,
      unit: "1 kg",
      origin: "Musanze, Rwanda",
      fresh: true,
      stockCount: 50,
      image: AVAILABLE_IMAGES[0].path,
      description: "Naturally grown, freshly harvested Rwandan farm produce.",
    });
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEditModal = (p: Product) => {
    setForm({
      name: p.name,
      category: p.category,
      categorySlug: p.categorySlug,
      subcategoryName: p.subcategoryName || "",
      subcategorySlug: p.subcategorySlug || "",
      price: p.price,
      unit: p.unit,
      origin: p.origin,
      fresh: p.fresh,
      stockCount: p.stockCount,
      image: p.image,
      description: p.description,
    });
    setEditingProduct(p);
    setIsFormOpen(true);
  };

  // When form is submitted:
  // If editing, open Update Confirmation Modal first.
  // If creating new, save directly.
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingProduct) {
      setIsUpdateConfirmOpen(true);
    } else {
      executeSaveProduct();
    }
  };

  const executeSaveProduct = async () => {
    setIsSaving(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          name: form.name.trim(),
          category: form.category,
          categoryName: form.category,
          categorySlug: form.categorySlug,
          subcategoryName: form.subcategoryName || null,
          subcategorySlug: form.subcategorySlug || null,
          price: Number(form.price),
          priceDisplay: formatRWF(Number(form.price)),
          unit: form.unit.trim(),
          origin: form.origin.trim(),
          fresh: form.fresh,
          stockCount: Number(form.stockCount),
          image: form.image,
          description: form.description.trim(),
        });
        showFeedback("success", `Product "${form.name}" updated successfully!`);
      } else {
        await addProduct({
          name: form.name.trim(),
          category: form.category,
          categoryName: form.category,
          categorySlug: form.categorySlug,
          subcategoryName: form.subcategoryName || null,
          subcategorySlug: form.subcategorySlug || null,
          price: Number(form.price),
          priceDisplay: formatRWF(Number(form.price)),
          rating: 4.8,
          reviews: 1,
          fresh: form.fresh,
          image: form.image,
          bg: "#f8f9fa",
          description: form.description.trim(),
          unit: form.unit.trim(),
          origin: form.origin.trim(),
          inStock: Number(form.stockCount) > 0,
          stockCount: Number(form.stockCount),
          featured: true,
        });
        showFeedback("success", `New product "${form.name}" added to catalog!`);
      }

      setIsUpdateConfirmOpen(false);
      setIsFormOpen(false);
      setEditingProduct(null);
    } catch (err: any) {
      showFeedback("error", "Error saving product: " + (err.message || "Please check details."));
    } finally {
      setIsSaving(false);
    }
  };

  const executeDeleteProduct = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      showFeedback("success", `Product "${deleteTarget.name}" deleted from store.`);
      setDeleteTarget(null);
    } catch (err: any) {
      showFeedback("error", "Failed to delete product: " + (err.message || ""));
    } finally {
      setIsDeleting(false);
    }
  };

  const updateChangesSummary = useMemo(() => {
    if (!editingProduct) return [];
    const changes: { label: string; value: string }[] = [];
    if (form.name !== editingProduct.name) changes.push({ label: "Name", value: form.name });
    if (form.price !== editingProduct.price) changes.push({ label: "Price", value: formatRWF(form.price) });
    if (form.stockCount !== editingProduct.stockCount) changes.push({ label: "Stock Count", value: `${form.stockCount} units` });
    if (form.category !== editingProduct.category) changes.push({ label: "Category", value: form.category });
    if (form.fresh !== editingProduct.fresh) changes.push({ label: "Fresh Status", value: form.fresh ? "Yes (Fresh)" : "No" });
    if (form.unit !== editingProduct.unit) changes.push({ label: "Packaging / Unit", value: form.unit });
    if (form.origin !== editingProduct.origin) changes.push({ label: "Origin", value: form.origin });
    if (form.image !== editingProduct.image) changes.push({ label: "Image Updated", value: "New photo selected" });
    return changes.length > 0 ? changes : [{ label: "Details", value: "Re-confirming product specs" }];
  }, [form, editingProduct]);

  const lbl: React.CSSProperties = {
    fontSize: 12,
    fontWeight: 700,
    color: "#334155",
    marginBottom: 6,
    display: "block",
  };

  const inp: React.CSSProperties = {
    width: "100%",
    height: 40,
    padding: "0 12px",
    borderRadius: 8,
    border: "1.5px solid #cbd5e1",
    fontSize: 13,
    outline: "none",
    fontFamily: "inherit",
    background: "#fafafa",
  };

  return (
    <div>
      {/* Toast Feedback Notification */}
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
            animation: "slideIn 0.2s ease-out",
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
            Product Catalog Management
          </h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            Insert, upload photos, edit pricing and stock counts, and delete groceries with live website synchronization.
          </p>
        </div>

        <button
          onClick={openAddModal}
          style={{
            background: "#1a5c2a",
            color: "white",
            border: "none",
            borderRadius: 8,
            padding: "10px 20px",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            boxShadow: "0 2px 8px rgba(26,92,42,0.25)",
          }}
        >
          <span style={{ fontSize: 16 }}>+</span> Add New Product
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search products by name, origin..."
            style={{ ...inp, width: 260 }}
          />

          <select
            value={selectedCat}
            onChange={(e) => {
              setSelectedCat(e.target.value);
              setCurrentPage(1);
            }}
            style={{ ...inp, width: 200, cursor: "pointer" }}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>
          Total: {filteredProducts.length} items
        </span>
      </div>

      {/* Products Table */}
      <div style={{ background: "white", borderRadius: 16, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
        <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              <th style={{ padding: "12px 16px" }}>Product</th>
              <th style={{ padding: "12px 16px" }}>Category</th>
              <th style={{ padding: "12px 16px" }}>Price (RWF)</th>
              <th style={{ padding: "12px 16px" }}>Unit</th>
              <th style={{ padding: "12px 16px" }}>Origin</th>
              <th style={{ padding: "12px 16px" }}>Fresh</th>
              <th style={{ padding: "12px 16px" }}>Stock</th>
              <th style={{ padding: "12px 16px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: "40px 16px", textAlign: "center", color: "#64748b" }}>
                  No products found. Click &quot;Add New Product&quot; to insert one.
                </td>
              </tr>
            ) : (
              paginatedProducts.map((p) => (
                <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 8, background: "#f8f9fa", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", border: "1px solid #e2e8f0", flexShrink: 0 }}>
                        <img
                          src={p.image}
                          alt={p.name}
                          style={{ width: 38, height: 38, objectFit: "contain" }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/image/product-bananas.jpg";
                          }}
                        />
                      </div>
                      <div>
                        <p style={{ fontWeight: 700, color: "#0f172a", margin: "0 0 2px 0" }}>{p.name}</p>
                        <p style={{ fontSize: 11, color: "#64748b", margin: 0 }}>Rating: ★ {p.rating} ({p.reviews})</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 16px", color: "#475569" }}>
                    {p.category}
                  </td>
                  <td style={{ padding: "14px 16px", fontWeight: 800, color: "#1a5c2a" }}>
                    {p.priceDisplay}
                  </td>
                  <td style={{ padding: "14px 16px", color: "#64748b" }}>
                    {p.unit}
                  </td>
                  <td style={{ padding: "14px 16px", color: "#64748b", fontSize: 12 }}>
                    {p.origin}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    {p.fresh ? (
                      <span style={{ fontSize: 11, fontWeight: 800, color: "#16a34a", background: "#f0fdf4", padding: "2px 8px", borderRadius: 4 }}>
                        YES
                      </span>
                    ) : (
                      <span style={{ fontSize: 11, color: "#94a3b8" }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{ fontWeight: 700, color: p.stockCount < 20 ? "#e53e3e" : "#0f172a" }}>
                      {p.stockCount} units
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
                      <button
                        onClick={() => openEditModal(p)}
                        style={{
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          border: "1px solid #bfdbfe",
                          borderRadius: 6,
                          padding: "5px 12px",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        style={{
                          background: "#fef2f2",
                          color: "#b91c1c",
                          border: "1px solid #fecaca",
                          borderRadius: 6,
                          padding: "5px 12px",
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
              ))
            )}
          </tbody>
        </table>
        </div>

        {/* Pagination Footer */}
        {filteredProducts.length > 0 && (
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
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredProducts.length)} of {filteredProducts.length} items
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

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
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
            if (e.target === e.currentTarget) setIsFormOpen(false);
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: 20,
              width: "100%",
              maxWidth: 640,
              maxHeight: "92vh",
              overflowY: "auto",
              padding: "32px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1.5px solid #f0f0f0", paddingBottom: 16, marginBottom: 20 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#1a5c2a", textTransform: "uppercase" }}>
                  {editingProduct ? "Catalog Editor" : "New Entry"}
                </span>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "2px 0 0 0" }}>
                  {editingProduct ? `Edit ${editingProduct.name}` : "Add New Grocery Product"}
                </h2>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", fontSize: 16, color: "#64748b" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <label style={lbl}>Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Fresh Hass Avocados"
                  style={inp}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <label style={lbl}>Category *</label>
                  <select
                    value={form.categorySlug}
                    onChange={(e) => {
                      const c = topLevelCategories.find((cat) => cat.slug === e.target.value);
                      setForm({
                        ...form,
                        categorySlug: e.target.value,
                        category: c?.name || "Fruits & Vegetables",
                        subcategorySlug: "",
                        subcategoryName: "",
                      });
                    }}
                    style={inp}
                  >
                    {topLevelCategories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={lbl}>Retail Price (RWF) *</label>
                  <input
                    type="number"
                    required
                    min={100}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    placeholder="2500"
                    style={inp}
                  />
                </div>
              </div>

              {availableSubcategories.length > 0 && (
                <div>
                  <label style={lbl}>Subcategory (Optional)</label>
                  <select
                    value={form.subcategorySlug}
                    onChange={(e) => {
                      const sub = availableSubcategories.find((s) => s.slug === e.target.value);
                      setForm({
                        ...form,
                        subcategorySlug: e.target.value,
                        subcategoryName: sub?.name || "",
                      });
                    }}
                    style={inp}
                  >
                    <option value="">None (General {form.category})</option>
                    {availableSubcategories.map((sub) => (
                      <option key={sub.id} value={sub.slug}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <label style={lbl}>Unit / Packaging *</label>
                  <input
                    type="text"
                    required
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    placeholder="e.g. 1 kg, 1 Litre, 1 bunch"
                    style={inp}
                  />
                </div>
                <div>
                  <label style={lbl}>Farm Origin</label>
                  <input
                    type="text"
                    value={form.origin}
                    onChange={(e) => setForm({ ...form, origin: e.target.value })}
                    placeholder="e.g. Musanze, Rwanda"
                    style={inp}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <label style={lbl}>Stock Quantity in Hub</label>
                  <input
                    type="number"
                    min={0}
                    value={form.stockCount}
                    onChange={(e) => setForm({ ...form, stockCount: Number(e.target.value) })}
                    style={inp}
                  />
                </div>
                <div style={{ display: "flex", alignItems: "center", paddingTop: 20 }}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 700, color: "#1a5c2a", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={form.fresh}
                      onChange={(e) => setForm({ ...form, fresh: e.target.checked })}
                      style={{ width: 18, height: 18, accentColor: "#1a5c2a" }}
                    />
                    Mark as &quot;Fresh Farm Harvest&quot;
                  </label>
                </div>
              </div>

              {/* Upload Image Section with Presets & Computer Upload */}
              <ImageUploadField
                label="Product Image (Upload from Computer, Presets or URL)"
                value={form.image}
                onChange={(newUrl) => setForm({ ...form, image: newUrl })}
                presets={AVAILABLE_IMAGES}
                folder="rumwe360/products"
              />

              <div>
                <label style={lbl}>Product Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe taste, harvest origin, and quality notes for Kigali buyers..."
                  style={{ ...inp, height: 75, paddingTop: 8 }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 12, borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  style={{ background: "#f1f5f9", color: "#475569", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: "#1a5c2a",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    padding: "10px 24px",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(26,92,42,0.25)",
                  }}
                >
                  {editingProduct ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Popup */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Grocery Product?"
        itemName={deleteTarget?.name || ""}
        itemDetails={deleteTarget ? `${formatRWF(deleteTarget.price)} • ${deleteTarget.stockCount} in stock • ${deleteTarget.category}` : undefined}
        isDeleting={isDeleting}
        onConfirm={executeDeleteProduct}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Update Confirmation Modal Popup */}
      <UpdateConfirmModal
        isOpen={isUpdateConfirmOpen}
        title="Confirm Product Changes"
        itemName={form.name}
        changesSummary={updateChangesSummary}
        isSaving={isSaving}
        onConfirm={executeSaveProduct}
        onCancel={() => setIsUpdateConfirmOpen(false)}
      />
    </div>
  );
}
