import { ArrowLeft, ArrowUpRight, ArrowRight, Check, MapPin, Sparkles } from 'lucide-react'
import { useRef, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { brand } from './config'
import { initialOrder, validateStep } from './order'
import type { Errors, Field, Step } from './order'
import { CakeStep, CelebrationStep, ReviewStep } from './components/OrderSteps'

const steps = [
  { label: 'Celebration', title: 'Tell us about the occasion', description: 'A few details help the baker understand what you have in mind.' },
  { label: 'Cake details', title: 'Make it yours', description: 'Choose what sounds right, or let the baker advise you.' },
  { label: 'Review', title: 'Your cake enquiry', description: 'One last look before you open your WhatsApp draft.' },
] as const

const theme = {
  '--cocoa': brand.colors.cocoa, '--cocoa-light': brand.colors.cocoaLight,
  '--gold': brand.colors.gold, '--gold-light': brand.colors.goldLight,
  '--cream': brand.colors.cream, '--ink': brand.colors.ink, '--muted': brand.colors.muted,
} as CSSProperties

export function App() {
  const [step, setStep] = useState<Step>(0)
  const [order, setOrder] = useState(initialOrder)
  const [errors, setErrors] = useState<Errors>({})
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useRef<HTMLElement>(null)

  function navigate(next: Step) {
    setErrors({})
    setStep(next)
    requestAnimationFrame(() => {
      panel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
      heading.current?.focus({ preventScroll: true })
    })
  }

  function update(key: Field, value: string) {
    setOrder((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function continueOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateStep(order, step)
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      requestAnimationFrame(() => {
        panel.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
    } else if (step < 2) {
      navigate(step === 0 ? 1 : 2)
    }
  }

  return (
    <div className="site-shell" style={theme}>
      <a href="#order-panel" className="skip-link">Skip to cake enquiry</a>
      <header className="site-header">
        <div className="frame flex items-center justify-between gap-3">
          <div className="brand-mark">
            <img src="/mark.svg" width={44} height={44} alt="" />
            <span>{brand.wordmark[0]} <em>{brand.wordmark[1]}</em></span>
          </div>
          <span className="demo-badge"><span aria-hidden="true" /> Unofficial demo</span>
        </div>
      </header>

      <main className="frame page-grid">
        <section className="intro-panel" aria-labelledby="page-title">
          <span className="kicker"><span className="kicker-line" aria-hidden="true" /> The custom cake studio</span>
          <h1 id="page-title">{brand.title[0]}<br /><em>{brand.title[1]}</em></h1>
          <p className="intro-copy">{brand.intro}</p>
          <div className="cake-art" aria-hidden="true">
            <img src={brand.artwork} width={480} height={348} alt="" />
            <div className="art-caption"><span>Illustrative design</span><span>01 / CONCEPT</span></div>
          </div>
          <div className="intro-location"><MapPin size={16} aria-hidden="true" /> {brand.location}</div>
        </section>

        <section className="order-panel" id="order-panel" tabIndex={-1} aria-labelledby="step-heading" ref={panel}>
          <ol className="stepper" aria-label="Order progress">
            {steps.map(({ label }, index) => (
              <li key={label} aria-current={index === step ? 'step' : undefined} data-state={index < step ? 'done' : index === step ? 'current' : 'next'}>
                {index < step
                  ? <button type="button" onClick={() => navigate(index === 0 ? 0 : 1)} aria-label={'Go back to ' + label}>
                      <span className="step-number"><Check size={15} aria-hidden="true" /></span><span>{label}</span>
                    </button>
                  : <span className="step-label"><span className="step-number" aria-hidden="true">0{index + 1}</span><span>{label}</span></span>}
              </li>
            ))}
          </ol>

          <div className="panel-content">
            <div className="panel-heading">
              <p className="panel-kicker"><Sparkles size={16} aria-hidden="true" /> Step 0{step + 1} of 03</p>
              <h2 id="step-heading" ref={heading} tabIndex={-1}>{steps[step].title}</h2>
              <p>{steps[step].description}</p>
            </div>

            {step === 2 ? (
              <ReviewStep order={order} onEdit={navigate} />
            ) : (
              <form noValidate onSubmit={continueOrder}>
                {step === 0
                  ? <CelebrationStep order={order} errors={errors} update={update} />
                  : <CakeStep order={order} errors={errors} update={update} />}
                <div className="form-actions">
                  {step === 1 ? <button type="button" className="secondary-button" onClick={() => navigate(0)}><ArrowLeft size={17} aria-hidden="true" /> Back</button> : null}
                  <button type="submit" className="primary-button">
                    {step === 0 ? 'Continue to cake details' : 'Review your enquiry'}
                    <ArrowRight size={19} aria-hidden="true" />
                  </button>
                </div>
                <p className="panel-footnote">Illustrative options only. No booking or payment is made here.</p>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="frame site-footer">
        <span>Independent concept. Not affiliated with {brand.name}.</span>
        <a href="#order-panel">Cake enquiry <ArrowUpRight size={14} aria-hidden="true" /></a>
      </footer>
    </div>
  )
}
