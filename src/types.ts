export type Step = 1 | 2 | 3 | 4;

export interface AnalysisResult {
  score: number;
  missingKeywords: string[];
  feedback: string;
}

export interface CVBlock {
  id: string;
  title: string;
  content: string;
  originalContent: string;
  isOptimized?: boolean;
}
