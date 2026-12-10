export interface Social {
  id: 'github' | 'linkedin' | 'indiedb' | 'instagram' | 'x'
  name: string
  handle: string
  href: string
}

export const SOCIALS: Social[] = [
  { id: 'github', name: 'GitHub', handle: '@ShreyasP10', href: 'https://github.com/ShreyasP10' },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    handle: 'in/shreyaspawar10',
    href: 'https://www.linkedin.com/in/shreyaspawar10/',
  },
  {
    id: 'indiedb',
    name: 'IndieDB',
    handle: 'shreyaspawar',
    href: 'https://www.indiedb.com/members/shreyaspawar/',
  },
  { id: 'instagram', name: 'Instagram', handle: '@shreyas_p10', href: 'https://www.instagram.com/shreyas_p10' },
  { id: 'x', name: 'X', handle: '@ShreyasPawar_', href: 'https://x.com/ShreyasPawar_' },
]
