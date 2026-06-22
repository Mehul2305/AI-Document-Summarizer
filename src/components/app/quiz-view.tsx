"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  CheckCircle,
  XCircle,
  Lightbulb,
  RotateCcw,
  Loader2,
  FileText,
  FileUp,
  Trophy,
  Target,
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

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export function QuizView() {
  const {
    documents,
    selectedDocument,
    setSelectedDocument,
    quizQuestions,
    setQuizQuestions,
    isGeneratingQuiz,
    setIsGeneratingQuiz,
    setCurrentView,
  } = useUIStore();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>(
    {}
  );
  const [showResults, setShowResults] = useState(false);
  const [showExplanation, setShowExplanation] = useState<Record<number, boolean>>(
    {}
  );
  const [questionCount, setQuestionCount] = useState(5);

  const handleGenerate = async () => {
    if (!selectedDocument) {
      toast.error("Please select a document first");
      return;
    }

    setIsGeneratingQuiz(true);
    setSelectedAnswers({});
    setShowResults(false);
    setShowExplanation({});

    try {
      const res = await fetch("/api/documents/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDocument.id,
          questionCount,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (data.questions) {
        setQuizQuestions(data.questions);
        toast.success(`Generated ${data.questions.length} questions!`);
      } else {
        throw new Error("No questions in response");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate quiz");
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleSelectAnswer = (questionIndex: number, optionIndex: number) => {
    if (showResults) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setShowResults(false);
    setShowExplanation({});
  };

  const score = quizQuestions.reduce((acc, q, i) => {
    return acc + (selectedAnswers[i] === q.correctAnswer ? 1 : 0);
  }, 0);

  if (documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      >
        <div className="rounded-2xl p-6 bg-muted mb-4">
          <Brain className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">No Documents Available</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Upload documents to generate quizzes.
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
          <Brain className="h-6 w-6 text-primary" /> Quiz Generator
        </h1>
        <p className="text-muted-foreground">
          Test your knowledge with AI-generated questions
        </p>
      </div>

      {/* Controls */}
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
            value={String(questionCount)}
            onValueChange={(v) => setQuestionCount(Number(v))}
          >
            <SelectTrigger className="w-28">
              <Target className="h-3.5 w-3.5 mr-1.5" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 Questions</SelectItem>
              <SelectItem value="5">5 Questions</SelectItem>
              <SelectItem value="10">10 Questions</SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={handleGenerate}
            disabled={!selectedDocument || isGeneratingQuiz}
          >
            {isGeneratingQuiz ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Brain className="mr-2 h-4 w-4" />
            )}
            {isGeneratingQuiz ? "Generating..." : "Generate Quiz"}
          </Button>
        </CardContent>
      </Card>

      {/* Quiz Questions */}
      {quizQuestions.length > 0 && (
        <>
          {/* Score Bar */}
          {showResults && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-emerald-200 dark:border-emerald-800">
                <CardContent className="p-4 flex items-center gap-4">
                  <Trophy className="h-8 w-8 text-amber-500" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold">
                        {score}/{quizQuestions.length}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ({Math.round((score / quizQuestions.length) * 100)}%)
                      </span>
                    </div>
                    <Progress
                      value={(score / quizQuestions.length) * 100}
                      className="h-2"
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetake}
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Retake
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <div className="space-y-4">
            {quizQuestions.map((q, qi) => (
              <motion.div
                key={qi}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: qi * 0.05 }}
              >
                <Card
                  className={
                    showResults
                      ? selectedAnswers[qi] === q.correctAnswer
                        ? "border-emerald-200 dark:border-emerald-800"
                        : "border-rose-200 dark:border-rose-800"
                      : ""
                  }
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-4">
                      <Badge variant="secondary" className="shrink-0 mt-0.5">
                        Q{qi + 1}
                      </Badge>
                      <p className="text-sm font-medium">{q.question}</p>
                    </div>
                    <div className="space-y-2 ml-8">
                      {q.options.map((option, oi) => {
                        const isSelected = selectedAnswers[qi] === oi;
                        const isCorrect = showResults && oi === q.correctAnswer;
                        const isWrong =
                          showResults && isSelected && oi !== q.correctAnswer;

                        return (
                          <button
                            key={oi}
                            onClick={() => handleSelectAnswer(qi, oi)}
                            className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                              isCorrect
                                ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-700"
                                : isWrong
                                  ? "border-rose-300 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-700"
                                  : isSelected
                                    ? "border-primary bg-primary/5"
                                    : "border-border hover:border-primary/30 hover:bg-accent/30"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className="flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-medium shrink-0">
                                {String.fromCharCode(65 + oi)}
                              </span>
                              <span>{option}</span>
                              {isCorrect && (
                                <CheckCircle className="ml-auto h-4 w-4 text-emerald-500 shrink-0" />
                              )}
                              {isWrong && (
                                <XCircle className="ml-auto h-4 w-4 text-rose-500 shrink-0" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {showResults && (
                      <div className="ml-8 mt-3">
                        <button
                          onClick={() =>
                            setShowExplanation((p) => ({
                              ...p,
                              [qi]: !p[qi],
                            }))
                          }
                          className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                        >
                          <Lightbulb className="h-3 w-3" />
                          {showExplanation[qi] ? "Hide" : "Show"} explanation
                        </button>
                        <AnimatePresence>
                          {showExplanation[qi] && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="text-xs text-muted-foreground mt-2 p-3 rounded-lg bg-muted/50"
                            >
                              {q.explanation}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {!showResults &&
            quizQuestions.length > 0 &&
            Object.keys(selectedAnswers).length === quizQuestions.length && (
              <div className="flex justify-center">
                <Button size="lg" onClick={handleSubmitQuiz}>
                  <Trophy className="mr-2 h-4 w-4" /> Submit Quiz
                </Button>
              </div>
            )}
        </>
      )}
    </motion.div>
  );
}
