import { describe, expect, it } from 'vitest'
import {
  difficultyMix,
  formatRank,
  formatShortDate,
  LEETCODE_BADGE_ASSETS,
  nextMilestone,
  summarizeDays,
} from '@/lib/site/leetcode'

describe('UT-07 LeetCode analytics helpers', () => {
  it('formats global and contest ranks', () => {
    expect(formatRank(0)).toBe('Unranked')
    expect(formatRank(757807)).toBe('#757,807')
  })

  it('summarises the 90-day submission window', () => {
    expect(
      summarizeDays([
        { date: '2026-12-01', count: 3 },
        { date: '2026-12-02', count: 0 },
        { date: '2026-12-03', count: 5 },
      ]),
    ).toEqual({
      total: 8,
      average: 8 / 3,
      peak: 5,
      activeDays: 2,
    })
  })

  it('keeps the difficulty mix proportional', () => {
    expect(difficultyMix({ all: 10, easy: 5, medium: 3, hard: 2 })).toEqual([
      { name: 'Easy', count: 5, share: 0.5 },
      { name: 'Medium', count: 3, share: 0.3 },
      { name: 'Hard', count: 2, share: 0.2 },
    ])
  })

  it('finds the next fifty-problem milestone', () => {
    expect(nextMilestone(230)).toEqual({ target: 250, remaining: 20, progress: 0.92 })
    expect(nextMilestone(250)).toEqual({ target: 300, remaining: 50, progress: 250 / 300 })
  })

  it('shortens chart dates without losing the month or day', () => {
    expect(formatShortDate('2026-12-10')).toBe('12/10')
    expect(formatShortDate('2026-01-05')).toBe('1/5')
  })

  it('maps every earned badge to a local asset', () => {
    expect(Object.keys(LEETCODE_BADGE_ASSETS)).toHaveLength(6)
    expect(LEETCODE_BADGE_ASSETS['11087709']).toBe('/leetcode-badges/100-days-2026.png')
    expect(LEETCODE_BADGE_ASSETS['10891712']).toBe('/leetcode-badges/top-sql-50.png')
  })
})
