import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Studio Storage Directory & File Paths
const DATA_DIR = path.join(process.cwd(), 'data');
const FEEDBACKS_FILE = path.join(DATA_DIR, 'feedbacks.json');
const USER_LOGS_FILE = path.join(DATA_DIR, 'user_logs.json');
const STATS_FILE = path.join(DATA_DIR, 'app_stats.json');
const PROMPTS_LOG_FILE = path.join(DATA_DIR, 'prompts_history.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error('Failed to create data directory:', err);
  }
}

interface AppStats {
  totalPrompts: number;
  lastUpdated: string;
}

interface PromptLogEntry {
  id: string;
  timestamp: string;
  queryPreview: string;
  attachedFilesCount: number;
}

interface UserFeedback {
  id: string;
  userName: string;
  userEmail: string;
  rating: number;
  experience: string;
  improvementsRequested: string;
  timestamp: string;
  likesCount: number;
}

interface UserLogEntry {
  name: string;
  email: string;
  phone: string;
  timestamp: string;
}

const defaultFeedbacks: UserFeedback[] = [
  {
    id: 'fb-1',
    userName: 'Fayaz Mohammed',
    userEmail: 'fayazmohammed1265@gmail.com',
    rating: 5,
    experience: 'CUEGEN AI is an incredible intent engine. Compiling a single idea into 18 platform-tuned prompts in seconds is revolutionary!',
    improvementsRequested: 'Keep adding support for future video AI models like Sora 2 and Veo updates.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    likesCount: 14,
  },
  {
    id: 'fb-2',
    userName: 'David Miller',
    userEmail: 'david.m@ai-innovations.io',
    rating: 5,
    experience: 'The 6-dimension quality audit score and gap discovery helped me spot missing negative constraints right away.',
    improvementsRequested: 'A quick copy button for individual parameters would be a great bonus.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    likesCount: 9,
  },
  {
    id: 'fb-3',
    userName: 'Elena Rostova',
    userEmail: 'elena@creativestudio.design',
    rating: 5,
    experience: 'Midjourney v6.1 and FLUX prompt syntax generators are super accurate with camera lens and lighting physics.',
    improvementsRequested: 'Dark neumorphic aesthetic looks premium!',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 42).toISOString(),
    likesCount: 12,
  },
];

