"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  RotateCcw,
  Loader2,
  FileText,
  FileUp,
  ChevronLeft,
  ChevronRight,
  Layers,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUIStore } from "@/store/ui-store";
import { toast } from "sonner";

interface FlashcardData {
  front: string;
  back: string;
  difficulty: "easy" | "medium" | "hard";
}

const difficultyColors = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

export function FlashcardsView() {
  const {
    documents,
    selectedDocument,
    setSelectedDocument,
    flashcards,
    setFlashcards,
    isGeneratingFlashcards,
    setIsGeneratingFlashcards,
    setCurrentView,
  } = useUIStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardCount, setCardCount] = useState(10);

  const handleGenerate = async () => {
    if (!selectedDocument) {
      toast.error("Please select a document");
      return;
    }
    setIsGeneratingFlashcards(true);
    try {
      const res = await fetch("/api/documents/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDocument.id,
          cardCount,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (data.cards) {
        setFlashcards(data.cards);
        setCurrentIndex(0);
        setIsFlipped(false);
        toast.success(`Generated ${data.cards.length} flashcards!`);
      } else {
        throw new Error("No cards in response");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate flashcards");
    } finally {
      setIsGeneratingFlashcards(false);
    }
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((i) => Math.min(i + 1, flashcards.length - 1));
  };
  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((i) => Math.max(i - 1, 0));
  };

  const currentCard = flashcards[currentIndex];

  if (documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      >
        <div className="rounded-2xl p-6 bg-muted mb-4">
          <BookOpen className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">No Documents</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Upload documents to generate flashcards.
        </p>
        <Button onClick={() => setCurrentView("upload")}>
          <FileUp className="mr-2 h-4 w-4" /> Upload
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
          <BookOpen className="h-6 w-6 text-primary" /> Flashcard Generator
        </h1>
        <p className="text-muted-foreground">
          Study smarter with AI-generated flashcards
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <Select
              value={selectedDocument?.id || ""}
              onValueChange={(id) =>
                setSelectedDocument(
                  documents.find((d) => d.id === id) || null
                )
              }
            >
              <SelectTrigger>
                <FileText className="h-3.5 w-3.5 mr-1.5" />
                <SelectValue placeholder="Select document" />
              </SelectTrigger>
              <SelectContent>
                {documents.map((doc) => (
                  <SelectItem key={doc.id} value={doc.id}>
                    {doc.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Select
            value={String(cardCount)}
            onValueChange={(v) => setCardCount(Number(v))}
          >
            <SelectTrigger className="w-28">
              <Layers className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 Cards</SelectItem>
              <SelectItem value="10">10 Cards</SelectItem>
              <SelectItem value="15">15 Cards</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={handleGenerate}
            disabled={!selectedDocument || isGeneratingFlashcards}
          >
            {isGeneratingFlashcards ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BookOpen className="mr-2 h-4 w-4" />
            )}
            {isGeneratingFlashcards ? "Generating..." : "Generate"}
          </Button>
        </CardContent>
      </Card>

      {flashcards.length > 0 && (
        <>
          <div className="flex items-center gap-4">
            <Progress
              value={((currentIndex + 1) / flashcards.length) * 100}
              className="flex-1 h-2"
            />
            <span className="text-sm text-muted-foreground shrink-0">
              {currentIndex + 1} / {flashcards.length}
            </span>
          </div>

          <div className="flex items-center gap-4 justify-center">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <motion.div
              className="w-full max-w-lg cursor-pointer"
              style={{ perspective: "1000px" }}
              onClick={() => setIsFlipped(!isFlipped)}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div
                className="relative w-full min-h-[280px]"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5, type: "spring" }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Front */}
                <Card
                  className="absolute inset-0"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <CardContent className="flex flex-col items-center justify-center min-h-[280px] p-8 text-center">
                    <Badge variant="secondary" className="mb-4 text-[10px]">
                      QUESTION
                    </Badge>
                    <p className="text-lg font-semibold">{currentCard.front}</p>
                    <p className="text-xs text-muted-foreground mt-4">
                      Click to reveal answer
                    </p>
                  </CardContent>
                </Card>

                {/* Back */}
                <Card
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <CardContent className="flex flex-col items-center justify-center min-h-[280px] p-8 text-center">
                    <Badge variant="secondary" className="mb-4 text-[10px]">
                      ANSWER
                    </Badge>
                    <p className="text-base">{currentCard.back}</p>
                    <Badge
                      className={`mt-4 text-[10px] ${difficultyColors[currentCard.difficulty]}`}
                    >
                      {currentCard.difficulty}
                    </Badge>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            <Button
              variant="outline"
              size="icon"
              onClick={handleNext}
              disabled={currentIndex === flashcards.length - 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Restart
            </Button>
          </div>
        </>
      )}
    </motion.div>
  );
}
