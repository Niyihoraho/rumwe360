"use client";

import React from "react";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  itemName: string;
  itemDetails?: string;
  isDeleting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({
  isOpen,
  title,
  itemName,
  itemDetails,
  isDeleting = false,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onCancel();
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: 20,
          width: "100%",
          maxWidth: 440,
          padding: "28px 24px 24px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          textAlign: "center",
          position: "relative",
          animation: "scaleIn 0.15s ease-out",
        }}
      >
        {/* Warning Icon Badge */}
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#dc2626",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
          </svg>
        </div>

        <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>
          {title || "Confirm Deletion"}
        </h3>

        <p style={{ fontSize: 14, color: "#475569", margin: "0 0 12px", lineHeight: 1.5 }}>
          Are you sure you want to permanently delete:
        </p>

        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 10,
            padding: "10px 14px",
            marginBottom: 20,
            textAlign: "left",
          }}
        >
          <p style={{ fontWeight: 700, fontSize: 14, color: "#991b1b", margin: 0 }}>
            {itemName}
          </p>
          {itemDetails && (
            <p style={{ fontSize: 12, color: "#b91c1c", margin: "3px 0 0" }}>
              {itemDetails}
            </p>
          )}
        </div>

        <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 24px" }}>
          This action cannot be undone. It will immediately be removed from the catalog and the website.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            style={{
              padding: "11px 18px",
              borderRadius: 10,
              border: "1.5px solid #cbd5e1",
              background: "white",
              color: "#334155",
              fontSize: 13,
              fontWeight: 700,
              cursor: isDeleting ? "not-allowed" : "pointer",
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            style={{
              padding: "11px 18px",
              borderRadius: 10,
              border: "none",
              background: "#dc2626",
              color: "white",
              fontSize: 13,
              fontWeight: 700,
              cursor: isDeleting ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              boxShadow: "0 4px 12px rgba(220, 38, 38, 0.3)",
            }}
          >
            {isDeleting ? (
              <span>Deleting...</span>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                <span>Yes, Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface UpdateConfirmModalProps {
  isOpen: boolean;
  title: string;
  itemName: string;
  changesSummary?: { label: string; value: string }[];
  isSaving?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function UpdateConfirmModal({
  isOpen,
  title,
  itemName,
  changesSummary,
  isSaving = false,
  onConfirm,
  onCancel,
}: UpdateConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) onCancel();
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: 20,
          width: "100%",
          maxWidth: 460,
          padding: "28px 24px 24px",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          textAlign: "center",
          position: "relative",
        }}
      >
        {/* Update Icon Badge */}
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: "50%",
            background: "#dcfce7",
            color: "#16a34a",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.5 2v6h-6" />
            <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
          </svg>
        </div>

        <h3 style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", margin: "0 0 8px" }}>
          {title || "Confirm Update"}
        </h3>

        <p style={{ fontSize: 14, color: "#475569", margin: "0 0 14px", lineHeight: 1.5 }}>
          Ready to save updates for <strong style={{ color: "#0f172a" }}>{itemName}</strong>?
        </p>

        {changesSummary && changesSummary.length > 0 && (
          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: "12px 16px",
              marginBottom: 20,
              textAlign: "left",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              maxHeight: 180,
              overflowY: "auto",
            }}
          >
            {changesSummary.map((item, idx) => (
              <div key={idx} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, gap: 12 }}>
                <span style={{ color: "#64748b", fontWeight: 600 }}>{item.label}:</span>
                <span style={{ color: "#0f172a", fontWeight: 700, textAlign: "right" }}>{item.value}</span>
              </div>
            ))}
          </div>
        )}

        <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 22px" }}>
          Changes will immediately take effect in the database and customer storefront.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <button
            type="button"
            disabled={isSaving}
            onClick={onCancel}
            style={{
              padding: "11px 18px",
              borderRadius: 10,
              border: "1.5px solid #cbd5e1",
              background: "white",
              color: "#334155",
              fontSize: 13,
              fontWeight: 700,
              cursor: isSaving ? "not-allowed" : "pointer",
            }}
          >
            Go Back
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={onConfirm}
            style={{
              padding: "11px 18px",
              borderRadius: 10,
              border: "none",
              background: "#1a5c2a",
              color: "white",
              fontSize: 13,
              fontWeight: 700,
              cursor: isSaving ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              boxShadow: "0 4px 12px rgba(26, 92, 42, 0.3)",
            }}
          >
            {isSaving ? (
              <span>Saving...</span>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Confirm & Save</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
