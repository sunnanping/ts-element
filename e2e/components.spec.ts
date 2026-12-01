import { test, expect } from '@playwright/test'

test('Button renders variants', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.ts-btn').first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Primary' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Success' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Warning' })).toBeVisible()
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
  await expect(page.locator('.ts-dialog').first()).toBeVisible()
  const closeBtn = page.locator('.ts-dialog__close').first()
  await closeBtn.click()
  await expect(page.locator('.ts-dialog').first()).toBeHidden()
})

test('Table renders rows', async ({ page }) => {
  await page.goto('/')
  const rows = page.locator('.ts-table__body .ts-table__row')
  await expect(rows.first()).toBeVisible()
  const count = await rows.count()
  expect(count).toBeGreaterThan(0)
})

test('Select dropdown and selection', async ({ page }) => {
  await page.goto('/')
  const select = page.locator('.ts-select').first()
  await select.click()
  const option = page.locator('.ts-select__option').filter({ hasText: 'Option 1' }).first()
  await expect(option).toBeVisible()
  await option.click()
  await expect(page.locator('.ts-select__selected').first()).toContainText('Option 1')
})

test('Badge render', async ({ page }) => {
  await page.goto('/')
  const badge = page.locator('.ts-badge').first()
  await expect(badge).toBeVisible()
  await expect(badge.locator('.ts-badge__badge')).toBeVisible()
})

test('Rate render', async ({ page }) => {
  await page.goto('/')
  const rate = page.locator('.ts-rate').first()
  await expect(rate).toBeVisible()
  await expect(rate.locator('.ts-rate__star').first()).toBeVisible()
})

test('Radio group selection', async ({ page }) => {
  await page.goto('/')
  const radio = page.locator('.ts-radio').nth(1)
  await expect(radio).toBeVisible()
  await radio.click()
  await expect(radio).toHaveClass(/ts-radio--checked/)
})

test('Pagination page change', async ({ page }) => {
  await page.goto('/')
  const nextBtn = page.locator('.ts-pagination__next').first()
  await nextBtn.click()
  await expect(page.locator('.ts-pagination .ts-pagination__pager .ts-pagination__page.is-active, .ts-pagination .ts-pagination__pager li.is-active, .ts-pagination .ts-pagination__pager li.active').first()).toContainText('2')
})

test('Tabs switch', async ({ page }) => {
  await page.goto('/')
  const tab2 = page.locator('.ts-tabs__item').filter({ hasText: 'Tab 2' }).first()
  await expect(tab2).toBeVisible()
  await tab2.click()
  await expect(tab2).toHaveClass(/ts-tabs__item--active/)
})

test('Tag render', async ({ page }) => {
  await page.goto('/')
  const tag = page.locator('.ts-tag').first()
  await expect(tag).toBeVisible()
  await expect(tag).toHaveClass(/ts-tag--primary|ts-tag--success|ts-tag--warning|ts-tag--danger|ts-tag--info/)
})

test('Divider render', async ({ page }) => {
  await page.goto('/')
  const divider = page.locator('.ts-divider').first()
  await divider.scrollIntoViewIfNeeded()
  await expect(divider).toBeVisible()
})

test('Avatar render', async ({ page }) => {
  await page.goto('/')
  const avatar = page.locator('.ts-avatar').first()
  await expect(avatar).toBeVisible()
})

test('Tooltip hover', async ({ page }) => {
  await page.goto('/')
  const trigger = page.locator('.ts-tooltip-trigger').first()
  await trigger.hover()
  await expect(page.locator('.ts-tooltip__content').first()).toBeVisible()
})

test('Alert render', async ({ page }) => {
  await page.goto('/')
  const alert = page.locator('.ts-alert').first()
  await expect(alert).toBeVisible()
  await expect(alert.locator('.ts-alert__title')).toBeVisible()
})

test('Switch toggle', async ({ page }) => {
  await page.goto('/')
  const switchEl = page.locator('.ts-switch').first()
  await switchEl.scrollIntoViewIfNeeded()
  await expect(switchEl).toBeVisible()
  await switchEl.click()
  await expect(switchEl).toHaveClass(/ts-switch--checked/)
})

test('Checkbox click', async ({ page }) => {
  await page.goto('/')
  const checkbox = page.locator('.ts-checkbox').nth(1)
  await checkbox.scrollIntoViewIfNeeded()
  await expect(checkbox).toBeVisible()
  await checkbox.click()
  await expect(checkbox).toHaveClass(/ts-checkbox--checked/)
})

test('Progress visible', async ({ page }) => {
  await page.goto('/')
  const progress = page.locator('.ts-progress').first()
  await progress.scrollIntoViewIfNeeded()
  await expect(progress).toBeVisible()
  await expect(progress.locator('.ts-progress-bar')).toBeVisible()
  await expect(progress.locator('.ts-progress-bar__inner')).toBeVisible()
})

test('Card render', async ({ page }) => {
  await page.goto('/')
  const card = page.locator('.ts-card').first()
  await card.scrollIntoViewIfNeeded()
  await expect(card).toBeVisible()
  await expect(card.locator('.ts-card__body')).toContainText('Card body content')
})

test('InputNumber increase', async ({ page }) => {
  await page.goto('/')
  const inputNumber = page.locator('.ts-input-number').first()
  await inputNumber.scrollIntoViewIfNeeded()
  await expect(inputNumber).toBeVisible()
  await inputNumber.locator('.ts-input-number__increase').click()
  await expect(inputNumber.locator('.ts-input-number__input')).toHaveValue('2')
})

test('Collapse expand', async ({ page }) => {
  await page.goto('/')
  const item = page.locator('.ts-collapse-item').first()
  await item.scrollIntoViewIfNeeded()
  const header = item.locator('.ts-collapse-item__header')
  await expect(header).toBeVisible()
  await header.click()
  await expect(item).toHaveClass(/ts-collapse-item--active/)
})

test('Breadcrumb renders items and separator', async ({ page }) => {
  await page.goto('/')
  const breadcrumb = page.locator('.ts-breadcrumb').first()
  await breadcrumb.scrollIntoViewIfNeeded()
  await expect(breadcrumb).toBeVisible()
  await expect(breadcrumb.locator('.ts-breadcrumb__item')).toHaveCount(3)
  await expect(breadcrumb.locator('.ts-breadcrumb__separator').first()).toBeVisible()
})

test('Statistic render value', async ({ page }) => {
  await page.goto('/')
  const statistic = page.locator('.ts-statistic').first()
  await statistic.scrollIntoViewIfNeeded()
  await expect(statistic).toBeVisible()
  await expect(statistic.locator('.ts-statistic__content')).toHaveText('1,234')
})

test('Link render', async ({ page }) => {
  await page.goto('/')
  const link = page.locator('.ts-link').first()
  await link.scrollIntoViewIfNeeded()
  await expect(link).toBeVisible()
  await expect(link).toContainText('Link Text')
})

test('Segmented switch selection', async ({ page }) => {
  await page.goto('/')
  const segmented = page.locator('.ts-segmented').first()
  await segmented.scrollIntoViewIfNeeded()
  await expect(segmented).toBeVisible()
  const itemB = segmented.locator('.ts-segmented__item').filter({ hasText: 'B' }).first()
  await itemB.click()
  await expect(itemB).toHaveClass(/ts-segmented__item--active/)
})
