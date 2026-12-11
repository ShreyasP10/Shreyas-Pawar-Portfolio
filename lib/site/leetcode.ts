export interface LeetCodeDay {
  date: string
  count: number
}

export interface LeetCodeSolved {
  all: number
  easy: number
  medium: number
  hard: number
}

export interface LeetCodeContestEntry {
  title: string
  rating: number
  ranking: number
  date: string
}

export interface LeetCodeContestRanking {
  attendedContestsCount: number
  rating: number
  globalRanking: number
}

export interface LeetCodeBadge {
  id: string
  name: string
  icon: string
  date: string
}

export const LEETCODE_BADGE_ASSETS: Record<string, string> = {
  '11087709': '/leetcode-badges/100-days-2026.png',
  '10818733': '/leetcode-badges/50-days-2026.png',
  '10961139': '/leetcode-badges/oct-leetcoding-2026.png',
  '10833762': '/leetcode-badges/sep-leetcoding-2026.png',
  '10891712': '/leetcode-badges/top-sql-50.png',
  '10799004': '/leetcode-badges/intro-pandas.png',
}

export interface LeetCodeHistory {
  username: string
  profileUrl: string
  ranking: number
  solved: LeetCodeSolved
  streak: number
  totalActiveDays: number
  acceptanceRate: number | null
  calendar: LeetCodeDay[]
  last90: LeetCodeDay[]
  contestHistory: LeetCodeContestEntry[]
  contestRanking: LeetCodeContestRanking | null
  badges: LeetCodeBadge[]
}

export function formatRank(ranking: number): string {
  if (!ranking) return 'Unranked'
  return `#${ranking.toLocaleString('en-US')}`
}

export function summarizeDays(days: LeetCodeDay[]) {
  if (days.length === 0) return { total: 0, average: 0, peak: 0, activeDays: 0 }

  let total = 0
  let peak = 0
  let activeDays = 0

  for (const day of days) {
    total += day.count
    peak = Math.max(peak, day.count)
    if (day.count > 0) activeDays += 1
  }

  return {
    total,
    average: total / days.length,
    peak,
    activeDays,
  }
}

export function difficultyMix(solved: LeetCodeSolved) {
  const total = solved.easy + solved.medium + solved.hard || solved.all || 1
  return [
    { name: 'Easy', count: solved.easy, share: solved.easy / total },
    { name: 'Medium', count: solved.medium, share: solved.medium / total },
    { name: 'Hard', count: solved.hard, share: solved.hard / total },
  ] as const
}

export function nextMilestone(solved: number) {
  const target = Math.max(50, Math.ceil((solved + 1) / 50) * 50)
  return {
    target,
    remaining: Math.max(0, target - solved),
    progress: Math.min(1, solved / target),
  }
}

export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-')
  if (!month || !day) return date
  return `${Number(month)}/${Number(day)}`
}
