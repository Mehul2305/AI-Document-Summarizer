import { create } from 'zustand';
import type { ViewType, Document, Summary, ChatMessage, UploadFile } from '@/types';

interface UIState {
  // Navigation
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // Documents
  documents: Document[];
  setDocuments: (docs: Document[]) => void;
  addDocument: (doc: Document) => void;
  removeDocument: (id: string) => void;
  updateDocument: (id: string, updates: Partial<Document>) => void;
  selectedDocument: Document | null;
  setSelectedDocument: (doc: Document | null) => void;

  // Upload
  uploadFiles: UploadFile[];
  addUploadFile: (file: UploadFile) => void;
  updateUploadFile: (id: string, updates: Partial<UploadFile>) => void;
  removeUploadFile: (id: string) => void;
  clearUploadFiles: () => void;
  isUploading: boolean;
  setIsUploading: (uploading: boolean) => void;

  // Summaries
  summaries: Summary[];
  setSummaries: (summaries: Summary[]) => void;
  addSummary: (summary: Summary) => void;
  activeSummaryType: string | null;
  setActiveSummaryType: (type: string | null) => void;
  isGenerating: boolean;
  setIsGenerating: (generating: boolean) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  selectedAudience: string;
  setSelectedAudience: (audience: string) => void;

  // Chat
  chatMessages: ChatMessage[];
  setChatMessages: (messages: ChatMessage[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChatMessages: () => void;
  isChatLoading: boolean;
  setIsChatLoading: (loading: boolean) => void;

  // Comparison
  comparisonDocA: Document | null;
  setComparisonDocA: (doc: Document | null) => void;
  comparisonDocB: Document | null;
  setComparisonDocB: (doc: Document | null) => void;
  comparisonResult: string | null;
  setComparisonResult: (result: string | null) => void;
  isComparing: boolean;
  setIsComparing: (comparing: boolean) => void;

  // Quiz & Flashcards
  quizQuestions: { question: string; options: string[]; correctAnswer: number; explanation: string }[];
  setQuizQuestions: (questions: { question: string; options: string[]; correctAnswer: number; explanation: string }[]) => void;
  flashcards: { front: string; back: string; difficulty: 'easy' | 'medium' | 'hard' }[];
  setFlashcards: (cards: { front: string; back: string; difficulty: 'easy' | 'medium' | 'hard' }[]) => void;
  isGeneratingQuiz: boolean;
  setIsGeneratingQuiz: (generating: boolean) => void;
  isGeneratingFlashcards: boolean;
  setIsGeneratingFlashcards: (generating: boolean) => void;

  // TTS
  isPlayingTTS: boolean;
  setIsPlayingTTS: (playing: boolean) => void;
  ttsAudioUrl: string | null;
  setTtsAudioUrl: (url: string | null) => void;

  // Settings
  aiModel: string;
  setAiModel: (model: string) => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Navigation
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // Documents
  documents: [],
  setDocuments: (docs) => set({ documents: docs }),
  addDocument: (doc) => set((state) => ({ documents: [doc, ...state.documents] })),
  removeDocument: (id) => set((state) => ({ documents: state.documents.filter((d) => d.id !== id) })),
  updateDocument: (id, updates) =>
    set((state) => ({
      documents: state.documents.map((d) => (d.id === id ? { ...d, ...updates } : d)),
      selectedDocument:
        state.selectedDocument?.id === id
          ? { ...state.selectedDocument, ...updates }
          : state.selectedDocument,
    })),
  selectedDocument: null,
  setSelectedDocument: (doc) => set({ selectedDocument: doc, summaries: [], chatMessages: [] }),

  // Upload
  uploadFiles: [],
  addUploadFile: (file) => set((state) => ({ uploadFiles: [...state.uploadFiles, file] })),
  updateUploadFile: (id, updates) =>
    set((state) => ({
      uploadFiles: state.uploadFiles.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    })),
  removeUploadFile: (id) =>
    set((state) => ({ uploadFiles: state.uploadFiles.filter((f) => f.id !== id) })),
  clearUploadFiles: () => set({ uploadFiles: [] }),
  isUploading: false,
  setIsUploading: (uploading) => set({ isUploading: uploading }),

  // Summaries
  summaries: [],
  setSummaries: (summaries) => set({ summaries }),
  addSummary: (summary) => set((state) => ({ summaries: [...state.summaries, summary] })),
  activeSummaryType: null,
  setActiveSummaryType: (type) => set({ activeSummaryType: type }),
  isGenerating: false,
  setIsGenerating: (generating) => set({ isGenerating: generating }),
  selectedLanguage: 'english',
  setSelectedLanguage: (lang) => set({ selectedLanguage: lang }),
  selectedAudience: 'general',
  setSelectedAudience: (audience) => set({ selectedAudience: audience }),

  // Chat
  chatMessages: [],
  setChatMessages: (messages) => set({ chatMessages: messages }),
  addChatMessage: (message) => set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  clearChatMessages: () => set({ chatMessages: [] }),
  isChatLoading: false,
  setIsChatLoading: (loading) => set({ isChatLoading: loading }),

  // Comparison
  comparisonDocA: null,
  setComparisonDocA: (doc) => set({ comparisonDocA: doc }),
  comparisonDocB: null,
  setComparisonDocB: (doc) => set({ comparisonDocB: doc }),
  comparisonResult: null,
  setComparisonResult: (result) => set({ comparisonResult: result }),
  isComparing: false,
  setIsComparing: (comparing) => set({ isComparing: comparing }),

  // Quiz & Flashcards
  quizQuestions: [],
  setQuizQuestions: (questions) => set({ quizQuestions: questions }),
  flashcards: [],
  setFlashcards: (cards) => set({ flashcards: cards }),
  isGeneratingQuiz: false,
  setIsGeneratingQuiz: (generating) => set({ isGeneratingQuiz: generating }),
  isGeneratingFlashcards: false,
  setIsGeneratingFlashcards: (generating) => set({ isGeneratingFlashcards: generating }),

  // TTS
  isPlayingTTS: false,
  setIsPlayingTTS: (playing) => set({ isPlayingTTS: playing }),
  ttsAudioUrl: null,
  setTtsAudioUrl: (url) => set({ ttsAudioUrl: url }),

  // Settings
  aiModel: 'default',
  setAiModel: (model) => set({ aiModel: model }),
  theme: 'system',
  setTheme: (theme) => set({ theme }),
}));