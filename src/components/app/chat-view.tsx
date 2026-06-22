"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Send,
  Trash2,
  FileText,
  Sparkles,
  User,
  Bot,
  Loader2,
  FileUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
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

const suggestedQuestions = [
  "What is the main topic of this document?",
  "Summarize the key points.",
  "What are the main conclusions?",
  "Extract any action items or tasks.",
  "What data or statistics are mentioned?",
  "Identify any risks or warnings.",
];

export function ChatView() {
  const {
    documents,
    selectedDocument,
    setSelectedDocument,
    chatMessages,
    setChatMessages,
    addChatMessage,
    clearChatMessages,
    isChatLoading,
    setIsChatLoading,
    setCurrentView,
  } = useUIStore();

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, scrollToBottom]);

  const handleSendMessage = async (messageText?: string) => {
    const text = messageText || input.trim();
    if (!text || !selectedDocument || isChatLoading) return;

    setInput("");

    // Add user message to UI immediately
    addChatMessage({
      id: Date.now().toString(),
      documentId: selectedDocument.id,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    });

    setIsChatLoading(true);

    try {
      const res = await fetch("/api/documents/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDocument.id,
          message: text,
          history: chatMessages.filter((m) => m.documentId === selectedDocument.id),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(errData?.error || `Server error (${res.status})`);
      }

      const data = await res.json();
      if (data.response) {
        addChatMessage({
          id: (Date.now() + 1).toString(),
          documentId: selectedDocument.id,
          role: "assistant",
          content: data.response,
          createdAt: new Date().toISOString(),
        });
      } else {
        throw new Error("No response from AI");
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Failed to process question";
      addChatMessage({
        id: (Date.now() + 1).toString(),
        documentId: selectedDocument.id,
        role: "assistant",
        content: `Sorry, ${errMsg}. Please try again.`,
        createdAt: new Date().toISOString(),
      });
      toast.error(errMsg);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSelectDocument = (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    if (doc) {
      setSelectedDocument(doc);
      clearChatMessages();
    }
  };

  const handleClearChat = () => {
    clearChatMessages();
  };

  if (!selectedDocument && documents.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] text-center"
      >
        <div className="rounded-2xl p-6 bg-muted mb-4">
          <MessageSquare className="h-12 w-12 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2">No Documents Available</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-md">
          Upload documents first to start chatting with them using AI.
        </p>
        <Button onClick={() => setCurrentView("upload")}>
          <FileUp className="mr-2 h-4 w-4" /> Upload Document
        </Button>
      </motion.div>
    );
  }

  const docMessages = chatMessages.filter((m) => m.documentId === selectedDocument?.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col h-[calc(100vh-8rem)]"
    >
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 shrink-0">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MessageSquare className="h-5 w-5 text-primary shrink-0" />
          <h1 className="text-lg font-semibold truncate">Chat with Document</h1>
          <div className="flex items-center gap-2 ml-auto">
            <Select
              value={selectedDocument?.id || ""}
              onValueChange={handleSelectDocument}
            >
              <SelectTrigger className="w-48 h-8 text-xs">
                <FileText className="h-3 w-3 mr-1" />
                <SelectValue placeholder="Select document" />
              </SelectTrigger>
              <SelectContent>
                {documents.map((doc) => (
                  <SelectItem key={doc.id} value={doc.id} className="text-xs">
                    {doc.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {docMessages.length > 0 && (
              <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={handleClearChat}>
                <Trash2 className="mr-1 h-3 w-3" /> Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <Card className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full p-4">
            {docMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center">
                <div className="rounded-2xl p-4 bg-muted mb-3">
                  <Bot className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold mb-1">Ask about your document</h3>
                <p className="text-xs text-muted-foreground mb-4 max-w-sm">
                  I can answer questions, find information, and provide insights from &quot;{selectedDocument?.title}&quot;
                </p>
                <div className="grid grid-cols-2 gap-2 max-w-md">
                  {suggestedQuestions.map((q, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => handleSendMessage(q)}
                      className="text-left p-2.5 rounded-lg border border-border text-xs hover:bg-accent/50 transition-colors"
                    >
                      {q}
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-w-3xl mx-auto">
                <AnimatePresence mode="popLayout">
                  {docMessages.map((msg, _i) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 shrink-0 mt-1">
                          <Bot className="h-3.5 w-3.5 text-primary" />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : "bg-muted rounded-tl-sm"
                        }`}
                      >
                        {msg.role === "assistant" ? (
                          <div className="prose prose-sm max-w-none dark:prose-invert prose-p:m-0 prose-headings:m-0">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        )}
                      </div>
                      {msg.role === "user" && (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary shrink-0 mt-1">
                          <User className="h-3.5 w-3.5 text-primary-foreground" />
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Typing indicator */}
                {isChatLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3 items-start"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 shrink-0">
                      <Bot className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex gap-1">
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                          className="w-2 h-2 rounded-full bg-muted-foreground/50"
                        />
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
                          className="w-2 h-2 rounded-full bg-muted-foreground/50"
                        />
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
                          className="w-2 h-2 rounded-full bg-muted-foreground/50"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Input Area */}
        <Separator />
        <div className="p-4 shrink-0">
          <div className="flex gap-2 max-w-3xl mx-auto">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about the document..."
              className="min-h-[44px] max-h-32 resize-none text-sm"
              rows={1}
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={!input.trim() || isChatLoading || !selectedDocument}
              size="icon"
              className="h-11 w-11 shrink-0"
            >
              {isChatLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}