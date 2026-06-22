"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  GitCompareArrows,
  ArrowRight,
  FileText,
  Sparkles,
  Loader2,
  FileUp,
  CheckCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useUIStore } from "@/store/ui-store";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

export function ComparisonView() {
  const {
    documents,
    comparisonDocA,
    setComparisonDocA,
    comparisonDocB,
    setComparisonDocB,
    comparisonResult,
    setComparisonResult,
    isComparing,
    setIsComparing,
    setCurrentView,
  } = useUIStore();
  const [docAId, setDocAId] = useState<string>("");
  const [docBId, setDocBId] = useState<string>("");

  const handleCompare = async () => {
    if (!docAId || !docBId) {
      toast.error("Please select two documents to compare");
      return;
    }
    if (docAId === docBId) {
      toast.error("Please select two different documents");
      return;
    }

    setIsComparing(true);
    setComparisonResult(null);

    try {
      const res = await fetch("/api/documents/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentAId: docAId, documentBId: docBId }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (data.analysis) {
        setComparisonResult(data.analysis);
        toast.success("Comparison complete!");
      } else {
        throw new Error("No analysis in response");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to compare documents");
    } finally {
      setIsComparing(false);
    }
  };

  if (documents.length < 2) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      >
        <div className="rounded-2xl p-6 bg-muted mb-4">
          <GitCompareArrows className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Need at Least 2 Documents</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-md">
          Upload at least two documents to compare them side by side with AI
          analysis.
        </p>
        <Button onClick={() => setCurrentView("upload")}>
          <FileUp className="mr-2 h-4 w-4" /> Upload Documents
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <GitCompareArrows className="h-6 w-6 text-primary" />
          Document Comparison
        </h1>
        <p className="text-muted-foreground">
          AI-powered comparison of two documents
        </p>
      </div>

      {/* Selector */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <p className="text-xs font-medium text-muted-foreground mb-1.5">
                Document A
              </p>
              <Select value={docAId} onValueChange={setDocAId}>
                <SelectTrigger>
                  <FileText className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue placeholder="Select first document" />
                </SelectTrigger>
                <SelectContent>
                  {documents
                    .filter((d) => d.id !== docBId)
                    .map((doc) => (
                      <SelectItem key={doc.id} value={doc.id}>
                        {doc.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0 mt-4" />

            <div className="flex-1 min-w-[200px]">
              <p className="text-xs font-medium text-muted-foreground mb-1.5">
                Document B
              </p>
              <Select value={docBId} onValueChange={setDocBId}>
                <SelectTrigger>
                  <FileText className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue placeholder="Select second document" />
                </SelectTrigger>
                <SelectContent>
                  {documents
                    .filter((d) => d.id !== docAId)
                    .map((doc) => (
                      <SelectItem key={doc.id} value={doc.id}>
                        {doc.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="mt-4">
              <Button
                onClick={handleCompare}
                disabled={!docAId || !docBId || isComparing}
              >
                {isComparing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {isComparing ? "Analyzing..." : "Compare"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Result */}
      {comparisonResult && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                Comparison Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown>{comparisonResult}</ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {isComparing && !comparisonResult && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                AI is comparing documents...
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
