import { test, expect } from '@playwright/test'

test('Button renders variants', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.ts-btn').first()).toBeVisible()
  await expect(page.getByText('Primary')).toBeVisible()
  await expect(page.getByText('Success')).toBeVisible()
  await expect(page.getByText('Warning')).toBeVisible()
})

test('Input value binding', async ({ page }) => {
  await page.goto('/')
  const input = page.locator('.ts-input input').first()
  await expect(input).toBeVisible()
  await input.fill('Hello E2E')
  await expect(input).toHaveValue('Hello E2E')
})

test('Dialog open/close', async ({ page }) => {
  await page.goto('/')
  const openBtn = page.getByRole('button', { name: 'Open Dialog' })
  await expect(openBtn).toBeVisible()
  await openBtn.click()
  // Dialog 应该出现
  await expect(page.locator('.ts-dialog').first()).toBeVisible()
  // 点关闭按钮
  const closeBtn = page.locator('.ts-dialog__close').first()
  await closeBtn.click()
  // Dialog 应该消失
  await expect(page.locator('.ts-dialog').first()).toBeHidden()
})

test('Table renders rows', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('.ts-table__body .ts-table__row')
  await expect(rows.first()).toBeVisible()
  const count = await rows.count()
  expect(count).toBeGreaterThan(0)
})
