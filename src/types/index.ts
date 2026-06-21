export type ViewType =
  | 'dashboard'
  | 'upload'
  | 'viewer'
  | 'chat'
  | 'comparison'
  | 'quiz'
  | 'flashcards'
  | 'settings';

export type SummaryType =
  | 'short'
  | 'medium'
  | 'detailed'
  | 'executive'
  | 'bullet'
  | 'action_items'
  | 'key_insights';

export type Language =
  | 'english'
  | 'hindi'
  | 'kannada'
  | 'spanish'
  | 'french'
  | 'german'
  | 'japanese';

export type AudienceType =
  | 'beginner'
  | 'student'
  | 'engineer'
  | 'executive'
  | 'researcher';

export interface Document {
  id: string;
  title: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  content: string;
  wordCount: number;
  charCount: number;
  pageCount: number;
  status: 'processing' | 'ready' | 'error';
  error?: string;
  tags: string;
  createdAt: string;
  updatedAt: string;
}

export interface Summary {
  id: string;
  documentId: string;
  type: SummaryType;
  language: Language;
  audience: AudienceType;
  content: string;
  tokenCount: number;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  documentId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Flashcard {
  front: string;
  back: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface UploadFile {
  file: File;
  id: string;
  progress: number;
  status: 'pending' | 'uploading' | 'processing' | 'done' | 'error';
  error?: string;
  document?: Document;
}

export interface ComparisonResult {
  similarities: string[];
  differences: string[];
  analysis: string;
}

export const SUMMARY_TYPES: { value: SummaryType; label: string; description: string }[] = [
  { value: 'short', label: 'Short Summary', description: 'Brief 2-3 sentence overview' },
  { value: 'medium', label: 'Medium Summary', description: 'Key points and main ideas' },
  { value: 'detailed', label: 'Detailed Summary', description: 'Comprehensive breakdown' },
  { value: 'executive', label: 'Executive Summary', description: 'Business-focused overview' },
  { value: 'bullet', label: 'Bullet Points', description: 'Scannable bullet points' },
  { value: 'action_items', label: 'Action Items', description: 'Key tasks and next steps' },
  { value: 'key_insights', label: 'Key Insights', description: 'Important findings and takeaways' },
];

export const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'kannada', label: 'Kannada' },
  { value: 'spanish', label: 'Spanish' },
  { value: 'french', label: 'French' },
  { value: 'german', label: 'German' },
  { value: 'japanese', label: 'Japanese' },
];

export const AUDIENCES: { value: AudienceType; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'student', label: 'Student' },
  { value: 'engineer', label: 'Engineer' },
  { value: 'executive', label: 'Executive' },
  { value: 'researcher', label: 'Researcher' },
];

export const FILE_TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  md: 'text/markdown',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

export const ACCEPTED_FILE_TYPES = Object.values(FILE_TYPES).join(',');

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB