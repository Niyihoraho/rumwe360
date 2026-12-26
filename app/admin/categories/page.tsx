"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { useStore, Category } from "../../context/StoreContext";
import { DeleteConfirmModal, UpdateConfirmModal } from "../components/ConfirmModal";
import { ImageUploadField } from "../components/ImageUploadField";

const CATEGORY_IMAGE_PRESETS = [
  { label: "Fruits & Veggies", path: "/image/product-bananas.jpg" },
  { label: "Rice & Grains", path: "/image/product-rice.jpg" },
  { label: "Dairy & Milk", path: "/image/product-milk.jpg" },
  { label: "Cooking Oil", path: "/image/product-oil.jpg" },
  { label: "Green Lettuce", path: "/image/product-lettuce.jpg" },
  { label: "Fresh Tomatoes", path: "/image/product-tomatoes.jpg" },
  { label: "Organic Avocado", path: "/image/product-avocado.jpg" },
  { label: "Carrots", path: "/image/product-carrots.jpg" },
  { label: "Red Apples", path: "/image/product-apples.jpg" },
  { label: "Rwandan Coffee", path: "/image/product-coffee.jpg" },
];

export default function AdminCategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [search, setSearch] = useState("");

  // Confirmation Modals State
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isUpdateConfirmOpen, setIsUpdateConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    image: CATEGORY_IMAGE_PRESETS[0].path,
    bg: "#f0fdf4",
    parentId: null as number | null,
  });

  const parentCategories = useMemo(
    () => categories.filter((c) => !c.parentId),
    [categories]
  );

  const showFeedback = (type: "success" | "error", text: string) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return categories;
    const q = search.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const openAddModal = () => {
    setForm({
      name: "",
      slug: "",
      description: "",
      image: CATEGORY_IMAGE_PRESETS[0].path,
      bg: "#f0fdf4",
      parentId: null,
    });
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      bg: cat.bg || "#f0fdf4",
      parentId: cat.parentId ?? null,
    });
    setEditingCategory(cat);
    setIsFormOpen(true);
  };

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setForm((prev) => ({ ...prev, name, slug: editingCategory ? prev.slug : slug }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) return;

    if (editingCategory) {
      setIsUpdateConfirmOpen(true);
    } else {
      executeSaveCategory();
    }
  };

  const executeSaveCategory = async () => {
    setIsSaving(true);
    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: form.name.trim(),
          slug: form.slug.trim(),
          description: form.description.trim(),
          image: form.image,
          bg: form.bg,
          parentId: form.parentId,
        });
        showFeedback("success", `Category "${form.name}" updated successfully!`);
      } else {
        await addCategory({
          name: form.name.trim(),
          slug: form.slug.trim(),
          description: form.description.trim(),
          image: form.image,
          bg: form.bg,
          parentId: form.parentId,
        });
        showFeedback("success", `Category "${form.name}" created successfully!`);
      }

      setIsUpdateConfirmOpen(false);
      setIsFormOpen(false);
      setEditingCategory(null);
    } catch (err: any) {
      showFeedback("error", "Error saving category: " + (err.message || "Please check inputs."));
    } finally {
      setIsSaving(false);
    }
  };

  const executeDeleteCategory = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      showFeedback("success", `Category "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
    } catch (err: any) {
      showFeedback("error", "Failed to delete category: " + (err.message || ""));
    } finally {
      setIsDeleting(false);
    }
  };

  const updateChangesSummary = useMemo(() => {
    if (!editingCategory) return [];
    const changes: { label: string; value: string }[] = [];
    if (form.name !== editingCategory.name) changes.push({ label: "Name", value: form.name });
    if (form.slug !== editingCategory.slug) changes.push({ label: "URL Slug", value: `/categories/${form.slug}` });
    if (form.description !== editingCategory.description) changes.push({ label: "Description", value: form.description || "(empty)" });
    if (form.image !== editingCategory.image) changes.push({ label: "Icon / Image", value: "New photo updated" });
    return changes.length > 0 ? changes : [{ label: "Details", value: "Saving current settings" }];
  }, [form, editingCategory]);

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
            Category Sections Management
          </h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
            Insert departments, upload category icons, edit slugs and descriptions, and sync website navigation.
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
          <span style={{ fontSize: 16 }}>+</span> Add New Category
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div style={{ background: "white", borderRadius: 12, border: "1px solid #e2e8f0", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 24 }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories by name, slug..."
          style={{ ...inp, width: "100%", maxWidth: 320, flex: "1 1 200px" }}
        />

        <span style={{ fontSize: 13, fontWeight: 700, color: "#64748b" }}>
          Total: {filteredCategories.length} categories
        </span>
      </div>

      {/* Categories Table */}
      <div style={{ background: "white", borderRadius: 16, border: "1px solid #e2e8f0", overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
        <div className="rw-admin-table-wrap">
        <table style={{ width: "100%", minWidth: 780, borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1.5px solid #e2e8f0", color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              <th style={{ padding: "12px 16px" }}>Category</th>
              <th style={{ padding: "12px 16px" }}>Slug URL</th>
              <th style={{ padding: "12px 16px" }}>Description</th>
              <th style={{ padding: "12px 16px" }}>Products in Store</th>
              <th style={{ padding: "12px 16px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "40px 16px", textAlign: "center", color: "#64748b" }}>
                  No categories found. Click &quot;Add New Category&quot; to insert one.
                </td>
              </tr>
            ) : (
              filteredCategories.map((cat) => {
                const parentCat = cat.parentId ? categories.find((c) => c.id === cat.parentId) : null;
                const count = products.filter((p) =>
                  cat.parentId
                    ? p.subcategorySlug === cat.slug
                    : p.categorySlug === cat.slug || p.category.toLowerCase() === cat.name.toLowerCase()
                ).length;

                return (
                  <tr key={cat.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div
                          style={{
                            width: 46,
                            height: 46,
                            borderRadius: "50%",
                            background: cat.bg || "#f0fdf4",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                            border: "1px solid #e2e8f0",
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={cat.image}
                            alt={cat.name}
                            style={{ width: 38, height: 38, objectFit: "cover" }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/image/product-bananas.jpg";
                            }}
                          />
                        </div>
                        <div>
                          <span style={{ fontWeight: 800, color: "#0f172a", display: "block" }}>{cat.name}</span>
                          {parentCat && (
                            <span style={{ fontSize: 11, fontWeight: 700, color: "#1a5c2a", background: "#f0fdf4", padding: "2px 8px", borderRadius: 999, display: "inline-block", marginTop: 3 }}>
                              Subcategory of {parentCat.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px", color: "#1a5c2a", fontFamily: "monospace", fontSize: 12 }}>
                      /categories/{cat.slug}
                    </td>
                    <td style={{ padding: "14px 16px", color: "#64748b", maxWidth: 300 }}>
                      {cat.description || "—"}
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ background: "#f0fdf4", color: "#1a5c2a", fontSize: 12, fontWeight: 800, padding: "3px 10px", borderRadius: 12 }}>
                        {count} items
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
                        <button
                          onClick={() => openEditModal(cat)}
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
                          onClick={() => setDeleteTarget(cat)}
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
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Add / Edit Category Modal */}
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
              maxWidth: 580,
              maxHeight: "92vh",
              overflowY: "auto",
              padding: "32px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1.5px solid #f0f0f0", paddingBottom: 16, marginBottom: 20 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: "#1a5c2a", textTransform: "uppercase" }}>
                  {editingCategory ? "Category Editor" : "New Category"}
                </span>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "2px 0 0 0" }}>
                  {editingCategory ? `Edit ${editingCategory.name}` : "Add Category Section"}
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
                <label style={lbl}>Category Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Dairy & Eggs"
                  style={inp}
                />
              </div>

              <div>
                <label style={lbl}>Slug Identifier (URL Path) *</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="dairy-eggs"
                  style={inp}
                />
              </div>

              <div>
                <label style={lbl}>Parent Category (Optional — leave as Main Category or nest under one)</label>
                <select
                  value={form.parentId ?? ""}
                  onChange={(e) => setForm({ ...form, parentId: e.target.value ? Number(e.target.value) : null })}
                  style={inp}
                >
                  <option value="">None (Main Top-Level Category)</option>
                  {parentCategories
                    .filter((c) => c.id !== editingCategory?.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label style={lbl}>Category Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description for customer catalog and banners..."
                  style={{ ...inp, height: 70, paddingTop: 8 }}
                />
              </div>

              {/* Upload Image Section */}
              <ImageUploadField
                label="Category Icon / Banner Photo"
                value={form.image}
                onChange={(newUrl) => setForm({ ...form, image: newUrl })}
                presets={CATEGORY_IMAGE_PRESETS}
                folder="rumwe360/categories"
              />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: 12, borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
                <div>
                  {editingCategory && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = editingCategory;
                        setIsFormOpen(false);
                        setDeleteTarget(target);
                      }}
                      style={{
                        background: "#fef2f2",
                        color: "#b91c1c",
                        border: "1px solid #fecaca",
                        borderRadius: 8,
                        padding: "10px 16px",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Delete {editingCategory.parentId ? "Subcategory" : "Category"}
                    </button>
                  )}
                </div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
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
                    {editingCategory ? "Save Changes" : "Create Category"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Popup */}
      <DeleteConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Category Section?"
        itemName={deleteTarget?.name || ""}
        itemDetails={deleteTarget ? `/categories/${deleteTarget.slug} • Linked products will remain in store with unassigned category` : undefined}
        isDeleting={isDeleting}
        onConfirm={executeDeleteCategory}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Update Confirmation Modal Popup */}
      <UpdateConfirmModal
        isOpen={isUpdateConfirmOpen}
        title="Confirm Category Updates"
        itemName={form.name}
        changesSummary={updateChangesSummary}
        isSaving={isSaving}
        onConfirm={executeSaveCategory}
        onCancel={() => setIsUpdateConfirmOpen(false)}
      />
    </div>
  );
}
