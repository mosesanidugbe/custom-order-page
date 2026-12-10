export const brand = {
  name: 'Hushies Treats',
  wordmark: ['Hushies', 'Treats'],
  location: 'Abeokuta, Ogun State',
  locale: 'en-NG',
  timeZone: 'Africa/Lagos',
  currency: 'NGN',
  title: ['A cake for', 'your moment.'],
  intro: 'From a birthday surprise to the big day, tell us what you’re imagining. We’ll turn the details into one neat WhatsApp enquiry.',
  artwork: '/cake-illustration.svg',
  colors: {
    cocoa: '#1A110C',
    cocoaLight: '#2C1D14',
    gold: '#C8993F',
    goldLight: '#E8CFA0',
    cream: '#FFF9F0',
    ink: '#2C1D14',
    muted: '#6E5849',
  },
} as const

export const unsure = { value: 'unsure', label: 'Not sure yet' } as const
export type Option = { value: string; label: string }

export const cakeOptions = {
  occasion: [
    { value: 'birthday', label: 'Birthday' },
    { value: 'wedding', label: 'Wedding' },
    { value: 'anniversary', label: 'Anniversary' },
    { value: 'graduation', label: 'Graduation' },
    { value: 'other', label: 'Other celebration' },
    unsure,
  ],
  size: [
    { value: '6-inch', label: '6-inch round' },
    { value: '8-inch', label: '8-inch round' },
    { value: '10-inch', label: '10-inch round' },
    { value: 'tiered', label: 'Tiered cake' },
    { ...unsure, label: 'Not sure yet — please advise' },
  ],
  flavour: [
    { value: 'vanilla', label: 'Vanilla' },
    { value: 'chocolate', label: 'Chocolate' },
    { value: 'red-velvet', label: 'Red velvet' },
    { value: 'marble', label: 'Marble' },
    { ...unsure, label: 'Not sure yet — please advise' },
  ],
  finish: [
    { value: 'buttercream', label: 'Buttercream' },
    { value: 'fondant', label: 'Fondant' },
    { value: 'whipped-cream', label: 'Whipped cream' },
    { ...unsure, label: 'Not sure yet — please advise' },
  ],
  fulfilment: [
    { value: 'pickup', label: 'Pickup' },
    { value: 'delivery', label: 'Delivery' },
    unsure,
  ],
} as const satisfies Record<string, readonly Option[]>

export const budgetRanges = [
  { value: 'under-25000', max: 25_000 },
  { value: '25000-50000', min: 25_000, max: 50_000 },
  { value: '50000-100000', min: 50_000, max: 100_000 },
  { value: '100000-plus', min: 100_000 },
] as const satisfies readonly { value: string; min?: number; max?: number }[]
