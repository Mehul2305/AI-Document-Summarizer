"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Monitor,
  Sparkles,
  Database,
  Shield,
  Info,
  Zap,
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
import { Separator } from "@/components/ui/separator";
import { useUIStore } from "@/store/ui-store";
import { useTheme } from "next-themes";

export function SettingsView() {
  const { theme, setTheme } = useUIStore();
  const { setTheme: setAppTheme } = useTheme();

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme as "light" | "dark" | "system");
    setAppTheme(newTheme);
  };

  const themeOptions = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-2xl"
    >
      <div className="space-y-2">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="h-6 w-6" /> Settings
        </h1>
        <p className="text-muted-foreground">Configure your preferences</p>
      </div>

      {/* Theme */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Choose your preferred theme</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const isActive = theme === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleThemeChange(opt.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-all ${
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${isActive ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span className="text-xs font-medium">{opt.label}</span>
                  {isActive && <Badge className="text-[9px]">Active</Badge>}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* AI Settings */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-500" /> AI Engine
          </CardTitle>
          <CardDescription>AI model configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Model</span>
            <Badge>Default LLM</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Max Context Window</span>
            <Badge variant="outline">12,000 chars</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Supported Languages</span>
            <Badge variant="outline">7 Languages</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Supported Formats */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Database className="h-4 w-4 text-emerald-500" /> Supported Formats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {["PDF", "DOCX", "TXT", "Markdown", "PPTX"].map((f) => (
              <Badge key={f} variant="secondary">
                {f}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4" /> About
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Name</span>
            <span className="font-medium text-foreground">
              DocIntel AI Summarizer 2.0
            </span>
          </div>
          <div className="flex justify-between">
            <span>Version</span>
            <span className="font-medium text-foreground">2.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Framework</span>
            <span className="font-medium text-foreground">
              Next.js 16 + TypeScript
            </span>
          </div>
          <div className="flex justify-between">
            <span>AI Engine</span>
            <span className="font-medium text-foreground">
              z-ai-web-dev-sdk
            </span>
          </div>
          <div className="flex justify-between">
            <span>Database</span>
            <span className="font-medium text-foreground">
              SQLite (Prisma ORM)
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
