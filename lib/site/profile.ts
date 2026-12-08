import data from '@/data/github-stats.json'

export interface LanguageStat {
  name: string
  repos: number
  stars: number
}

export interface ProfileStats {
  followers: number
  publicRepos: number
  ownRepos: number
  ownPublicRepos: number
  ownPrivateRepos: number
  ownStars: number
  forkedRepos: number
  languages: LanguageStat[]
}

export const profileStats = data as ProfileStats
