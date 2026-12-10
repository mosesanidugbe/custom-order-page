import { CircleCheck, Clipboard, MessageCircle, ShieldCheck } from 'lucide-react'
import { useRef, useState } from 'react'
import { cakeOptions } from '../config'
import { budgets, formatOrderMessage, getWhatsAppHref, limits, stepDetails, todayAtBakery } from '../order'
import type { Order } from '../order'
import { bindField, ChoiceGroup, DateField, SelectField, TextField } from './Fields'
import type { OrderFields } from './Fields'

export function CelebrationStep(props: OrderFields) {
  return (
    <div className="fields-stack">
      <ChoiceGroup id="occasion" title="What are we celebrating?" options={cakeOptions.occasion} {...bindField(props, 'occasion')} />
      <DateField min={todayAtBakery()} {...bindField(props, 'date')} />
      <ChoiceGroup id="fulfilment" title="Pickup or delivery?" options={cakeOptions.fulfilment} compact {...bindField(props, 'fulfilment')} />
      {props.order.fulfilment === 'delivery' ? (
        <TextField id="area" label="Delivery area" placeholder="e.g. Ibara, Abeokuta" max={limits.area} hint="A neighbourhood is enough; no street address needed in this demo." {...bindField(props, 'area')} />
      ) : null}
    </div>
  )
}

export function CakeStep(props: OrderFields) {
  return (
    <div className="fields-stack">
      <div className="field-pairs">
        <SelectField id="size" label="Cake size" placeholder="Choose a size" options={cakeOptions.size} {...bindField(props, 'size')} />
        <SelectField id="flavour" label="Flavour" placeholder="Choose a flavour" options={cakeOptions.flavour} {...bindField(props, 'flavour')} />
        <SelectField id="finish" label="Frosting or finish" placeholder="Choose a finish" options={cakeOptions.finish} {...bindField(props, 'finish')} />
        <SelectField id="budget" label="Estimated budget" placeholder="Choose a budget range" options={budgets} {...bindField(props, 'budget')} />
      </div>
      <TextField id="design" label="Design and colours" placeholder="e.g. Ivory buttercream with burgundy flowers and a gold trim" max={limits.design} multiline {...bindField(props, 'design')} />
      <TextField id="inscription" label="Cake inscription" placeholder="e.g. Happy Birthday, Ada!" max={limits.inscription} {...bindField(props, 'inscription')} />
      <TextField id="instructions" label="Additional instructions" placeholder="e.g. A nut-free cake, if possible" max={limits.instructions} multiline {...bindField(props, 'instructions')} />
      <p className="field-hint">Sizes, flavours and budget ranges are illustrative. A baker would confirm availability, price and dietary requirements.</p>
    </div>
  )
}

export function ReviewStep({ order, onEdit }: { order: Order; onEdit: (step: 0 | 1) => void }) {
  const sections = stepDetails(order)
  const previewRef = useRef<HTMLTextAreaElement>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const [copyStatus, setCopyStatus] = useState('')
  const text = formatOrderMessage(order)
  const href = getWhatsAppHref(order, import.meta.env.VITE_DEMO_WHATSAPP_NUMBER)

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(text)
      setCopyStatus('Draft copied.')
    } catch {
      if (detailsRef.current) detailsRef.current.open = true
      previewRef.current?.focus()
      previewRef.current?.select()
      setCopyStatus('Select and copy the draft text manually.')
    }
  }

  return (
    <div className="review">
      {sections.map((items, index) => {
        const title = index === 0 ? 'The celebration' : 'The cake'
        return (
          <section className="review-card" key={title} aria-label={title}>
            <div className="review-heading">
              <h3>{title}</h3>
              <button type="button" className="text-button" onClick={() => onEdit(index === 0 ? 0 : 1)} aria-label={'Edit ' + title.toLowerCase()}>Edit</button>
            </div>
            <dl>{items.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </section>
        )
      })}
      <details className="message-preview" ref={detailsRef}>
        <summary>Preview the WhatsApp message</summary>
        <textarea ref={previewRef} value={text} readOnly rows={10} aria-label="WhatsApp message draft" />
      </details>
      <p className="review-note"><ShieldCheck size={19} aria-hidden="true" /> This is a demo, not a real order. Nothing is sent until you choose to send the draft in WhatsApp.</p>
      <div className="review-actions">
        {href ? (
          <a className="primary-button" href={href} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={19} aria-hidden="true" /> Open WhatsApp draft <span className="sr-only">(opens in a new tab)</span>
          </a>
        ) : <p className="no-recipient">WhatsApp is disabled until a valid demo number is configured. You can still copy the draft.</p>}
        <button type="button" className="secondary-button" onClick={copyDraft}>
          {copyStatus === 'Draft copied.' ? <CircleCheck size={17} aria-hidden="true" /> : <Clipboard size={17} aria-hidden="true" />}
          Copy draft
        </button>
      </div>
      <p className="copy-status" role="status">{copyStatus}</p>
    </div>
  )
}