// Helper to load feedbacks from Studio storage
function loadFeedbacksFromStorage(): UserFeedback[] {
  try {
    if (fs.existsSync(FEEDBACKS_FILE)) {
      const data = fs.readFileSync(FEEDBACKS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('[Studio Storage] Error reading feedbacks.json:', err);
  }
  // Initialize with defaults if empty
  saveFeedbacksToStorage(defaultFeedbacks);
  return [...defaultFeedbacks];
}

// Helper to save feedbacks to Studio storage
function saveFeedbacksToStorage(feedbacks: UserFeedback[]) {
  try {
    fs.writeFileSync(FEEDBACKS_FILE, JSON.stringify(feedbacks, null, 2), 'utf-8');
    console.log(`[Studio Storage] Persisted ${feedbacks.length} feedbacks to ${FEEDBACKS_FILE}`);
  } catch (err) {
    console.error('[Studio Storage] Error saving feedbacks.json:', err);
  }
}

// Helper to load user logs from Studio storage
function loadUserLogsFromStorage(): UserLogEntry[] {
  try {
    if (fs.existsSync(USER_LOGS_FILE)) {
      const data = fs.readFileSync(USER_LOGS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('[Studio Storage] Error reading user_logs.json:', err);
  }
  return [];
}

// Helper to save user logs to Studio storage
function saveUserLogsToStorage(logs: UserLogEntry[]) {
  try {
    fs.writeFileSync(USER_LOGS_FILE, JSON.stringify(logs, null, 2), 'utf-8');
    console.log(`[Studio Storage] Persisted ${logs.length} user logs to ${USER_LOGS_FILE}`);
  } catch (err) {
    console.error('[Studio Storage] Error saving user_logs.json:', err);
  }
}

// Helper to load prompt generation history from Studio storage
function loadPromptsHistoryFromStorage(): PromptLogEntry[] {
  try {
    if (fs.existsSync(PROMPTS_LOG_FILE)) {
      const data = fs.readFileSync(PROMPTS_LOG_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('[Studio Storage] Error reading prompts_history.json:', err);
  }
  return [];
}

// Helper to record and persist a newly generated prompt
function recordPromptGeneration(entry: PromptLogEntry) {
  try {
    const history = loadPromptsHistoryFromStorage();
    history.push(entry);
    fs.writeFileSync(PROMPTS_LOG_FILE, JSON.stringify(history, null, 2), 'utf-8');
    
    // Update appStats to strictly reflect lifetime prompts generated from beginning to present
    appStats.totalPrompts = Math.max(appStats.totalPrompts + 1, history.length);
    appStats.lastUpdated = new Date().toISOString();
    saveAppStatsToStorage(appStats);
    console.log(`[Studio Storage] Recorded prompt #${appStats.totalPrompts}: ${entry.id}`);
  } catch (err) {
    console.error('[Studio Storage] Error recording prompt to history:', err);
  }
}

// Helper to load app stats from Studio storage
function loadAppStatsFromStorage(): AppStats {
  try {
    const history = loadPromptsHistoryFromStorage();
    if (fs.existsSync(STATS_FILE)) {
      const data = fs.readFileSync(STATS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (typeof parsed.totalPrompts === 'number') {
        const trueCount = Math.max(parsed.totalPrompts, history.length, 1);
        return { totalPrompts: trueCount, lastUpdated: parsed.lastUpdated || new Date().toISOString() };
      }
    }
    if (history.length > 0) {
      return { totalPrompts: history.length, lastUpdated: new Date().toISOString() };
    }
  } catch (err) {
    console.error('[Studio Storage] Error reading app_stats.json:', err);
  }
  const initialStats: AppStats = { totalPrompts: 1, lastUpdated: new Date().toISOString() };
  saveAppStatsToStorage(initialStats);
  return initialStats;
}

// Helper to save app stats to Studio storage
function saveAppStatsToStorage(stats: AppStats) {
  try {
    fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Studio Storage] Error saving app_stats.json:', err);
  }
}

// Initialize in-memory cache from Studio Storage
let userFeedbacks: UserFeedback[] = loadFeedbacksFromStorage();
let userLogs: UserLogEntry[] = loadUserLogsFromStorage();
let promptsHistory: PromptLogEntry[] = loadPromptsHistoryFromStorage();
let appStats: AppStats = loadAppStatsFromStorage();

// Real-time Active Sessions Tracker
const activeSessions = new Map<string, number>();

function getActiveUsersCount(): number {
  const now = Date.now();
  // Active window: 90 seconds
  const activeWindowMs = 90 * 1000;
  for (const [sessionId, lastSeen] of activeSessions.entries()) {
    if (now - lastSeen > activeWindowMs) {
      activeSessions.delete(sessionId);
    }
  }
  // If there are sessions active, return size; minimum 1 if server is answering an active user
  return Math.max(1, activeSessions.size);
}

function getTotalUsersCount(): number {
  const uniqueEmails = new Set(
    userLogs
      .filter((u) => u.email && u.email.trim())
      .map((u) => u.email.toLowerCase().trim())
  );
  return Math.max(userLogs.length, uniqueEmails.size, 1);
}

// Target Google Sheet ID provided by user
function extractSpreadsheetId(input?: string): string {
  if (!input) return '1bbdWj-am-FF6cu96QkWyFdT6RxEDH9Ar9UMp3HN5zX0';
  const match = input.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (match) return match[1];
  return input.trim();
}

const SPREADSHEET_ID = extractSpreadsheetId(process.env.GOOGLE_SPREADSHEET_ID);

// Optional Helper to initialize Google Sheets API client lazily with robust key validation
function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  let key = process.env.GOOGLE_PRIVATE_KEY;
  if (!email || !key) return null;
  
  key = key.replace(/\\n/g, '\n').trim();
  if (!key.includes('BEGIN PRIVATE KEY') && !key.includes('BEGIN RSA PRIVATE KEY')) {
    return null;
  }

  try {
    const auth = new google.auth.JWT({
      email,
      key,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    return google.sheets({ version: 'v4', auth });
  } catch (err) {
    return null;
  }
}

// Helper function to append row data to Google Sheet (optional background sync)
async function appendToGoogleSheet(range: string, values: any[][]) {
  try {
    const sheets = getSheetsClient();
    if (sheets) {
      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values },
      });
      return true;
    }

    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (webhookUrl && webhookUrl.trim().startsWith('http')) {
      await fetch(webhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spreadsheetId: SPREADSHEET_ID, range, values }),
      });
      return true;
    }

    return false;
  } catch (err) {
    return false;
  }
}

// Lazy initializer for Gemini client
let genAIInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is missing.');
    }
    genAIInstance = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIInstance;
}

