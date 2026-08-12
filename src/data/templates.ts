import { PromptTemplate } from '../types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tmpl-1',
    title: 'Viral SaaS Product Launch Campaign',
    category: 'Marketing',
    description: 'Generates high-converting launch copy for X/Twitter, LinkedIn, ProductHunt, and email newsletter.',
    promptText: 'I need a full product launch campaign for CUEGEN AI, a futuristic prompt engineering SaaS. Target audience: AI developers, digital marketers, and founders. Include viral hooks, bullet point features, pricing breakdown, and CTA.',
    tags: ['SaaS', 'Marketing', 'Product Hunt', 'Social Media'],
    icon: 'Rocket'
  },
  {
    id: 'tmpl-2',
    title: 'Photorealistic Cyberpunk Hero Image',
    category: 'Image',
    description: 'Generates ultra-detailed Midjourney/FLUX prompts for futuristic cyberpunk isometric UI illustrations.',
    promptText: 'Create a photorealistic 8K image prompt of a glowing holographic neural network interface floating over a tactile neumorphic dark glass workspace. Cyberpunk lighting, neon cyan and magenta accents, 35mm lens depth of field.',
    tags: ['Midjourney', 'FLUX', 'Cyberpunk', '3D Design'],
    icon: 'Image'
  },
  {
    id: 'tmpl-3',
    title: 'Full-Stack React + Node.js Architecture',
    category: 'Code',
    description: 'Prompt engineered for Claude/ChatGPT to generate clean, typed, modular full-stack codebase scaffolding.',
    promptText: 'Architect a full-stack React TypeScript frontend with Express Node.js backend. Must include RESTful API routes, error handling middleware, Zod schema validation, Tailwind CSS, and local state sync.',
    tags: ['React', 'TypeScript', 'Node.js', 'Architecture'],
    icon: 'Code'
  },
  {
    id: 'tmpl-4',
    title: 'Cinematic Drone Video Trailer Script',
    category: 'Video',
    description: 'Creates frame-by-frame visual shot lists and video generation prompts for Sora, Veo, and Runway.',
    promptText: 'Write a 15-second cinematic drone trailer prompt showing a futuristic eco-metropolis at sunrise. Smooth forward camera push, soft volumetric rays, 24fps film grain, photorealistic lighting physics.',
    tags: ['Sora', 'Veo', 'Runway', 'Cinematic'],
    icon: 'Video'
  },
  {
    id: 'tmpl-5',
    title: 'Executive B2B Sales Pitch Deck',
    category: 'Business',
    description: 'Structured 10-slide outline with pitch narrative, problem/solution, ROI projection, and objection handling.',
    promptText: 'Build a B2B enterprise sales pitch deck for an AI automation platform targeting Chief Technology Officers. Outline 10 slides focusing on ROI, security compliance, 40% time savings, and implementation roadmap.',
    tags: ['Sales', 'Pitch Deck', 'Enterprise', 'Strategy'],
    icon: 'Briefcase'
  },
  {
    id: 'tmpl-6',
    title: 'Academic Literature Review & Synthesis',
    category: 'Research',
    description: 'Perplexity & Claude optimized academic paper summarizer with citation extraction and research gaps.',
    promptText: 'Conduct a comprehensive literature review prompt analyzing recent advancements in Transformer attention mechanisms (2024-2026). Compare key methodologies, benchmarks, limitations, and future research directions.',
    tags: ['Academic', 'Research', 'Perplexity', 'Literature'],
    icon: 'BookOpen'
  }
];
