import type { Collaborator, Project } from './types'

const ATHARVA: Collaborator = {
  name: 'Atharva Mahajan',
  href: 'https://github.com/mahajanatharva1042',
  avatar: 'https://avatars.githubusercontent.com/u/293110789?v=4',
}

const MAAZ: Collaborator = {
  name: 'Maaz',
  href: 'https://github.com/The-Deep-99',
  avatar: 'https://avatars.githubusercontent.com/u/165475741?v=4',
}

const privateProject = (
  name: string,
  title: string,
  description: string,
  topics: string[],
  extra: Partial<Project> = {},
): Project => ({
  name,
  title,
  description,
  topics,
  full_name: 'private project',
  html_url: '',
  homepage: null,
  language: null,
  stargazers_count: 0,
  forks_count: 0,
  fork: false,
  archived: false,
  pushed_at: '',
  created_at: '',
  license: null,
  category: 'Private',
  featured: true,
  links: [],
  icon: null,
  status: 'private',
  isPrivate: true,
  ...extra,
})

export const PRIVATE_PROJECTS: Project[] = [
  privateProject(
    'cropiq',
    'CropIQ',
    'AI-powered crop disease detection platform with an Android app built in Java and a Next.js web portal. A TensorFlow Lite CNN identifies crop diseases on-device, recommends treatment and prevention, and syncs updates through Firebase.',
    ['android', 'tensorflow', 'firebase', 'computer-vision'],
    {
      language: 'Java',
      category: 'Mobile',
      html_url: 'https://github.com/ShreyasP10/CropIQ-Crop-Disease-Detection-App',
      homepage: 'https://cropiq-web-portal.vercel.app',
      collaborators: [ATHARVA, MAAZ],
    },
  ),
  privateProject(
    'samp-chat-in',
    'Samp.Chat.In',
    'Private communication and productivity platform with whitelisted access. It combines chat, records, sharing, meetings, schedules and AI assistance on a personal server, with strong privacy and access-control defaults.',
    ['privacy', 'chat', 'meetings', 'ai'],
    {
      collaborators: [ATHARVA],
    },
  ),
  privateProject(
    'stryva',
    'Stryva',
    'Private DSA practice desktop app that works standalone and as part of Samp.Chat.In. It is designed around focused problem solving, progress tracking and clear visual explanations of data structures and algorithms.',
    ['dsa', 'algorithms', 'visualization', 'education', 'desktop'],
    {
      category: 'Desktop',
      collaborators: [ATHARVA],
    },
  ),
  privateProject(
    'tactiq',
    'TactIQ',
    'Private B2B procurement negotiation platform. Next.js and FastAPI front the experience while LangGraph agents model negotiation strategy, supplier trade-offs and structured deal recommendations for procurement teams.',
    ['nextjs', 'fastapi', 'langgraph', 'procurement'],
    {
      language: 'TypeScript',
      html_url: 'https://github.com/The-Deep-99/TactIQ',
      collaborators: [ATHARVA, MAAZ],
    },
  ),
]
