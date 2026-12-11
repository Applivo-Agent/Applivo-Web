"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Upload, X, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResumeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => Promise<any> | void;
  isUploading: boolean;
}

export function ResumeUploadModal({
  isOpen,
  onClose,
  onUpload,
  isUploading,
}: ResumeUploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setSelectedFile(null);
      setIsDragOver(false);
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isUploading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isUploading, onClose]);

  if (!isOpen || !mounted) return null;

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const f = e.dataTransfer.files[0];
      if (f.type === "application/pdf" || f.name.endsWith(".pdf")) {
        setSelectedFile(f);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      if (f.type === "application/pdf" || f.name.endsWith(".pdf")) {
        setSelectedFile(f);
      }
    }
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile) return;
    try {
      await onUpload(selectedFile);
      onClose();
    } catch {
      // handled in parent mutation
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
      onClick={() => {
        if (!isUploading) onClose();
      }}
    >
      <div
        className="relative bg-[var(--app-card)] border border-[var(--app-border-strong)] rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--app-border)]">
          <div>
            <h3 className="text-[17px] font-bold text-[var(--app-text)]">Upload Resume</h3>
            <p className="text-[12.5px] text-[var(--app-text-dim)]">
              Upload a PDF resume to customize with templates and autofill applications.
            </p>
          </div>
          <button
            type="button"
            disabled={isUploading}
            onClick={onClose}
            className="p-1.5 rounded-full text-[var(--app-label)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3",
            isDragOver
              ? "border-zinc-900 bg-zinc-900/5 dark:border-white dark:bg-white/5"
              : selectedFile
              ? "border-[#0f172a] bg-[#0f172a]/5 dark:border-white dark:bg-white/5"
              : "border-[var(--app-border-strong)] bg-[var(--app-inset)] hover:border-[var(--app-text-dim)]"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handleFileSelect}
          />

          <div
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center",
              selectedFile ? "bg-[#0f172a] text-[#ffffff] dark:bg-[#ffffff] dark:text-[#0f172a]" : "bg-[var(--app-card)] text-[var(--app-text-dim)] shadow-xs"
            )}
          >
            {selectedFile ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <Upload className="w-6 h-6" />
            )}
          </div>

          <div className="space-y-1">
            <p className="text-[13.5px] font-semibold text-[var(--app-text)]">
              {selectedFile ? selectedFile.name : "Click to upload or drag & drop"}
            </p>
            <p className="text-[11.5px] text-[var(--app-text-dim)]">
              {selectedFile
                ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB PDF Document`
                : "PDF format only (up to 10MB)"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-[13px] font-semibold text-[var(--app-text-dim)] hover:text-[var(--app-text)] hover:bg-[var(--app-hover)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedFile || isUploading}
            onClick={handleConfirmUpload}
            className={cn(
              "px-5 py-2 rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-all shadow-sm",
              !selectedFile || isUploading
                ? "bg-[#27272a] text-[#ffffff] cursor-not-allowed"
                : "bg-[#09090b] hover:bg-black text-[#ffffff] dark:bg-[#18181b] dark:hover:bg-[#27272a] cursor-pointer"
            )}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#ffffff]" />
                <span className="text-[#ffffff]">Processing PDF...</span>
              </>
            ) : (
              <span className="text-[#ffffff]">Upload & Parse</span>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