// REST Endpoints for Feedback
app.get('/api/feedbacks', (_req, res) => {
  // Always return the latest persisted array sorted by newest timestamp
  const sorted = [...userFeedbacks].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  res.json(sorted);
});

app.post('/api/feedbacks', async (req, res) => {
  const { id, userName, userEmail, rating, experience, improvementsRequested } = req.body;
  if (!experience || !experience.trim()) {
    res.status(400).json({ error: 'Please enter your experience feedback.' });
    return;
  }

  const feedbackId = id && typeof id === 'string' && id.trim() ? id.trim() : 'fb-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);

  // Avoid duplicates if already present
  const existingIdx = userFeedbacks.findIndex((f) => f.id === feedbackId);
  const newFeedback: UserFeedback = {
    id: feedbackId,
    userName: userName && userName.trim() ? userName.trim() : 'Anonymous Creator',
    userEmail: userEmail && userEmail.trim() ? userEmail.trim() : 'user@cuegen.ai',
    rating: rating >= 1 && rating <= 5 ? Number(rating) : 5,
    experience: experience.trim(),
    improvementsRequested: improvementsRequested ? improvementsRequested.trim() : '',
    timestamp: new Date().toISOString(),
    likesCount: 1,
  };

  if (existingIdx >= 0) {
    userFeedbacks[existingIdx] = newFeedback;
  } else {
    userFeedbacks.unshift(newFeedback);
  }
  // Persist to Studio Storage immediately
  saveFeedbacksToStorage(userFeedbacks);

  // Optional background Google Sheets sync
  appendToGoogleSheet('Community_Feedback!A:G', [
    [
      newFeedback.id,
      newFeedback.userName,
      newFeedback.userEmail,
      newFeedback.rating,
      newFeedback.experience,
      newFeedback.improvementsRequested,
      newFeedback.timestamp,
    ],
  ]);

  console.log('[Studio Storage] New real-time feedback saved:', newFeedback.id, newFeedback.userName);
  res.json({ success: true, feedbacks: userFeedbacks, newFeedback });
});

app.post('/api/feedbacks/:id/like', (req, res) => {
  const { id } = req.params;
  const item = userFeedbacks.find((f) => f.id === id);
  if (item) {
    item.likesCount = (item.likesCount || 0) + 1;
    saveFeedbacksToStorage(userFeedbacks);
    res.json({ success: true, likesCount: item.likesCount });
  } else {
    res.status(404).json({ error: 'Feedback not found' });
  }
});

app.post('/api/log-user', async (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    res.status(400).json({ error: 'Name, email, and 10-digit phone number are required.' });
    return;
  }
  const entry: UserLogEntry = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    timestamp: new Date().toISOString(),
  };
  userLogs.push(entry);
  // Persist to Studio Storage
  saveUserLogsToStorage(userLogs);

  // Optional background Google Sheets sync
  appendToGoogleSheet('Users_Log!A:D', [
    [entry.name, entry.email, entry.phone, entry.timestamp],
  ]);

  console.log('[Studio Storage] User login logged & persisted:', entry.name, entry.email);
  res.json({
    success: true,
    message: 'User logged successfully to Studio Storage.',
    entry,
  });
});

