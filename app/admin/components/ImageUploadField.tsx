"use client";

import React, { useState, useRef, useEffect } from "react";

interface PresetItem {
  label: string;
  path: string;
}

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  presets?: PresetItem[];
  label?: string;
  folder?: string;
}

export function ImageUploadField({
  value,
  onChange,
  presets = [],
  label = "Image",
  folder = "rumwe360/products",
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [previewSrc, setPreviewSrc] = useState(value || "");
  const [showOptionalLink, setShowOptionalLink] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [customUrl, setCustomUrl] = useState(value || "");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync previewSrc if external value changes
  useEffect(() => {
    if (value && value !== previewSrc) {
      setPreviewSrc(value);
      setCustomUrl(value);
    }
  }, [value]);

  const isCloudinary = previewSrc && previewSrc.includes("cloudinary.com");

  const processFile = async (file: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose a valid image file (PNG, JPG, WebP, GIF, SVG).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size exceeds 10MB. Please choose a smaller image.");
      return;
    }

    // 1. Immediately show instant local preview so the user sees the image right away
    const localBlobUrl = URL.createObjectURL(file);
    setPreviewSrc(localBlobUrl);
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(false);

    try {
      // 2. Upload file to Cloudinary via /api/upload
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image to Cloudinary.");
      }

      // 3. Update with the permanent Cloudinary URL
      onChange(data.url);
      setPreviewSrc(data.url);
      setCustomUrl(data.url);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 3500);
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || "Failed to upload to Cloudinary. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleApplyLink = () => {
    if (!customUrl.trim()) return;
    const url = customUrl.trim();
    onChange(url);
    setPreviewSrc(url);
    setUploadError(null);
    setUploadSuccess(true);
    setTimeout(() => setUploadSuccess(false), 3000);
  };

  const handleRemoveImage = () => {
    onChange("");
    setPreviewSrc("");
    setCustomUrl("");
    setUploadSuccess(false);
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <label style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
          {label} *
        </label>
        {isCloudinary && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#0284c7",
              background: "#e0f2fe",
              padding: "2px 8px",
              borderRadius: 6,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            ☁ Cloudinary CDN
          </span>
        )}
      </div>

      {/* Hidden File Input for PC upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {/* PRIMARY AREA: Selected Image Preview OR Drag & Drop Upload from PC */}
      {previewSrc ? (
        <div
          style={{
            border: "1.5px solid #cbd5e1",
            borderRadius: 14,
            padding: "16px",
            background: "#f8fafc",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* The Large, Clear Image Preview */}
            <div
              style={{
                width: 100,
                height: 100,
                borderRadius: 12,
                background: "white",
                border: "2px solid #e2e8f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                position: "relative",
                flexShrink: 0,
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
              }}
            >
              <img
                src={previewSrc}
                alt="Uploaded item preview"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/image/product-bananas.jpg";
                }}
              />

              {isUploading && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "rgba(0,0,0,0.6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      border: "3px solid #bbf7d0",
                      borderTopColor: "#16a34a",
                      borderRadius: "50%",
                      animation: "spin 0.8s linear infinite",
                    }}
                  />
                </div>
              )}
            </div>

            {/* Image Details & Status */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>
                  Uploaded Photo
                </span>
                {uploadSuccess && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#16a34a" }}>
                    ✓ Synced to Cloudinary!
                  </span>
                )}
                {isUploading && (
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#0284c7" }}>
                    Uploading to Cloudinary...
                  </span>
                )}
              </div>

              <p
                style={{
                  fontSize: 11,
                  color: "#64748b",
                  fontFamily: "monospace",
                  wordBreak: "break-all",
                  margin: "0 0 10px 0",
                  lineHeight: 1.4,
                  maxHeight: 32,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {previewSrc}
              </p>

              {/* Action Buttons: Change or Remove */}
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    background: "#1a5c2a",
                    color: "white",
                    border: "none",
                    borderRadius: 8,
                    padding: "6px 14px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: isUploading ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span>📁</span>
                  <span>Upload Different Image</span>
                </button>

                <button
                  type="button"
                  disabled={isUploading}
                  onClick={handleRemoveImage}
                  style={{
                    background: "white",
                    color: "#dc2626",
                    border: "1px solid #fecaca",
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: isUploading ? "not-allowed" : "pointer",
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State: Big Clickable / Drag-and-Drop Area to Upload from PC */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2.5px dashed ${isDragging ? "#1a5c2a" : "#cbd5e1"}`,
            background: isDragging ? "#f0fdf4" : isUploading ? "#f8fafc" : "#ffffff",
            borderRadius: 14,
            padding: "28px 20px",
            textAlign: "center",
            cursor: isUploading ? "wait" : "pointer",
            transition: "all 0.15s ease",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
          onMouseEnter={(e) => {
            if (!isUploading) e.currentTarget.style.borderColor = "#1a5c2a";
          }}
          onMouseLeave={(e) => {
            if (!isUploading && !isDragging) e.currentTarget.style.borderColor = "#cbd5e1";
          }}
        >
          {isUploading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  border: "3px solid #bbf7d0",
                  borderTopColor: "#1a5c2a",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <span style={{ fontSize: 13, fontWeight: 700, color: "#1a5c2a" }}>
                Uploading image to Cloudinary CDN...
              </span>
            </div>
          ) : (
            <>
              {/* Cloudinary & Upload Icon */}
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "#f0fdf4",
                  color: "#1a5c2a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>

              <div>
                <p style={{ margin: "0 0 4px 0", fontSize: 14, fontWeight: 800, color: "#0f172a" }}>
                  Upload image from computer (PC)
                </p>
                <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>
                  Click to browse files or drag and drop here (JPG, PNG, WebP up to 10MB)
                </p>
              </div>

              <span
                style={{
                  display: "inline-block",
                  background: "#1a5c2a",
                  color: "white",
                  fontSize: 12,
                  fontWeight: 700,
                  padding: "7px 18px",
                  borderRadius: 8,
                  marginTop: 4,
                  boxShadow: "0 2px 6px rgba(26,92,42,0.2)",
                }}
              >
                Choose Photo from PC
              </span>
            </>
          )}
        </div>
      )}

      {uploadError && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "8px 12px", color: "#dc2626", fontSize: 12, fontWeight: 600 }}>
          ⚠ {uploadError}
        </div>
      )}

      {/* OPTIONAL TOGGLE: Enter Image Link or Choose Preset */}
      <div style={{ display: "flex", gap: 14, marginTop: 4 }}>
        <button
          type="button"
          onClick={() => {
            setShowOptionalLink(!showOptionalLink);
            setShowPresets(false);
          }}
          style={{
            background: "none",
            border: "none",
            color: showOptionalLink ? "#1a5c2a" : "#64748b",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            padding: 0,
            textDecoration: "underline",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span>🔗</span>
          <span>{showOptionalLink ? "Hide link option" : "Optional: Paste image link instead"}</span>
        </button>

        {presets.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowPresets(!showPresets);
              setShowOptionalLink(false);
            }}
            style={{
              background: "none",
              border: "none",
              color: showPresets ? "#1a5c2a" : "#64748b",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
              textDecoration: "underline",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span>🖼️</span>
            <span>{showPresets ? "Hide presets" : "Optional: Choose from preset gallery"}</span>
          </button>
        )}
      </div>

      {/* Optional Link Input Panel */}
      {showOptionalLink && (
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 10,
            padding: "12px",
            display: "flex",
            gap: 8,
          }}
        >
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            style={{
              flex: 1,
              height: 38,
              padding: "0 12px",
              borderRadius: 8,
              border: "1.5px solid #cbd5e1",
              fontSize: 12,
              outline: "none",
              background: "white",
            }}
          />
          <button
            type="button"
            onClick={handleApplyLink}
            style={{
              background: "#1a5c2a",
              color: "white",
              border: "none",
              borderRadius: 8,
              padding: "0 16px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Use Link
          </button>
        </div>
      )}

      {/* Optional Presets Gallery Panel */}
      {showPresets && presets.length > 0 && (
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            padding: "12px",
          }}
        >
          <p style={{ margin: "0 0 8px 0", fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
            Click any preset to select:
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, maxHeight: 160, overflowY: "auto" }}>
            {presets.map((img) => {
              const isSelected = previewSrc === img.path;
              return (
                <button
                  type="button"
                  key={img.path}
                  onClick={() => {
                    onChange(img.path);
                    setPreviewSrc(img.path);
                    setCustomUrl(img.path);
                  }}
                  style={{
                    border: `2px solid ${isSelected ? "#1a5c2a" : "#e2e8f0"}`,
                    background: isSelected ? "#f0fdf4" : "white",
                    borderRadius: 8,
                    padding: "6px 4px",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src={img.path}
                    alt={img.label}
                    style={{ width: 34, height: 34, objectFit: "contain" }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "/image/product-bananas.jpg";
                    }}
                  />
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 700,
                      color: isSelected ? "#1a5c2a" : "#64748b",
                      marginTop: 4,
                      textAlign: "center",
                      lineHeight: 1.1,
                    }}
                  >
                    {img.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
