export type PlatformCategory = 'llm' | 'image' | 'video' | 'code' | 'search';

export interface AIPlatform {
  id: string;
  name: string;
  company: string;
  category: PlatformCategory;
  iconName: string;
  description: string;
  syntaxGuide: string;
  badgeColor: string;
}

export interface IntentAnalysis {
  contentType: 'text' | 'image' | 'video' | 'code' | 'general';
  primaryGoal: string;
  targetPlatforms: string[];
  tone: 'professional' | 'casual' | 'formal' | 'creative' | 'technical' | 'persuasive';
  extractedTopics: string[];
  detectedGaps: string[];
  confidenceScores: {
    intentClarity: number; // 0 - 100
    contextCompleteness: number; // 0 - 100
    constraintSpecificity: number; // 0 - 100
    platformMatch: number; // 0 - 100
  };
}

export interface QualityMetrics {
  clarity: number; // 0 - 100
  completeness: number; // 0 - 100
  specificity: number; // 0 - 100
  creativity: number; // 0 - 100
  compatibility: number; // 0 - 100
  constraints: number; // 0 - 100
  overallScore: number; // Weighted average
}

export interface MasterPrompt {
  role: string;
  context: string;
  objectives: string[];
  constraints: string[];
  outputFormat: string;
  successCriteria: string;
  fullRawPrompt: string;
}

export interface PlatformPrompt {
  platformId: string;
  platformName: string;
  category: PlatformCategory;
  formattedPrompt: string;
  specialSyntaxUsed: string[];
  tuningExplanation: string;
}

export interface PromptGenerationResult {
  id: string;
  timestamp: string;
  userQuery: string;
  attachedFilesCount: number;
  intent: IntentAnalysis;
  masterPrompt: MasterPrompt;
  platformPrompts: Record<string, PlatformPrompt>; // platformId -> PlatformPrompt
  quality: QualityMetrics;
  suggestedImprovements: string[];
  isFavorite?: boolean;
  userEmail?: string;
}

export interface UserFeedback {
  id: string;
  userName: string;
  userEmail: string;
  rating: number; // 1 to 5
  experience: string;
  improvementsRequested: string;
  timestamp: string;
  likesCount?: number;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  loggedInAt: string;
  uid?: string;
  photoURL?: string;
}

export interface AIMemory {
  writingStyle: string;
  brandColors: string;
  targetAudience: string;
  industryFocus: string;
  preferredPlatforms: string[];
  outputFormatPreference: string;
  customInstructions: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category: 'Marketing' | 'Image' | 'Code' | 'Video' | 'Business' | 'Research';
  description: string;
  promptText: string;
  tags: string[];
  icon: string;
}

export interface AttachedFile {
  id: string;
  name: string;
  size: number;
  type: string; // 'image' | 'pdf' | 'doc' | 'code' | 'audio' | 'text'
  mimeType: string;
  dataUrl?: string; // base64 representation
  contentSnippet?: string;
}

export interface ChatAssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedPromptUpdate?: string;
}
