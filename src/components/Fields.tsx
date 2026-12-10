import { CakeSlice, CalendarDays, ChevronDown, CircleHelp, Gift, GraduationCap, Heart, Package, Sparkles, Truck } from 'lucide-react'
import type { Option } from '../config'
import type { Errors, Field, Order } from '../order'

type FieldProps = {
  value: string
  error?: string
  onChange: (value: string) => void
}
export type OrderFields = {
  order: Order
  errors: Errors
  update: (key: Field, value: string) => void
}

export function bindField({ order, errors, update }: OrderFields, id: Field): FieldProps {
  return { value: order[id], error: errors[id], onChange: (value) => update(id, value) }
}

const iconFor = {
  birthday: CakeSlice, wedding: Heart, anniversary: Gift, graduation: GraduationCap,
  other: Sparkles, unsure: CircleHelp, pickup: Package, delivery: Truck,
}

function ErrorText({ id, error }: { id: string; error?: string }) {
  return error ? <p className="field-error" id={id + '-error'}>{error}</p> : null
}

export function ChoiceGroup({ id, title, options, value, error, onChange, compact = false }: FieldProps & {
  id: string; title: string; options: readonly Option[]; compact?: boolean
}) {
  return (
    <fieldset className="min-w-0" aria-describedby={error ? id + '-error' : undefined}>
      <legend className="field-label">{title}</legend>
      <div className={compact ? 'choice-grid compact' : 'choice-grid'}>
        {options.map((option) => {
          const Icon = iconFor[option.value as keyof typeof iconFor]
          return (
            <label className="choice" key={option.value}>
              <input
                className="sr-only"
                type="radio"
                name={id}
                value={option.value}
                checked={value === option.value}
                required
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? id + '-error' : undefined}
                onChange={() => onChange(option.value)}
              />
              {Icon ? <Icon size={18} aria-hidden="true" /> : null}
              <span>{option.label}</span>
              <span className="radio-dot" aria-hidden="true" />
            </label>
          )
        })}
      </div>
      <ErrorText id={id} error={error} />
    </fieldset>
  )
}

export function SelectField({ id, label, placeholder, options, value, error, onChange }: FieldProps & {
  id: string; label: string; placeholder: string; options: readonly Option[]
}) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <select
          className="input select-input"
          id={id}
          name={id}
          value={value}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id + '-error' : undefined}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <ChevronDown className="input-icon" size={17} aria-hidden="true" />
      </div>
      <ErrorText id={id} error={error} />
    </div>
  )
}

export function DateField({ value, error, onChange, min }: FieldProps & { min: string }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor="date">Event date</label>
      <div className="input-wrap date-wrap">
        <CalendarDays size={18} aria-hidden="true" />
        <input
          className="input date-input"
          id="date"
          name="date"
          type="date"
          required
          min={min}
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'date-error' : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <ErrorText id="date" error={error} />
    </div>
  )
}

export function TextField({ id, label, placeholder, value, error, onChange, max, multiline = false, hint }: FieldProps & {
  id: string; label: string; placeholder: string; max: number; multiline?: boolean; hint?: string
}) {
  const control = {
    className: multiline ? 'input text-area' : 'input',
    id, name: id, value, placeholder, maxLength: max,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ') || undefined,
  }
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label} <span className="optional">Optional</span></label>
      {multiline
        ? <textarea {...control} rows={3} onChange={(event) => onChange(event.target.value)} />
        : <input {...control} type="text" onChange={(event) => onChange(event.target.value)} />}
      {hint ? <p className="field-hint" id={id + '-hint'}>{hint}</p> : null}
      <ErrorText id={id} error={error} />
    </div>
  )
}