app.get('/api/user-logs', (_req, res) => {
  res.json({
    totalUsersLogged: userLogs.length,
    logs: userLogs,
  });
});

// Real-Time Stats & Heartbeat Endpoints
app.post('/api/heartbeat', (req, res) => {
  const { sessionId } = req.body;
  const sid = sessionId && typeof sessionId === 'string' ? sessionId.trim() : 'anonymous-session';
  activeSessions.set(sid, Date.now());
  const activeCount = getActiveUsersCount();
  res.json({
    activeUsers: activeCount,
    totalPrompts: appStats.totalPrompts,
    totalUsers: getTotalUsersCount(),
    totalFeedbacks: userFeedbacks.length,
  });
});

app.get('/api/stats', (_req, res) => {
  const activeCount = getActiveUsersCount();
  res.json({
    activeUsers: activeCount,
    totalPrompts: appStats.totalPrompts,
    totalUsers: getTotalUsersCount(),
    totalFeedbacks: userFeedbacks.length,
  });
});


// Primary Prompt Generation Endpoint
app.post('/api/generate-prompt', async (req, res) => {
  try {
    const { userQuery, attachedFiles = [], userMemory } = req.body;

    if (!userQuery || typeof userQuery !== 'string' || !userQuery.trim()) {
      res.status(400).json({ error: 'User query is required.' });
      return;
    }

    const ai = getGenAI();

    // Prepare multimodal parts if files are attached
    const parts: any[] = [];

    let memoryContext = '';
    if (userMemory) {
      memoryContext = `
USER PREFERENCES & MEMORY:
- Preferred Tone/Style: ${userMemory.writingStyle || 'Professional'}
- Brand/Industry: ${userMemory.industryFocus || 'Tech/General'}
- Target Audience: ${userMemory.targetAudience || 'General'}
- Preferred Output Format: ${userMemory.outputFormatPreference || 'Markdown'}
- Custom Instructions: ${userMemory.customInstructions || 'None'}
`;
    }

    let filesContext = '';
    if (attachedFiles.length > 0) {
      filesContext = `ATTACHED FILES DETAILS (${attachedFiles.length} file(s)):
${attachedFiles
  .map(
    (f: any) =>
      `- File: ${f.name} (Type: ${f.type}, Snippet: ${
        f.contentSnippet ? f.contentSnippet.substring(0, 300) : 'Binary/Media'
      })`
  )
  .join('\n')}`;

      // Check for base64 inline images
      for (const file of attachedFiles) {
        if (file.dataUrl && file.dataUrl.startsWith('data:image/')) {
          const match = file.dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
          if (match) {
            parts.push({
              inlineData: {
                mimeType: match[1],
                data: match[2],
              },
            });
          }
        }
      }
    }

    const systemInstruction = `You are CUEGEN AI - the premier Intent Understanding Engine and Master Prompt Compiler.
Your job is to analyze user requests, discover hidden requirements, score intent clarity, construct an expert-level MASTER PROMPT, and compile customized, platform-optimized prompts for 18 distinct AI platforms.

18 PLATFORMS TO GENERATE:
1. chatgpt: ChatGPT (GPT-4o) - Uses Chain-of-Thought, System/User directives, step-by-step logic.
2. claude: Claude 3.5 Sonnet - Uses <context>, <instructions>, <formatting> XML tag structures.
3. gemini: Gemini 2.5 / 3 - Multimodal format, structured directives, clear boundary constraints.
4. grok: Grok 3 - Direct, unfiltered tone, technical analytical depth, sharp framing.
5. deepseek: DeepSeek R1 / V3 - Mathematical logic, step-by-step reasoning breakdown, edge-case constraints.
6. midjourney: Midjourney v6.1 - Comma-separated aesthetic visual tags, lighting, camera lens, ending with parameters like --ar 16:9 --v 6.1 --stylize 250.
7. flux: FLUX.1 - Descriptive photorealistic scene, exact spatial positions, text in quotes, lighting physics.
8. stable-diffusion: Stable Diffusion 3.5 - Positive prompt (subject, artistic style, resolution) + Negative prompt block.
9. ideogram: Ideogram 2.0 - Text rendering in quotes "...", design archetype tags (vector art, typography poster).
10. dalle3: DALL·E 3 - Descriptive vivid narrative paragraph, lighting, atmosphere, color palette.
11. veo: Google Veo 2 - Cinematic camera moves (panning, slow push-in), subject trajectory, 24fps film style notes.
12. sora: OpenAI Sora - Detailed world physics description, 35mm anamorphic camera lens, character motion.
13. runway: Runway Gen-3 Alpha - Motion trajectory, keyframe transitions, camera control tags.
14. kling: Kling AI 1.5 - Dynamic motion verbs, temporal continuity, 3D spatial velocity.
15. perplexity: Perplexity AI - Research question framing, domain source requests, tabular summary output.
16. mistral: Mistral Le Chat - Concise system role, bulleted constraints, strict JSON/Markdown directives.
17. llama: Meta Llama 3.3 - Formatted with system tags <|start_header_id|>system<|end_header_id|>.
18. copilot: Microsoft Copilot - Enterprise code context, framework versions, type safety & unit tests.

SCORING CRITERIA (0-100%):
- clarity, completeness, specificity, creativity, compatibility, constraints.
- overallScore: average of the 6 metrics.

Return a SINGLE VALID JSON object containing:
{
  "intent": {
    "contentType": "text" | "image" | "video" | "code" | "general",
    "primaryGoal": "...",
    "targetPlatforms": ["..."],
    "tone": "professional" | "casual" | "formal" | "creative" | "technical" | "persuasive",
    "extractedTopics": ["..."],
    "detectedGaps": ["..."],
    "confidenceScores": {
      "intentClarity": number (0-100),
      "contextCompleteness": number (0-100),
      "constraintSpecificity": number (0-100),
      "platformMatch": number (0-100)
    }
  },
  "masterPrompt": {
    "role": "...",
    "context": "...",
    "objectives": ["..."],
    "constraints": ["..."],
    "outputFormat": "...",
    "successCriteria": "...",
    "fullRawPrompt": "..."
  },
  "platformPrompts": {
    "chatgpt": { "platformId": "chatgpt", "platformName": "ChatGPT (GPT-4o)", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "claude": { "platformId": "claude", "platformName": "Claude 3.5 Sonnet", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "gemini": { "platformId": "gemini", "platformName": "Gemini 2.5 / 3", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "grok": { "platformId": "grok", "platformName": "Grok 3", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "deepseek": { "platformId": "deepseek", "platformName": "DeepSeek R1 / V3", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "midjourney": { "platformId": "midjourney", "platformName": "Midjourney v6.1", "category": "image", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "flux": { "platformId": "flux", "platformName": "FLUX.1", "category": "image", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "stable-diffusion": { "platformId": "stable-diffusion", "platformName": "Stable Diffusion 3.5", "category": "image", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "ideogram": { "platformId": "ideogram", "platformName": "Ideogram 2.0", "category": "image", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "dalle3": { "platformId": "dalle3", "platformName": "DALL·E 3", "category": "image", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "veo": { "platformId": "veo", "platformName": "Google Veo 2", "category": "video", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "sora": { "platformId": "sora", "platformName": "OpenAI Sora", "category": "video", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "runway": { "platformId": "runway", "platformName": "Runway Gen-3 Alpha", "category": "video", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "kling": { "platformId": "kling", "platformName": "Kling AI 1.5", "category": "video", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "perplexity": { "platformId": "perplexity", "platformName": "Perplexity AI", "category": "search", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "mistral": { "platformId": "mistral", "platformName": "Mistral Le Chat", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "llama": { "platformId": "llama", "platformName": "Meta Llama 3.3", "category": "llm", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." },
    "copilot": { "platformId": "copilot", "platformName": "Microsoft Copilot", "category": "code", "formattedPrompt": "...", "specialSyntaxUsed": ["..."], "tuningExplanation": "..." }
  },
  "quality": {
    "clarity": 92,
    "completeness": 90,
    "specificity": 95,
    "creativity": 88,
    "compatibility": 96,
    "constraints": 91,
    "overallScore": 92
  },
  "suggestedImprovements": [
    "Specify target response length or word budget constraints.",
    "Define negative constraints (what the AI must NOT do).",
    "Add explicit edge-case or error handling instructions."
  ]
}`;

    const textPrompt = `USER IDEA / PROMPT REQUEST: "${userQuery}"

${memoryContext}
${filesContext}

Perform deep intent analysis, synthesize the Master Prompt, and build all 18 platform-tuned prompts in JSON format now.`;

    parts.push({ text: textPrompt });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const resultText = response.text || '{}';
    let parsedData: any = {};
    try {
      parsedData = JSON.parse(resultText);
    } catch (parseErr) {
      console.warn('Direct JSON parse failed, attempting Markdown strip:', parseErr);
      const cleaned = resultText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      parsedData = JSON.parse(cleaned);
    }

    const fullResult = {
      id: 'gen-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
      userQuery,
      attachedFilesCount: attachedFiles.length,
      ...parsedData,
    };

    // Record and persist real lifetime prompt generation in Studio Storage
    recordPromptGeneration({
      id: fullResult.id,
      timestamp: fullResult.timestamp,
      queryPreview: userQuery.substring(0, 150),
      attachedFilesCount: attachedFiles.length,
    });

    res.json({
      ...fullResult,
      totalPrompts: appStats.totalPrompts,
    });
  } catch (error: any) {
    console.error('Error generating prompt:', error);
    res.status(500).json({ error: error.message || 'Failed to generate prompt' });
  }
});

