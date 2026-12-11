import { expect, test } from '@playwright/test'

test.describe('E2E-04 · stack tab', () => {
  test('counts contributions, pages years and hands a language to projects', async ({ page }) => {
    await page.goto('/?tab=stack')

    await expect(page.getByRole('heading', { level: 1, name: 'Stack' })).toBeVisible()
    await expect(page.locator('.metric').filter({ hasText: 'Commits' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Languages' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Commits per week' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Activity' })).toBeVisible()
    await expect(page.locator('.chart__key--area')).toHaveText('Projects running')
    await expect(page.locator('.chart__key--bar')).toHaveText('Started that month')
    await expect(page.getByText('Show as table')).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Project timeline' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Topics used more than once' })).toHaveCount(0)
    await expect(page.getByText('Time range')).toHaveCount(0)
    await expect(page.getByText('6 months')).toHaveCount(0)
    await expect(page.getByText('12 months')).toHaveCount(0)
    await expect(page.getByText('Everything')).toHaveCount(0)

    await expect(page.locator('.lane').filter({ hasText: 'PayNow' })).toBeVisible()
    await expect(page.locator('.lane').filter({ hasText: 'Stryva' })).toBeVisible()
    await expect(page.locator('.lane').filter({ hasText: 'Samp.Chat.In' })).toBeVisible()
    await expect(page.locator('.lane[aria-label^="CropIQ —"]')).toBeVisible()

    const sampLane = page.locator('.lane[aria-label^="Samp.Chat.In"]')
    await expect(sampLane.locator('.lane__bar')).toHaveCount(3)
    await expect(sampLane).toHaveAttribute('aria-label', /manual period/)
    const stryvaLane = page.locator('.lane[aria-label^="Stryva"]')
    await expect(stryvaLane.locator('.lane__bar')).toHaveCount(3)
    const cropiqLane = page.locator('.lane[aria-label^="CropIQ —"]')
    await expect(cropiqLane.locator('.lane__bar')).toHaveCount(2)

    const year = page.locator('.chart__yearlabel')
    await expect(year).toHaveText('2026')
    await page.getByRole('button', { name: 'Previous year' }).click()
    await expect(year).toHaveText('2025')
    await page.getByRole('button', { name: 'Next year' }).click()
    await expect(year).toHaveText('2026')

    const notes = page.locator('.lane').filter({ hasText: 'Notes Application' })
    await expect(notes.locator('.lane__bar')).toHaveCount(2)

    await page.locator('.lbar').filter({ hasText: 'Python' }).click()

    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()
    await expect(page.getByLabel('Filter by language')).toHaveValue('Python')
  })
})
