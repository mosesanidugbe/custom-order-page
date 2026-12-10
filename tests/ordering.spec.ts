import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { normalizeDemoPhone, todayAtBakery } from '../src/order'

function futureDate(days: number) {
  return todayAtBakery(new Date(Date.now() + days * 86_400_000))
}

async function fillCelebration(page: Page) {
  await page.getByText('Birthday', { exact: true }).click()
  await page.getByLabel('Event date').fill(futureDate(21))
  await page.getByText('Delivery', { exact: true }).click()
  await page.getByLabel('Delivery area').fill('Ibara, Abeokuta')
  await page.getByRole('button', { name: 'Continue to cake details' }).click()
}

async function fillCake(page: Page) {
  await page.getByLabel('Cake size').selectOption('8-inch')
  await page.getByLabel('Flavour').selectOption('red-velvet')
  await page.getByLabel('Frosting or finish').selectOption('buttercream')
  await page.getByLabel('Estimated budget').selectOption('25000-50000')
  await page.getByLabel('Design and colours').fill('Ivory & blush, with gold piping')
  await page.getByLabel('Cake inscription').fill('Happy Birthday, Ádá! 🎂')
  await page.getByLabel('Additional instructions').fill('Please check about nuts.')
  await page.getByRole('button', { name: 'Review your enquiry' }).click()
}

test('empty and past dates are validated, and preferences can be uncertain', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Continue to cake details' }).click()
  await expect(page.getByText('Choose your event date.')).toBeVisible()
  await expect(page.getByText('Choose an occasion, or select Not sure yet.')).toBeVisible()
  await expect(page.getByText('Choose pickup, delivery or Not sure yet.')).toBeVisible()
  await page.getByRole('group', { name: 'What are we celebrating?' }).getByText('Not sure yet', { exact: true }).click()
  await page.getByRole('group', { name: 'Pickup or delivery?' }).getByText('Not sure yet', { exact: true }).click()
  await page.getByLabel('Event date').fill('2000-01-01')
  await page.getByRole('button', { name: 'Continue to cake details' }).click()
  await expect(page.getByText('Choose today or a future date.')).toBeVisible()
  await page.getByLabel('Event date').fill(futureDate(7))
  await page.getByRole('button', { name: 'Continue to cake details' }).click()
  await page.getByRole('button', { name: 'Review your enquiry' }).click()
  await expect(page.getByText('Choose a flavour, or select Not sure yet.')).toBeVisible()
  for (const field of ['Cake size', 'Flavour', 'Frosting or finish', 'Estimated budget']) {
    await page.getByLabel(field).selectOption('unsure')
  }
  await page.getByRole('button', { name: 'Review your enquiry' }).click()
  await expect(page.getByRole('heading', { name: 'Your cake enquiry' })).toBeVisible()
  await expect(page.getByText('Not sure yet — request a quote', { exact: true })).toBeVisible()
})

test('complete flow, edit and WhatsApp handoff without external contact', async ({ page, context }) => {
  await page.goto('/')
  await fillCelebration(page)
  await fillCake(page)
  await expect(page.getByText('Ibara, Abeokuta', { exact: true })).toBeVisible()
  await expect(page.getByText('Happy Birthday, Ádá! 🎂', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Edit the celebration' }).click()
  await page.getByText('Pickup', { exact: true }).click()
  await expect(page.getByLabel('Delivery area')).toHaveCount(0)
  await page.getByRole('button', { name: 'Continue to cake details' }).click()
  await expect(page.getByLabel('Cake size')).toHaveValue('8-inch')
  await page.getByRole('button', { name: 'Review your enquiry' }).click()
  await expect(page.getByText('Ibara, Abeokuta', { exact: true })).toHaveCount(0)
  const draft = page.getByRole('link', { name: /Open WhatsApp draft/ })
  const parsed = new URL((await draft.getAttribute('href')) ?? '')
  expect(parsed.hostname).toBe('wa.me')
  expect(parsed.pathname === '/' + normalizeDemoPhone(process.env.TEST_DEMO_WHATSAPP_NUMBER ?? '08000000000')).toBe(true)
  expect(parsed.searchParams.get('text')).toContain('*DEMO ONLY')
  expect(parsed.searchParams.get('text')).toContain('Ivory & blush, with gold piping')
  expect(parsed.searchParams.get('text')).toContain('Happy Birthday, Ádá! 🎂')
  expect(parsed.searchParams.get('text')).toContain('Pickup or delivery: Pickup')
  expect(parsed.searchParams.get('text')).not.toContain('Delivery area:')
  await page.getByText('Preview the WhatsApp message', { exact: true }).click()
  await expect(page.getByLabel('WhatsApp message draft')).toHaveValue(parsed.searchParams.get('text') ?? '')

  let intercepted = false
  await context.route('https://wa.me/**', async (route) => {
    intercepted = route.request().url() === parsed.href
    await route.fulfill({ contentType: 'text/plain', body: 'WhatsApp handoff intercepted for testing.' })
  })
  const [popup] = await Promise.all([context.waitForEvent('page'), draft.click()])
  await expect(popup.getByText('WhatsApp handoff intercepted for testing.')).toBeVisible()
  expect(intercepted).toBe(true)
})

test('layout stays in the viewport and core screens pass automated accessibility checks', async ({ page }) => {
  await page.goto('/')
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
  expect(await overflow()).toBe(false)
  const scan = async () => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()).violations
  expect(await scan()).toEqual([])
  await fillCelebration(page)
  expect(await overflow()).toBe(false)
  expect(await scan()).toEqual([])
  await fillCake(page)
  expect(await overflow()).toBe(false)
  expect(await scan()).toEqual([])
  if (process.env.CAPTURE_SCREENSHOTS === '1') {
    const mobile = page.viewportSize()!.width < 600
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: mobile ? 'docs/mobile-review.png' : 'docs/desktop-review.png', fullPage: true })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: mobile ? 'docs/mobile.png' : 'docs/desktop.png', fullPage: true })
  }
})
