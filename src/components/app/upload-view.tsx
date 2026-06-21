"use client";

import React, { useCallback, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  File,
  FileCode,
  FileType2,
  Presentation,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useUIStore } from "@/store/ui-store";
import { v4 as uuidv4 } from "uuid";
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE, type UploadFile } from "@/types";
import { toast } from "sonner";

const fileTypeIcons: Record<string, React.ElementType> = {
  pdf: FileType2,
  docx: File,
  txt: FileText,
  md: FileCode,
  pptx: Presentation,
};

export function UploadView() {
  const {
    addUploadFile,
    updateUploadFile,
    removeUploadFile,
    clearUploadFiles,
    uploadFiles,
    isUploading,
    setIsUploading,
    addDocument,
    setCurrentView,
    setSelectedDocument,
  } = useUIStore();

  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const files = Array.from(e.dataTransfer.files);
      processFiles(files);
    },
    []
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      processFiles(files);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    []
  );

  const processFiles = (files: File[]) => {
    const validTypes = ACCEPTED_FILE_TYPES.split(",");

    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "";

      if (!validTypes.includes(file.type) && !validTypes.includes(`.${ext}`)) {
        toast.error(`Unsupported file type: .${ext}`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`File too large: ${file.name} (max 50MB)`);
        continue;
      }

      addUploadFile({
        file,
        id: uuidv4(),
        progress: 0,
        status: "pending",
      });
    }
  };

  const handleUpload = async () => {
    if (uploadFiles.length === 0) return;
    setIsUploading(true);

    for (const uploadFile of uploadFiles) {
      try {
        updateUploadFile(uploadFile.id, { status: "uploading", progress: 10 });

        const formData = new FormData();
        formData.append("file", uploadFile.file);
        formData.append("title", uploadFile.file.name.replace(/\.[^/.]+$/, ""));

        updateUploadFile(uploadFile.id, { progress: 30 });

        const res = await fetch("/api/documents", {
          method: "POST",
          body: formData,
        });

        updateUploadFile(uploadFile.id, { progress: 70 });

        if (!res.ok) {
          throw new Error("Upload failed");
        }

        const data = await res.json();
        updateUploadFile(uploadFile.id, { progress: 100, status: "done", document: data.document });
        addDocument(data.document);

        toast.success(`Uploaded: ${data.document.title}`);
      } catch {
        updateUploadFile(uploadFile.id, {
          status: "error",
          error: "Upload failed. Please try again.",
        });
        toast.error(`Failed to upload: ${uploadFile.file.name}`);
      }
    }

    setIsUploading(false);

    // If only one file, navigate to viewer
    const successfulUploads = uploadFiles.filter((f) => f.status === "done");
    if (successfulUploads.length === 1 && successfulUploads[0].document) {
      setSelectedDocument(successfulUploads[0].document!);
      setCurrentView("viewer");
      clearUploadFiles();
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase() || "txt";
    const Icon = fileTypeIcons[ext] || FileText;
    return Icon;
  };

  const completedCount = uploadFiles.filter((f) => f.status === "done").length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold">Upload Documents</h1>
        <p className="text-muted-foreground">
          Drag and drop your files or click to browse. Supports PDF, DOCX, TXT, Markdown, and PPTX.
        </p>
      </div>

      {/* Drop Zone */}
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        animate={{
          scale: isDragOver ? 1.02 : 1,
          borderColor: isDragOver ? "rgb(245, 158, 11)" : undefined,
        }}
        className={`
          relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 md:p-12
          transition-colors cursor-pointer
          ${isDragOver ? "bg-amber-50 dark:bg-amber-950/20 border-amber-400" : "border-border hover:border-muted-foreground/30 hover:bg-accent/30"}
        `}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_FILE_TYPES}
          onChange={handleFileSelect}
          className="hidden"
        />
        <motion.div
          animate={{ y: isDragOver ? -8 : 0 }}
          className="flex flex-col items-center text-center"
        >
          <div className={`rounded-2xl p-4 mb-4 ${isDragOver ? "bg-amber-100 dark:bg-amber-900/30" : "bg-muted"}`}>
            <Upload className={`h-8 w-8 ${isDragOver ? "text-amber-600" : "text-muted-foreground"}`} />
          </div>
          <p className="text-base font-semibold mb-1">
            {isDragOver ? "Drop files here" : "Drag & drop your files here"}
          </p>
          <p className="text-sm text-muted-foreground">
            or <span className="text-primary font-medium underline underline-offset-2">browse from your device</span>
          </p>
          <div className="flex items-center gap-2 mt-4">
            {["PDF", "DOCX", "TXT", "MD", "PPTX"].map((type) => (
              <Badge key={type} variant="secondary" className="text-[10px]">
                {type}
              </Badge>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">Maximum file size: 50MB</p>
        </motion.div>
      </motion.div>

      {/* File List */}
      <AnimatePresence>
        {uploadFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">
                    Upload Queue ({uploadFiles.length} file{uploadFiles.length !== 1 ? "s" : ""})
                  </h3>
                  <Button variant="ghost" size="sm" onClick={clearUploadFiles} className="text-xs">
                    Clear all
                  </Button>
                </div>

                <div className="space-y-2">
                  {uploadFiles.map((uf) => {
                    const Icon = getFileIcon(uf.file.name);
                    return (
                      <motion.div
                        key={uf.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex items-center gap-3 p-3 rounded-lg border border-border"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5 border border-border">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{uf.file.name}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-muted-foreground">
                              {formatFileSize(uf.file.size)}
                            </span>
                            {uf.status === "uploading" && (
                              <Progress value={uf.progress} className="h-1.5 w-24" />
                            )}
                            {uf.status === "done" && (
                              <CheckCircle className="h-3 w-3 text-emerald-500" />
                            )}
                            {uf.status === "error" && (
                              <AlertCircle className="h-3 w-3 text-destructive" />
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge
                            variant={
                              uf.status === "done" ? "default" : uf.status === "error" ? "destructive" : "secondary"
                            }
                            className="text-[10px]"
                          >
                            {uf.status}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => removeUploadFile(uf.id)}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Upload Button */}
                <div className="flex justify-end pt-2">
                  <Button
                    onClick={handleUpload}
                    disabled={isUploading || uploadFiles.length === 0 || completedCount === uploadFiles.length}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload &amp; Analyze ({uploadFiles.length})
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}