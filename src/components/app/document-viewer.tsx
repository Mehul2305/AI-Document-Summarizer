"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Sparkles,
  Volume2,
  Copy,
  MessageSquare,
  Trash2,
  ChevronDown,
  ChevronUp,
  Clock,
  BookOpen,
  Target,
  Users,
  Languages,
  Loader2,
  FileUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useUIStore } from "@/store/ui-store";
import { SUMMARY_TYPES, LANGUAGES, AUDIENCES, type SummaryType, type Language, type AudienceType } from "@/types";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

const summaryIcons: Record<string, React.ElementType> = {
  short: Target,
  medium: FileText,
  detailed: BookOpen,
  executive: Users,
  bullet: Sparkles,
  action_items: Target,
  key_insights: Sparkles,
};

export function DocumentViewer() {
  const {
    selectedDocument,
    setSelectedDocument,
    summaries,
    setSummaries,
    addSummary,
    isGenerating,
    setIsGenerating,
    activeSummaryType,
    setActiveSummaryType,
    setCurrentView,
    removeDocument,
    isPlayingTTS,
    setIsPlayingTTS,
    ttsAudioUrl,
    setTtsAudioUrl,
  } = useUIStore();

  const [contentOpen, setContentOpen] = useState(false);
  const [summaryLanguage, setSummaryLanguage] = useState<Language>("english");
  const [summaryAudience, setSummaryAudience] = useState<AudienceType>("beginner");
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (selectedDocument) {
      let cancelled = false;
      (async () => {
        try {
          const res = await fetch(`/api/documents/${selectedDocument.id}`);
          if (cancelled) return;
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          if (cancelled) return;
          if (data.document) {
            setSelectedDocument(data.document);
            if (data.document.summaries) {
              setSummaries(data.document.summaries);
            }
          }
        } catch {
          // Silently handle fetch failures
        }
      })();
      return () => { cancelled = true; };
    }
  }, [selectedDocument?.id, setSelectedDocument, setSummaries]);

  const handleGenerateSummary = async (type: SummaryType) => {
    if (!selectedDocument) return;
    setIsGenerating(true);
    setActiveSummaryType(type);

    try {
      const res = await fetch("/api/documents/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDocument.id,
          type,
          language: summaryLanguage,
          audience: summaryAudience,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (data.summary) {
        addSummary(data.summary);
        toast.success(`${type.replace("_", " ")} summary generated!`);
      } else {
        throw new Error("No summary in response");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate summary");
    } finally {
      setIsGenerating(false);
      setActiveSummaryType(null);
    }
  };

  const handleTTS = async (text: string) => {
    if (isPlayingTTS && ttsAudioUrl && audioRef.current) {
      audioRef.current.pause();
      setIsPlayingTTS(false);
      setTtsAudioUrl(null);
      return;
    }

    try {
      setIsPlayingTTS(true);
      const res = await fetch("/api/documents/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.substring(0, 1024) }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `TTS failed (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setTtsAudioUrl(url);

      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = url;
          audioRef.current.play();
        }
      }, 100);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate speech");
      setIsPlayingTTS(false);
    }
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const handleDelete = async () => {
    if (!selectedDocument) return;
    try {
      const res = await fetch("/api/documents", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedDocument.id }),
      });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      removeDocument(selectedDocument.id);
      setSelectedDocument(null);
      setCurrentView("dashboard");
      toast.success("Document deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete document");
    }
  };

  // No document selected state
  if (!selectedDocument) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      >
        <div className="rounded-2xl p-6 bg-muted mb-4">
          <FileText className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">No Document Selected</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-md">
          Upload a new document or select one from the dashboard to start analyzing with AI.
        </p>
        <div className="flex gap-3">
          <Button onClick={() => setCurrentView("upload")}>
            <FileUp className="mr-2 h-4 w-4" /> Upload Document
          </Button>
          <Button variant="outline" onClick={() => setCurrentView("dashboard")}>
            Go to Dashboard
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Audio element for TTS */}
      {ttsAudioUrl && (
        <audio ref={audioRef} onEnded={() => setIsPlayingTTS(false)} />
      )}

      {/* Document Header */}
      <Card>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold truncate">{selectedDocument.title}</h1>
                <Badge variant="outline" className="uppercase text-[10px]">
                  {selectedDocument.fileType}
                </Badge>
                {selectedDocument.status === "ready" && (
                  <Badge variant="default" className="text-[10px] bg-emerald-600">
                    Ready
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5" />
                  {selectedDocument.wordCount.toLocaleString()} words
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  {selectedDocument.pageCount} page{selectedDocument.pageCount !== 1 ? "s" : ""}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(selectedDocument.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => setCurrentView("chat")}>
                <MessageSquare className="mr-1.5 h-3.5 w-3.5" /> Chat
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Document</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete &quot;{selectedDocument.title}&quot;? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Generation Section */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-500" />
                AI Summary Generator
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-1">
                Select a summary type and click generate
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={summaryLanguage} onValueChange={(v) => setSummaryLanguage(v as Language)}>
                <SelectTrigger className="w-32 h-8 text-xs">
                  <Languages className="h-3 w-3 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((l) => (
                    <SelectItem key={l.value} value={l.value} className="text-xs">
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={summaryAudience} onValueChange={(v) => setSummaryAudience(v as AudienceType)}>
                <SelectTrigger className="w-32 h-8 text-xs">
                  <Users className="h-3 w-3 mr-1" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AUDIENCES.map((a) => (
                    <SelectItem key={a.value} value={a.value} className="text-xs">
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {SUMMARY_TYPES.map((st) => {
              const Icon = summaryIcons[st.value] || Sparkles;
              const isGeneratingThis = isGenerating && activeSummaryType === st.value;
              const hasThisSummary = summaries.some((s) => s.type === st.value);

              return (
                <motion.button
                  key={st.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleGenerateSummary(st.value)}
                  disabled={isGenerating}
                  className={`flex flex-col items-start gap-1 p-3 rounded-lg border text-left transition-all ${
                    hasThisSummary
                      ? "border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                      : "border-border hover:border-primary/30 hover:bg-accent/50"
                  } ${isGeneratingThis ? "opacity-70" : ""}`}
                >
                  <div className="flex items-center gap-2 w-full">
                    <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="text-xs font-medium truncate">{st.label}</span>
                    {hasThisSummary && <CheckBadge />}
                  </div>
                  <span className="text-[10px] text-muted-foreground leading-tight">{st.description}</span>
                  {isGeneratingThis && <Loader2 className="h-3 w-3 animate-spin text-primary mt-1" />}
                </motion.button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Generated Summaries */}
      <AnimatePresence>
        {summaries.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              Generated Summaries ({summaries.length})
            </h2>
            <Tabs defaultValue={summaries[0]?.id} className="space-y-4">
              <TabsList className="flex flex-wrap h-auto gap-1 bg-muted p-1 rounded-lg">
                {summaries.map((s) => (
                  <TabsTrigger key={s.id} value={s.id} className="text-xs px-3 py-1.5">
                    {s.type.replace(/_/g, " ")}
                    <Badge variant="outline" className="ml-1.5 text-[9px] px-1 py-0 h-3">
                      {s.language}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
              {summaries.map((summary) => (
                <TabsContent key={summary.id} value={summary.id}>
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge>{summary.type.replace(/_/g, " ")}</Badge>
                          <Badge variant="outline">{summary.language}</Badge>
                          <Badge variant="secondary" className="text-[10px]">
                            {summary.tokenCount} tokens
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleTTS(summary.content)}
                          >
                            {isPlayingTTS ? (
                              <Volume2 className="h-3.5 w-3.5 text-amber-500" />
                            ) : (
                              <Volume2 className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleCopyToClipboard(summary.content)}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="prose prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-headings:font-semibold">
                        <ReactMarkdown>{summary.content}</ReactMarkdown>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Document Content Preview */}
      <Collapsible open={contentOpen} onOpenChange={setContentOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <div className="w-full cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Document Content
                  </CardTitle>
                  <span className="p-1.5 rounded-md hover:bg-accent transition-colors">
                    {contentOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </span>
                </div>
              </CardHeader>
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent>
              <div className="max-h-96 overflow-y-auto rounded-lg border border-border p-4 bg-muted/30">
                <pre className="text-xs whitespace-pre-wrap font-mono leading-relaxed">{selectedDocument.content}</pre>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </motion.div>
  );
}

function CheckBadge() {
  return (
    <span className="ml-auto flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
      <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </span>
  );
}