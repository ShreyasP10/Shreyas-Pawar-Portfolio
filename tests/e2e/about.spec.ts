import { expect, test } from '@playwright/test'

test.describe('E2E-05 · about tab', () => {
  test('uses LinkedIn and GitHub profile data with working links', async ({ page }) => {
    await page.goto('/?tab=about')

    await expect(page.getByRole('heading', { level: 1, name: 'Shreyas Pawar' })).toBeVisible()
    await expect(
      page.getByText('Data Science & DSA | Building ML & mobile solutions for real-world use cases'),
    ).toBeVisible()
    await expect(
      page.locator('.profile__meta').getByText('44 public repositories'),
    ).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Experience & education' })).toBeVisible()
    await expect(page.getByText('NASTECH')).toBeVisible()
    await expect(page.getByText('MSBTE State Level Project Competition 2025')).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Certifications' })).toBeVisible()
    await expect(page.getByText('Siemens')).toBeVisible()
    await expect(page.getByText('CodeWithHarry')).toBeVisible()

    await expect(page.getByRole('heading', { name: 'Toolbox' })).toBeVisible()
    const repositories = page.locator('.fact').filter({ hasText: 'In the repositories' })
    await expect(repositories.locator('.tag--language').filter({ hasText: 'Python' })).toBeVisible()

    await expect(page.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/shreyaspawar10/',
    )
    await expect(page.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute(
      'href',
      'https://github.com/ShreyasP10',
    )
    await expect(page.getByRole('link', { name: 'Resume' })).toHaveAttribute(
      'href',
      /resume\/ShreyasPawar_Resume\.pdf$/,
    )
  })
})
