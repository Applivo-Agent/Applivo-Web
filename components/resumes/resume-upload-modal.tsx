"use client";

import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, Upload } from "lucide-react";
import { toast } from "sonner";
import { ConnectionDialog, PrimaryButton, QuietButton } from "@/components/integrations/connection-dialog";
import { RESUME_ACCEPT, RESUME_MAX_BYTES, RESUME_RULE, resumeRejection } from "@/lib/resume-files";
import { cn } from "@/lib/utils";

interface ResumeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (file: File) => Promise<unknown> | void;
  isUploading: boolean;
}

export function ResumeUploadModal({ isOpen, onClose, onUpload, isUploading }: ResumeUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (!isOpen) setFile(null);
  }, [isOpen]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: RESUME_ACCEPT,
    maxFiles: 1,
    maxSize: RESUME_MAX_BYTES,
    disabled: isUploading,
    onDropAccepted: (files) => setFile(files[0]),
    onDropRejected: (rejected) => toast.error(resumeRejection(rejected[0])),
  });

  const upload = async () => {
    if (!file) return;
    try {
      await onUpload(file);
      onClose();
    } catch {
      // the page shows the reason
    }
  };

  return (
    <ConnectionDialog
      open={isOpen}
      onOpenChange={(open) => { if (!open && !isUploading) onClose(); }}
      title="Upload resume"
      description="Applivo reads it to match jobs and fill applications."
      footer={
        <>
          <QuietButton onClick={onClose} disabled={isUploading}>Cancel</QuietButton>
          <PrimaryButton onClick={() => void upload()} disabled={!file} busy={isUploading}>{isUploading ? "Reading your resume…" : "Upload"}</PrimaryButton>
        </>
      }
    >
      <div
        {...getRootProps()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-9 text-center transition-colors",
          isDragActive || file ? "border-[var(--app-text-dim)] bg-[var(--app-nested)]" : "border-[var(--app-border-strong)] bg-[var(--app-inset)] hover:border-[var(--app-text-dim)]"
        )}
      >
        <input {...getInputProps()} />
        {file ? <FileText className="h-5 w-5 text-[var(--app-text)]" /> : <Upload className="h-5 w-5 text-[var(--app-text-dim)]" />}
        <p className="max-w-full truncate text-[13px] font-medium text-[var(--app-text)]">{file ? file.name : "Drop your resume here, or click to choose"}</p>
        <p className="text-[12px] text-[var(--app-text-dim)]">{file ? "Click to choose another" : RESUME_RULE}</p>
      </div>
    </ConnectionDialog>
  );
}
