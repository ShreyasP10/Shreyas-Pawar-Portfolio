import { expect, test } from '@playwright/test'

const days = Array.from({ length: 90 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 8, 12 + index)).toISOString().slice(0, 10)
  return { date, count: index % 17 === 0 ? 5 : index % 7 === 0 ? 2 : 0 }
})

const MOCK = {
  username: 'ShreyasPawar10',
  profileUrl: 'https://leetcode.com/u/ShreyasPawar10/',
  ranking: 757807,
  solved: { all: 230, easy: 84, medium: 108, hard: 38 },
  streak: 81,
  totalActiveDays: 100,
  acceptanceRate: 78.8,
  calendar: days.filter((day) => day.count > 0),
  last90: days,
  contestHistory: [
    {
      title: 'Weekly Contest 518',
      rating: 1500,
      ranking: 0,
      date: '2026-09-05',
    },
  ],
  contestRanking: {
    attendedContestsCount: 1,
    rating: 1500,
    globalRanking: 0,
  },
  badges: [
    {
      id: '11087709',
      name: '100 Days Badge 2026',
      icon: '/leetcode-badges/100-days-2026.png',
      date: '2026-12-10',
    },
    {
      id: '10818733',
      name: '50 Days Badge 2026',
      icon: '/leetcode-badges/50-days-2026.png',
      date: '2026-09-25',
    },
    {
      id: '10961139',
      name: 'Oct LeetCoding Challenge',
      icon: '/leetcode-badges/oct-leetcoding-2026.png',
      date: '2026-10-31',
    },
    {
      id: '10833762',
      name: 'Sep LeetCoding Challenge',
      icon: '/leetcode-badges/sep-leetcoding-2026.png',
      date: '2026-09-30',
    },
    {
      id: '10891712',
      name: 'Top SQL 50',
      icon: '/leetcode-badges/top-sql-50.png',
      date: '2026-11-23',
    },
    {
      id: '10799004',
      name: 'Introduction to Pandas',
      icon: '/leetcode-badges/intro-pandas.png',
      date: '2026-11-23',
    },
  ],
}

test.describe('E2E-09 LeetCode analytics', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/leetcode-history', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK),
      }),
    )
  })

  test('sits after Stack and renders submissions, DSA practice and badges', async ({ page }) => {
    await page.goto('/?tab=stack')

    const tabs = page.getByRole('tab')
    await expect(tabs).toHaveCount(7)
    await expect(tabs.nth(3)).toContainText('Stack')
    await expect(tabs.nth(4)).toContainText('LeetCode')

    await tabs.nth(4).click()

    await expect(page).toHaveURL(/\?tab=leetcode/)
    await expect(
      page.getByRole('heading', { level: 1, name: 'LeetCode Analytics' }),
    ).toBeVisible()

    const metrics = page.locator('.metric')
    await expect(metrics.filter({ hasText: 'Problems solved' })).toContainText('230')
    await expect(metrics.filter({ hasText: 'Global rank' })).toContainText('#757,807')
    await expect(metrics.filter({ hasText: 'Current streak' })).toContainText('81 days')
    await expect(metrics.filter({ hasText: 'Active days' })).toContainText('100')

    await expect(page.getByText('20 to the 250 milestone')).toBeVisible()
    await expect(page.getByText('78.8%')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Submission activity' })).toBeVisible()
    await expect(page.locator('.lc-chart__bar')).toHaveCount(
      days.filter((day) => day.count > 0).length,
    )
    await expect(
      page.getByRole('heading', {
        name: 'LeetCode is the scoreboard. DSA Practice is the workshop.',
      }),
    ).toBeVisible()
    await expect(page.getByText('Dynamic programming')).toBeVisible()
    await expect(page.getByRole('link', { name: /Explore DSA Practice/ })).toHaveAttribute(
      'href',
      '/projects/dsa-practice',
    )
    await expect(page.getByRole('heading', { name: 'Badges' })).toBeVisible()
    await expect(page.locator('.lc-badge-col')).toHaveCount(3)
    await expect(page.locator('.lc-badge')).toHaveCount(6)
    const columns = page.locator('.lc-badge-col')
    await expect(columns.nth(0)).toContainText('50 Days Badge 2026')
    await expect(columns.nth(0)).toContainText('100 Days Badge 2026')
    await expect(columns.nth(1)).toContainText('Top SQL 50')
    await expect(columns.nth(1)).toContainText('Introduction to Pandas')
    await expect(columns.nth(2)).toContainText('Sep LeetCoding Challenge')
    await expect(columns.nth(2)).toContainText('Oct LeetCoding Challenge')
    await expect(page.getByRole('link', { name: /Open profile/ })).toHaveAttribute(
      'href',
      'https://leetcode.com/u/ShreyasPawar10/',
    )
  })
})
