export interface Social {
  id: 'github' | 'instagram' | 'x'
  name: string
  handle: string
  href: string
}

export const SOCIALS: Social[] = [
  { id: 'github', name: 'GitHub', handle: '@ShreyasP10', href: 'https://github.com/ShreyasP10' },
  { id: 'instagram', name: 'Instagram', handle: '@shreyas_p10', href: 'https://www.instagram.com/shreyas_p10' },
  { id: 'x', name: 'X', handle: '@ShreyasP10', href: 'https://x.com/ShreyasP10' },
]
