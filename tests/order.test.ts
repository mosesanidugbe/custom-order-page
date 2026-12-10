import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { formatOrderMessage, getWhatsAppHref, initialOrder, normalizeDemoPhone, stepDetails, todayAtBakery, validateStep } from '../src/order'

const complete = {
  ...initialOrder,
  occasion: 'birthday', date: '2099-06-08', fulfilment: 'delivery', area: 'Ibara, Abeokuta',
  size: '8-inch', flavour: 'red-velvet', finish: 'buttercream', budget: '25000-50000',
  design: 'Ivory & gold', inscription: 'Ádá + friends 🎂', instructions: 'Please call\nbefore arriving.',
}

describe('order logic', () => {
  it('checks fields on their own step', () => {
    assert.deepEqual(Object.keys(validateStep(initialOrder, 0)), ['occasion', 'date', 'fulfilment'])
    assert.deepEqual(Object.keys(validateStep(initialOrder, 1)), ['size', 'flavour', 'finish', 'budget'])
  })

  it('rejects past dates, impossible dates, unknown choices and too-long notes', () => {
    const errors = validateStep({ ...complete, date: '2025-12-31', flavour: 'unknown', instructions: 'a'.repeat(401) }, 2, '2026-01-01')
    assert.match(errors.date ?? '', /future/)
    assert.match(errors.flavour ?? '', /Choose/)
    assert.match(errors.instructions ?? '', /400/)
    assert.match(validateStep({ ...complete, date: '2026-02-30' }, 0, '2026-01-01').date ?? '', /valid/)
  })

  it('uses the Lagos calendar day and allows today', () => {
    assert.equal(todayAtBakery(new Date('2026-12-10T23:30:00Z')), '2026-12-11')
    assert.deepEqual(validateStep({ ...complete, date: '2026-12-11' }, 2, '2026-12-11'), {})
  })

  it('preserves unsure options and never includes a stale delivery area after switching to pickup', () => {
    const draft = { ...complete, fulfilment: 'pickup', size: 'unsure', budget: 'unsure' }
    assert.deepEqual(validateStep(draft, 2), {})
    const [celebration, cake] = stepDetails(draft)
    assert.equal(celebration.some((x) => x.label === 'Delivery area'), false)
    assert.match(cake.find((x) => x.label === 'Cake size')?.value ?? '', /Not sure yet/)
  })

  it('normalises Nigerian mobile numbers and rejects arbitrary links and invalid formats', () => {
    assert.equal(normalizeDemoPhone('0800 000 0000'), '2348000000000')
    assert.equal(normalizeDemoPhone('+234 800-000-0000'), '2348000000000')
    for (const invalid of ['', '123', 'https://wa.me/2348000000000', '+1 555 0100']) {
      assert.equal(normalizeDemoPhone(invalid), null)
    }
  })

  it('generates a complete and encoded draft, with no default or incomplete route', () => {
    assert.equal(getWhatsAppHref(complete, undefined), null)
    assert.equal(getWhatsAppHref(initialOrder, '08000000000'), null)
    const href = getWhatsAppHref(complete, '08000000000')
    assert.ok(href)
    const url = new URL(href)
    assert.equal(url.origin, 'https://wa.me')
    assert.equal(url.pathname, '/2348000000000')
    assert.equal(url.searchParams.get('text'), formatOrderMessage(complete))
    assert.match(url.searchParams.get('text') ?? '', /^\*DEMO ONLY/)
    assert.match(url.searchParams.get('text') ?? '', /Ádá \+ friends 🎂/)
    assert.match(url.searchParams.get('text') ?? '', /Please call before arriving/)
  })
})
