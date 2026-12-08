import type { Project } from './types'

const privateProject = (
  name: string,
  title: string,
  description: string,
  topics: string[],
  extra: Partial<Pick<Project, 'language' | 'page' | 'icon' | 'iconDark' | 'noRequests'>> = {},
): Project => ({
  name,
  title,
  description,
  topics,
  full_name: 'private project',
  html_url: '',
  homepage: null,
  language: 'Kotlin',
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
    'AI-powered crop disease detection platform with an Android app (Java + Kotlin) and admin dashboard. A TensorFlow/TensorFlow Lite CNN identifies crop diseases, recommends treatment and prevention, and pushes updates through Firebase.',
    ['android', 'tensorflow', 'firebase', 'computer-vision'],
    { language: 'Kotlin', noRequests: true },
  ),
]
