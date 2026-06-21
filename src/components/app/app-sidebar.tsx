"use client";

import React from "react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  FileText,
  MessageSquare,
  GitCompareArrows,
  Brain,
  BookOpen,
  Settings,
  Sparkles,
  ChevronLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui-store";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import type { ViewType } from "@/types";

interface NavItem {
  id: ViewType;
  label: string;
  icon: React.ElementType;
  badge?: string;
}

const mainNavItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "upload", label: "Upload", icon: Upload },
  { id: "viewer", label: "Document Viewer", icon: FileText },
  { id: "chat", label: "Chat with Doc", icon: MessageSquare, badge: "AI" },
];

const advancedNavItems: NavItem[] = [
  { id: "comparison", label: "Compare Docs", icon: GitCompareArrows },
  { id: "quiz", label: "Quiz Generator", icon: Brain, badge: "AI" },
  { id: "flashcards", label: "Flashcards", icon: BookOpen, badge: "AI" },
];

export function AppSidebar() {
  const { currentView, setCurrentView, sidebarOpen, toggleSidebar, selectedDocument } =
    useUIStore();

  const handleNavClick = (viewId: ViewType) => {
    if (viewId !== "dashboard" && viewId !== "upload" && viewId !== "settings" && !selectedDocument) {
      // Allow navigation anyway - the views will handle the "no document selected" state
    }
    setCurrentView(viewId);
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-border bg-card transition-all duration-300 ease-in-out flex flex-col",
        sidebarOpen ? "w-64" : "w-16"
      )}
    >
      {/* Logo / Brand */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        {sidebarOpen && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight">DocIntel</span>
              <span className="text-[10px] text-muted-foreground leading-tight">AI Summarizer 2.0</span>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className={cn("h-8 w-8", !sidebarOpen && "mx-auto")}
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-transform",
              !sidebarOpen && "rotate-180"
            )}
          />
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-4">
        <div className="space-y-6 px-3">
          {/* Main Navigation */}
          <div className="space-y-1">
            {sidebarOpen && (
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Main
              </p>
            )}
            {mainNavItems.map((item) => (
              <NavItemButton
                key={item.id}
                item={item}
                isActive={currentView === item.id}
                onClick={() => handleNavClick(item.id)}
                collapsed={!sidebarOpen}
              />
            ))}
          </div>

          <Separator />

          {/* Advanced Features */}
          <div className="space-y-1">
            {sidebarOpen && (
              <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Advanced
              </p>
            )}
            {advancedNavItems.map((item) => (
              <NavItemButton
                key={item.id}
                item={item}
                isActive={currentView === item.id}
                onClick={() => handleNavClick(item.id)}
                collapsed={!sidebarOpen}
              />
            ))}
          </div>

          <Separator />

          {/* Settings */}
          <div className="space-y-1">
            <NavItemButton
              item={{ id: "settings", label: "Settings", icon: Settings }}
              isActive={currentView === "settings"}
              onClick={() => handleNavClick("settings")}
              collapsed={!sidebarOpen}
            />
          </div>
        </div>
      </ScrollArea>

      {/* Footer */}
      {sidebarOpen && (
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-2.5">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-3 w-3 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-medium">Powered by AI</span>
              <span className="text-[10px] text-muted-foreground">Enterprise Edition</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

function NavItemButton({
  item,
  isActive,
  onClick,
  collapsed,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
  collapsed: boolean;
}) {
  const Icon = item.icon;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
        isActive
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
        collapsed && "justify-center px-2"
      )}
      title={collapsed ? item.label : undefined}
    >
      <Icon className={cn("h-4 w-4 shrink-0", isActive && "text-primary-foreground")} />
      {!collapsed && (
        <>
          <span className="flex-1 text-left truncate">{item.label}</span>
          {item.badge && (
            <Badge
              variant={isActive ? "secondary" : "outline"}
              className={cn(
                "text-[10px] px-1.5 py-0 h-4",
                isActive && "bg-primary-foreground/20 text-primary-foreground border-primary-foreground/30"
              )}
            >
              {item.badge}
            </Badge>
          )}
        </>
      )}
    </button>
  );
}
