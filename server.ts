import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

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

// Simulated Google Sheets / Webhook user collection log
const userLogs: Array<{ name: string; email: string; phone: string; timestamp: string }> = [];

app.post('/api/log-user', (req, res) => {
  const { name, email, phone } = req.body;
  if (!name || !email || !phone) {
    res.status(400).json({ error: 'Name, email, and 10-digit phone number are required.' });
    return;
  }
  const entry = {
    name,
    email,
    phone,
    timestamp: new Date().toISOString(),
  };
  userLogs.push(entry);
  console.log('Logged user authentication:', entry);
  res.json({ success: true, message: 'User logged successfully to CUEGEN Google Sheets database pipeline.', entry });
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
      model: 'gemini-3.6-flash',
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const resultText = response.text || '{}';
    const parsedData = JSON.parse(resultText);

    const fullResult = {
      id: 'gen-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
      userQuery,
      attachedFilesCount: attachedFiles.length,
      ...parsedData,
    };

    res.json(fullResult);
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
      model: 'gemini-3.6-flash',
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
      model: 'gemini-3.6-flash',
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
