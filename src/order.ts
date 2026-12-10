import { brand, budgetRanges, cakeOptions, unsure } from './config'
import type { Option } from './config'

export const limits = { area: 80, design: 400, inscription: 80, instructions: 400 } as const
export const initialOrder = {
  occasion: '', date: '', fulfilment: '', area: '', size: '', flavour: '', finish: '',
  budget: '', design: '', inscription: '', instructions: '',
}
export type Order = typeof initialOrder
export type Field = keyof Order
export type Errors = Partial<Record<Field, string>>
export type Step = 0 | 1 | 2

const currency = new Intl.NumberFormat(brand.locale, {
  style: 'currency', currency: brand.currency, maximumFractionDigits: 0,
})
export const budgets: readonly Option[] = [
  ...budgetRanges.map((r) => ({
    value: r.value,
    label: 'min' in r
      ? ('max' in r ? currency.format(r.min) + '–' + currency.format(r.max) : currency.format(r.min) + '+')
      : 'Under ' + currency.format(r.max),
  })),
  { ...unsure, label: 'Not sure yet — request a quote' },
]
const exists = (list: readonly Option[], value: string) => list.some((item) => item.value === value)
const labelFor = (list: readonly Option[], value: string) => list.find((item) => item.value === value)?.label
const dateFormatter = new Intl.DateTimeFormat(brand.locale, { dateStyle: 'full', timeZone: 'UTC' })
const todayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: brand.timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
})

export function todayAtBakery(now = new Date()) {
  const parts = todayFormatter.formatToParts(now)
  const get = (key: string) => parts.find((part) => part.type === key)?.value ?? ''
  return [get('year'), get('month'), get('day')].join('-')
}

function parseDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const parsed = new Date(date + 'T00:00:00Z')
  return Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date ? null : parsed
}

export function validateStep(order: Order, step: Step, today = todayAtBakery()): Errors {
  const errors: Errors = {}
  if (step === 0 || step === 2) {
    if (!exists(cakeOptions.occasion, order.occasion)) errors.occasion = 'Choose an occasion, or select Not sure yet.'
    if (!order.date) errors.date = 'Choose your event date.'
    else if (!parseDate(order.date)) errors.date = 'Enter a valid event date.'
    else if (order.date < today) errors.date = 'Choose today or a future date.'
    if (!exists(cakeOptions.fulfilment, order.fulfilment)) errors.fulfilment = 'Choose pickup, delivery or Not sure yet.'
    if (order.fulfilment === 'delivery' && order.area.length > limits.area) errors.area = 'Use ' + limits.area + ' characters or fewer.'
  }
  if (step === 1 || step === 2) {
    if (!exists(cakeOptions.size, order.size)) errors.size = 'Choose a size, or select Not sure yet.'
    if (!exists(cakeOptions.flavour, order.flavour)) errors.flavour = 'Choose a flavour, or select Not sure yet.'
    if (!exists(cakeOptions.finish, order.finish)) errors.finish = 'Choose a finish, or select Not sure yet.'
    if (!exists(budgets, order.budget)) errors.budget = 'Choose a budget range, or select Not sure yet.'
    for (const field of ['design', 'inscription', 'instructions'] as const) {
      if (order[field].length > limits[field]) errors[field] = 'Use ' + limits[field] + ' characters or fewer.'
    }
  }
  return errors
}

export type Detail = { label: string; value: string }
export const stepDetails = (order: Order): [Detail[], Detail[]] => {
  const date = parseDate(order.date)
  const choice = (optionList: readonly Option[], value: string) => labelFor(optionList, value) ?? 'Not specified'
  const text = (value: string) => value.trim().replace(/\s+/gu, ' ') || 'Not provided'
  const celebration = [
    { label: 'Occasion', value: choice(cakeOptions.occasion, order.occasion) },
    { label: 'Event date', value: date ? dateFormatter.format(date) : 'Not specified' },
    { label: 'Pickup or delivery', value: choice(cakeOptions.fulfilment, order.fulfilment) },
  ]
  if (order.fulfilment === 'delivery' && order.area.trim()) celebration.push({ label: 'Delivery area', value: text(order.area) })
  return [celebration, [
    { label: 'Cake size', value: choice(cakeOptions.size, order.size) },
    { label: 'Flavour', value: choice(cakeOptions.flavour, order.flavour) },
    { label: 'Frosting or finish', value: choice(cakeOptions.finish, order.finish) },
    { label: 'Estimated budget', value: choice(budgets, order.budget) },
    { label: 'Design and colours', value: text(order.design) },
    { label: 'Cake inscription', value: text(order.inscription) },
    { label: 'Additional instructions', value: text(order.instructions) },
  ]]
}

export function formatOrderMessage(order: Order) {
  const [celebration, cake] = stepDetails(order)
  const lines = (details: Detail[]) => details.map(({ label, value }) => '• ' + label + ': ' + value)
  return [
    '*DEMO ONLY — Custom cake enquiry*',
    'Unofficial concept for ' + brand.name + '. This is a test, not a real order.',
    '', '*The celebration*', ...lines(celebration),
    '', '*The cake*', ...lines(cake),
    '', 'Please confirm what is possible, availability and the final quote. Thank you!',
  ].join('\n')
}

export function normalizeDemoPhone(input: string | undefined) {
  const candidate = input?.trim().replace(/[ ()-]/g, '').replace(/^\+/, '')
  if (!candidate) return null
  const e164 = /^0[789]\d{9}$/.test(candidate) ? '234' + candidate.slice(1) : candidate
  return /^234[789]\d{9}$/.test(e164) ? e164 : null
}

export function getWhatsAppHref(order: Order, recipient: string | undefined) {
  const number = normalizeDemoPhone(recipient)
  if (!number || Object.keys(validateStep(order, 2)).length) return null
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(formatOrderMessage(order))
}
