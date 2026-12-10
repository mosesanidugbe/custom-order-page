# Custom Cake Enquiry · Hushies Treats demo

An **unofficial demonstration**, inspired by the cocoa-and-gold palette and typography of the [existing Hushies Treats website](https://hushiestreat.com/). It shows how an occasion, cake choices and logistics can become one structured WhatsApp draft. It is not affiliated with Hushies Treats and cannot take bookings or payments. All cake choices and budget bands are illustrative, not a menu or price list. The cake artwork is an original vector illustration, not a photo of the bakery's work.

Built with React, TypeScript, Tailwind CSS and Vite. No backend, database, sign-in, payment, analytics, or external font requests. Form data stays in browser memory until the visitor opens WhatsApp; refreshing clears it.

## Run locally

Requires Node.js 22.12+ (Node 22 LTS recommended).

1. Run:
   ~~~sh
   npm ci
   ~~~
2. Copy .env.example to .env.local and set VITE_DEMO_WHATSAPP_NUMBER to the authorized test recipient's Nigerian mobile number. Either local or +234 format works. Restart Vite after changing it.
3. Run:
   ~~~sh
   npm run dev
   ~~~
4. Follow the local URL printed by Vite. Fill in the three steps, review the draft, and open WhatsApp. **The browser does not send a WhatsApp message.** The demo recipient is never loaded from the bakery site or from a query parameter. Blank or malformed configuration disables the WhatsApp link while leaving preview and copy available.

The recipient is deliberately not checked into source. Vite exposes variables prefixed with VITE_ in the browser bundle, and WhatsApp links expose their target number. **Use a test number you have permission to expose to all viewers of that build.** Only set it on the deployment you intend to share; use Vercel Deployment Protection if you want to limit access. Noindex is not access control.

## Deploy on Vercel

Import this GitHub repository as a **Vite** project. The checked-in vercel.json sets the build command to npm run build and output directory to dist. Select a supported Node version meeting the requirement above. Set VITE_DEMO_WHATSAPP_NUMBER under Project Settings → Environment Variables for the environments that should have a WhatsApp link, and redeploy after changes. Do not put the bakery's number there. No rewrites or serverless functions are required. See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite).

## Reuse this for another bakery

- **src/config.ts:** name, location, language, time zone, currency, palette, intro, illustration, cake choices and budget bands.
- **src/order.ts:** step validation, local-date handling, review rows and draft formatting. The contact normalizer currently accepts Nigerian mobile numbers only.
- **src/components/:** accessible fields, the two data-entry steps, and review. **src/styles.css** handles layout and typography.
- Update index.html and the icons in public/ to match the new brand. Replace the artwork with an asset you have permission to distribute.

## Checks

~~~sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
~~~

The browser suite checks empty and past-date validation, unsure options, edit/back behaviour, the review, an intercepted WhatsApp click, mobile/desktop overflow, and selected automated accessibility rules. The default test uses a synthetic number and intercepts all wa.me navigation it initiates; do not send its drafts. Set TEST_DEMO_WHATSAPP_NUMBER privately to exercise the authorized number instead. For an existing Chromium installation, set PLAYWRIGHT_CHROMIUM_EXECUTABLE to its path. Set CAPTURE_SCREENSHOTS=1 to write desktop, mobile and review captures into docs/.

## Limitations

This demo doesn't check slot availability, estimate a final price, handle uploads, retain forms after a refresh, or send messages. WhatsApp's behavior after the handoff depends on the visitor's device and sign-in. Verify the recipient before making a deployed demo accessible to others.
