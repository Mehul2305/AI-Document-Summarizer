"use client";

import React from "react";
import { AppSidebar } from "@/components/app/app-sidebar";
import { DashboardView } from "@/components/app/dashboard-view";
import { UploadView } from "@/components/app/upload-view";
import { DocumentViewer } from "@/components/app/document-viewer";
import { ChatView } from "@/components/app/chat-view";
import { ComparisonView } from "@/components/app/comparison-view";
import { QuizView } from "@/components/app/quiz-view";
import { FlashcardsView } from "@/components/app/flashcards-view";
import { SettingsView } from "@/components/app/settings-view";
import { useUIStore } from "@/store/ui-store";
import { cn } from "@/lib/utils";

export default function Home() {
  const { currentView, sidebarOpen } = useUIStore();

  const renderView = () => {
    switch (currentView) {
      case "dashboard":
        return <DashboardView />;
      case "upload":
        return <UploadView />;
      case "viewer":
        return <DocumentViewer />;
      case "chat":
        return <ChatView />;
      case "comparison":
        return <ComparisonView />;
      case "quiz":
        return <QuizView />;
      case "flashcards":
        return <FlashcardsView />;
      case "settings":
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppSidebar />
      <main
        className={cn(
          "transition-all duration-300 ease-in-out min-h-screen",
          sidebarOpen ? "ml-64" : "ml-16"
        )}
      >
        <div className="p-4 md:p-6 lg:p-8 pb-24">
          {renderView()}
        </div>

        {/* Sticky Footer */}
        <footer className="fixed bottom-0 right-0 z-30 border-t border-border bg-card/80 backdrop-blur-sm">
          <div
            className={cn(
              "flex items-center justify-between px-4 py-2 transition-all duration-300",
              sidebarOpen ? "w-[calc(100vw-16rem)]" : "w-[calc(100vw-4rem)]"
            )}
          >
            <p className="text-[11px] text-muted-foreground">
              DocIntel AI Summarizer 2.0 — Enterprise Document Intelligence
            </p>
            <p className="text-[11px] text-muted-foreground">
              Powered by z-ai-web-dev-sdk
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
