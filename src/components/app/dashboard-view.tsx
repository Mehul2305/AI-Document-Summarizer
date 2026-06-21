"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Upload,
  MessageSquare,
  Brain,
  GitCompareArrows,
  Sparkles,
  TrendingUp,
  Zap,
  ArrowRight,
  Clock,
  File,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useUIStore } from "@/store/ui-store";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

interface DashboardStats {
  totalDocuments: number;
  totalWords: number;
  totalSummaries: number;
  recentDocuments: any[];
}

export function DashboardView() {
  const { setCurrentView, setSelectedDocument, setDocuments, documents } = useUIStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/documents");
        if (cancelled) return;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        setStats(data.stats);
        if (data.documents) {
          setDocuments(data.documents);
        }
      } catch {
        // Silently handle initial fetch failures (HMR race condition)
        // The loading state will show skeletons, user can retry by navigating
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [setDocuments]);

  const handleOpenDocument = (doc: any) => {
    setSelectedDocument(doc);
    setCurrentView("viewer");
  };

  const handleQuickAction = (view: string) => {
    setCurrentView(view as any);
  };

  const statCards = [
    {
      title: "Total Documents",
      value: stats?.totalDocuments || 0,
      icon: FileText,
      description: "Uploaded files",
      color: "text-amber-600",
      bg: "bg-amber-50",
      darkBg: "dark:bg-amber-950/30",
    },
    {
      title: "Words Processed",
      value: stats?.totalWords || 0,
      icon: TrendingUp,
      description: "Across all docs",
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      darkBg: "dark:bg-emerald-950/30",
    },
    {
      title: "AI Summaries",
      value: stats?.totalSummaries || 0,
      icon: Sparkles,
      description: "Generated",
      color: "text-violet-600",
      bg: "bg-violet-50",
      darkBg: "dark:bg-violet-950/30",
    },
    {
      title: "AI Queries",
      value: 0,
      icon: Zap,
      description: "Chat questions",
      color: "text-rose-600",
      bg: "bg-rose-50",
      darkBg: "dark:bg-rose-950/30",
    },
  ];

  const quickActions = [
    { label: "Upload Document", icon: Upload, view: "upload", description: "Add new files to analyze" },
    { label: "Chat with Document", icon: MessageSquare, view: "chat", description: "Ask questions about your docs" },
    { label: "Generate Quiz", icon: Brain, view: "quiz", description: "Test your knowledge" },
    { label: "Compare Documents", icon: GitCompareArrows, view: "comparison", description: "Find differences & similarities" },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* Welcome Header */}
      <motion.div variants={itemVariants} className="space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h1 className="text-2xl md:text-3xl font-bold">
            <span className="bg-gradient-to-r from-amber-600 via-orange-500 to-rose-500 bg-clip-text text-transparent">
              AI Document Intelligence
            </span>
          </h1>
        </div>
        <p className="text-muted-foreground text-sm md:text-base">
          Upload documents, generate AI-powered summaries, and extract intelligent insights from your files.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="overflow-hidden">
              <CardContent className="p-4 md:p-5">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl md:text-3xl font-bold">{stat.value.toLocaleString()}</p>
                    <p className="text-[11px] text-muted-foreground">{stat.description}</p>
                  </div>
                  <div className={`rounded-lg p-2.5 ${stat.bg} ${stat.darkBg}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Documents */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Recent Documents</CardTitle>
                  <CardDescription>Your latest uploaded files</CardDescription>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setCurrentView("upload")}>
                  View all <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {documents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <File className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-sm font-medium text-muted-foreground">No documents yet</p>
                  <p className="text-xs text-muted-foreground mb-3">Upload your first document to get started</p>
                  <Button size="sm" onClick={() => setCurrentView("upload")}>
                    <Upload className="mr-1.5 h-3.5 w-3.5" /> Upload
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {documents.slice(0, 5).map((doc, i) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors cursor-pointer group"
                      onClick={() => handleOpenDocument(doc)}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/5 border border-border">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{doc.title}</p>
                        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 uppercase">
                            {doc.fileType}
                          </Badge>
                          <span>{doc.wordCount.toLocaleString()} words</span>
                          <span>·</span>
                          <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        Open
                      </Button>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick Actions</CardTitle>
              <CardDescription>Get started quickly</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-2">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      onClick={() => handleQuickAction(action.view)}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-all text-left group"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/5">
                        <Icon className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{action.label}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{action.description}</p>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}