export type Tab = 'analyze' | 'chat' | 'journal';

// Garden Analyzer types
export interface CropCell {
  row: number;
  col: number;
  crop: string;
  emoji: string;
  color: string;
  notes: string;
}

export interface LayoutZone {
  name: string;
  cells: CropCell[];
}

export interface GardenLayout {
  gridSize: { rows: number; cols: number };
  zones: LayoutZone[];
}

export interface AnalysisResult {
  viable: boolean;
  viabilityScore: number;
  summary: string;
  concerns: string[];
  needsMoreInfo: boolean;
  questions: string[];
  layout?: GardenLayout;
  companionPlantingNotes: string;
}

export type AnalysisStatus = 'idle' | 'loading' | 'needsMoreInfo' | 'done' | 'error';

// Chat types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  images?: string[]; // data URLs for display
  isStreaming?: boolean;
}

export interface PendingImage {
  dataUrl: string;
  base64: string;
  mimeType: string;
  name: string;
}