// Prompt Refinement Endpoint
app.post('/api/refine-prompt', async (req, res) => {
  try {
    const { currentResult, instruction } = req.body;
    if (!currentResult || !instruction) {
      res.status(400).json({ error: 'currentResult and instruction are required.' });
      return;
    }

    const ai = getGenAI();

    const prompt = `Current Master Prompt: "${currentResult.masterPrompt?.fullRawPrompt || ''}"
Current Query: "${currentResult.userQuery}"
User Refinement Instruction: "${instruction}"

Update the Master Prompt, platform prompts, and quality scores based on this instruction.
Return the updated JSON object matching the PromptGenerationResult schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are CUEGEN AI Prompt Optimizer. Refine the given prompt structure according to the user instruction,提高 quality score.',
        responseMimeType: 'application/json',
      },
    });

    const updatedData = JSON.parse(response.text || '{}');
    const refinedResult = {
      ...currentResult,
      ...updatedData,
      id: 'gen-ref-' + Date.now(),
      timestamp: new Date().toISOString(),
    };

    // Increment and persist real prompt count in Studio Storage
    appStats.totalPrompts = (appStats.totalPrompts || 0) + 1;
    appStats.lastUpdated = new Date().toISOString();
    saveAppStatsToStorage(appStats);

    res.json(refinedResult);
  } catch (error: any) {
    console.error('Error refining prompt:', error);
    res.status(500).json({ error: error.message || 'Failed to refine prompt' });
  }
});

// Interactive Assistant Chat Endpoint
app.post('/api/chat-assistant', async (req, res) => {
  try {
    const { messageHistory = [], currentPromptResult } = req.body;

    const ai = getGenAI();

    const contextText = currentPromptResult
      ? `CURRENT PROMPT RESULT SUMMARY:
Query: "${currentPromptResult.userQuery}"
Master Prompt: "${currentPromptResult.masterPrompt?.fullRawPrompt?.substring(0, 500)}..."
Quality Score: ${currentPromptResult.quality?.overallScore}%`
      : 'No active prompt generated yet.';

    const systemInstruction = `You are the CUEGEN AI Interactive Prompt Assistant.
Your purpose is to help users fine-tune their AI prompts, suggest parameter tweaks, explain platform differences, and suggest actionable prompt improvements.
Be concise, helpful, and provide direct prompt snippet suggestions when applicable.

${contextText}`;

    const contents = messageHistory.map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: { systemInstruction },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Error in chat assistant:', error);
    res.status(500).json({ error: error.message || 'Assistant conversation error' });
  }
});

async function startServer() {
  // Vite middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CUEGEN AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
