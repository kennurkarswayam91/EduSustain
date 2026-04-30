export type Board = 'CBSE' | 'ICSE' | 'State Board';
export type Grade = '6' | '7' | '8' | '9' | '10' | '11' | '12';

export interface Question {
  id?: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface Quiz {
  id?: string;
  quizId: string;
  title: string;
  questions: Question[];
}

export interface Chapter {
  id: string;
  title: string;
  slug?: string;
  chapterNumber?: number;
  explanation: string;
  pdfNotesRef?: string;
  youtubeVideos: string[];
  animatedVideos?: string[];
  quiz?: Quiz;
  importantQuestions?: string[];
  formulas?: string[];
  summary?: string;
  youtubeSearchKeywords?: string;
  fileUrl?: string;
  images?: string[];
  isNote?: boolean;
  board: Board;
  grade: Grade;
  subject: string;
  keywords?: string[];
  learningObjectives?: string[];
  importantTopics?: string[];
}

export interface UserProfile {
  userId: string;
  email: string;
  fullName: string;
  role: 'student' | 'teacher' | 'admin';
  preferredBoard?: Board;
  preferredGrade?: Grade;
  completedChapters: string[]; // Chapter IDs
  quizScores: Record<string, number>; // quizId -> score
  bookmarks: string[]; // Chapter IDs
}

export interface Note {
  id?: string;
  title: string;
  class: Grade;
  board: Board;
  subject: string;
  description: string;
  fileUrl: string;
  fileName: string;
  storagePath?: string;
  uploadDate: any; // Firestore Timestamp
  uploadedBy: string;
}
