import { AIPlatform } from '../types';

export const AI_PLATFORMS: AIPlatform[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT (GPT-4o)',
    company: 'OpenAI',
    category: 'llm',
    iconName: 'MessageSquare',
    description: 'Best for step-by-step reasoning, structured Markdown, and conversational dialogue.',
    syntaxGuide: 'Uses System / User instructions, Chain-of-Thought prompting, and explicit step definitions.',
    badgeColor: 'emerald'
  },
  {
    id: 'claude',
    name: 'Claude 3.5 Sonnet',
    company: 'Anthropic',
    category: 'llm',
    iconName: 'Sparkles',
    description: 'Superior for long-context analysis, XML structure, nuanced tone, and clean code generation.',
    syntaxGuide: 'Employs <context>, <instructions>, and <formatting> XML tag delimiters for extreme accuracy.',
    badgeColor: 'purple'
  },
  {
    id: 'gemini',
    name: 'Gemini 2.5 / 3',
    company: 'Google',
    category: 'llm',
    iconName: 'Zap',
    description: 'Multimodal powerhouse with massive context window, Google Search grounding, and structured JSON.',
    syntaxGuide: 'Formats with clear system directives, explicit multimodal references, and direct constraints.',
    badgeColor: 'blue'
  },
  {
    id: 'grok',
    name: 'Grok 3',
    company: 'xAI',
    category: 'llm',
    iconName: 'Activity',
    description: 'Direct, unfiltered, real-time web-enhanced LLM with technical analytical depth.',
    syntaxGuide: 'Emphasizes concise direct directives, current facts, and sharp, witty or technical framing.',
    badgeColor: 'amber'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek R1 / V3',
    company: 'DeepSeek',
    category: 'llm',
    iconName: 'Cpu',
    description: 'Open-weights reasoning leader specializing in deep mathematical logic, code, and system design.',
    syntaxGuide: 'Optimized with step-by-step reasoning triggers, boundary conditions, and formal logic blocks.',
    badgeColor: 'cyan'
  },
  {
    id: 'midjourney',
    name: 'Midjourney v6.1',
    company: 'Midjourney',
    category: 'image',
    iconName: 'Image',
    description: 'Gold standard for cinematic, artistic, hyper-photorealistic image generation.',
    syntaxGuide: 'Comma-separated aesthetic tags, subject/lighting/camera details, parameters like --ar 16:9 --v 6.1 --stylize 250.',
    badgeColor: 'pink'
  },
  {
    id: 'flux',
    name: 'FLUX.1',
    company: 'Black Forest Labs',
    category: 'image',
    iconName: 'Layers',
    description: 'Exceptional text-rendering, ultra-crisp photorealism, and accurate anatomical prompt compliance.',
    syntaxGuide: 'Natural language descriptive prompts specifying exact spatial positions, text in quotes, and lighting physics.',
    badgeColor: 'orange'
  },
  {
    id: 'stable-diffusion',
    name: 'Stable Diffusion 3.5',
    company: 'Stability AI',
    category: 'image',
    iconName: 'Grid',
    description: 'Open-source visual engine supporting precise prompt weights, positive/negative prompt structures.',
    syntaxGuide: 'Positive prompt (subject, artist style, rendering engine) + Negative prompt (blur, extra limbs, distortion).',
    badgeColor: 'indigo'
  },
  {
    id: 'ideogram',
    name: 'Ideogram 2.0',
    company: 'Ideogram',
    category: 'image',
    iconName: 'Type',
    description: 'Specialized in rendering perfect typography, posters, graphic design, and clean logo vector graphics.',
    syntaxGuide: 'Text content enclosed in quotation marks "Like This", design archetype tags (typography, vector art, vintage poster).',
    badgeColor: 'rose'
  },
  {
    id: 'dalle3',
    name: 'DALL·E 3',
    company: 'OpenAI',
    category: 'image',
    iconName: 'Palette',
    description: 'Deep natural language understanding with vivid automatic prompt expansion and safe creative outputs.',
    syntaxGuide: 'Rich narrative sentences describing exact scene elements, color harmonies, lighting mood, and composition.',
    badgeColor: 'teal'
  },
  {
    id: 'veo',
    name: 'Google Veo 2',
    company: 'Google',
    category: 'video',
    iconName: 'Video',
    description: 'High-definition 1080p/4K cinematic video generator with physics simulation and shot controls.',
    syntaxGuide: 'Cinematic camera moves (panning, slow push-in), subject trajectory, lighting conditions, and 24fps film style.',
    badgeColor: 'blue'
  },
  {
    id: 'sora',
    name: 'OpenAI Sora',
    company: 'OpenAI',
    category: 'video',
    iconName: 'Film',
    description: 'Physics-compliant long video generation with complex character persistence and camera motion.',
    syntaxGuide: 'Detailed world physics description, camera lens specifications (35mm anamorphic), subject motion, and depth of field.',
    badgeColor: 'emerald'
  },
  {
    id: 'runway',
    name: 'Runway Gen-3 Alpha',
    company: 'Runway',
    category: 'video',
    iconName: 'Clapperboard',
    description: 'Pioneer in video-to-video, motion control, keyframe animation, and camera trajectories.',
    syntaxGuide: 'Format: [Camera Movement]: [Subject Action], [Environment/Lighting], [Style/Atmosphere].',
    badgeColor: 'purple'
  },
  {
    id: 'kling',
    name: 'Kling AI 1.5',
    company: 'Kuaishou',
    category: 'video',
    iconName: 'Play',
    description: 'High-motion realistic video generator with long sequence consistency and physical dynamics.',
    syntaxGuide: 'Focuses on dynamic motion verbs, temporal continuity, particle physics, and 3D space movement.',
    badgeColor: 'violet'
  },
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    company: 'Perplexity',
    category: 'search',
    iconName: 'Search',
    description: 'Answer engine providing live web citation search, academic research synthesis, and data tables.',
    syntaxGuide: 'Frames as research questions, requests specific domain sources, and specifies structured tabular output format.',
    badgeColor: 'cyan'
  },
  {
    id: 'mistral',
    name: 'Mistral Le Chat / Large',
    company: 'Mistral AI',
    category: 'llm',
    iconName: 'Terminal',
    description: 'Efficient, high-speed open/frontier model strong in European languages, code, and strict JSON mode.',
    syntaxGuide: 'Direct system role prompt, bulleted task constraints, explicit output format declarations.',
    badgeColor: 'amber'
  },
  {
    id: 'llama',
    name: 'Meta Llama 3.3',
    company: 'Meta',
    category: 'llm',
    iconName: 'Code',
    description: 'World-leading open-source foundational model ideal for fine-tuning, system integration, and agents.',
    syntaxGuide: 'Formatted with system header `<|start_header_id|>system<|end_header_id|>` directives and user instructions.',
    badgeColor: 'blue'
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    company: 'Microsoft',
    category: 'code',
    iconName: 'FileCode',
    description: 'Enterprise & developer assistant integrated with GitHub, Office 365, and Azure development tools.',
    syntaxGuide: 'Contextual code prompt specifying framework versions, type safety requirements, and test harness code.',
    badgeColor: 'sky'
  }
];
