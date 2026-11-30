# TaxMuncher

TaxMuncher tracks sales tax by year and category from receipts you enter by hand or scan with AI.

## The Problem

A card statement shows what you spent at a store, but it rarely shows how much of that charge was sales tax. By the time you want the breakdown, the paper receipt may be gone. TaxMuncher captures those amounts while the receipt is still in hand so you can review the year’s records at tax time. Determining which purchases qualify for a deduction is outside the app’s scope.

## How It Works

![TaxMuncher system diagram showing the Expo app saving receipts directly to Supabase and sending optional photo analysis through Express to Gemini](TaxMuncher/docs/architecture.svg)

1. **Capture.** Sign in, then enter the merchant, date, category and amounts. You can attach a receipt photo. With AI configured, Gemini can fill in fields for you to review.
2. **Save.** When you select **Save receipt**, the app writes the row to Supabase under your user ID and uploads an attached image to Storage. Express handles optional photo analysis. It verifies the session with Supabase and sends the image to Gemini.
3. **Review.** Open **Receipts** to find or edit a purchase. **Tax summary** adds sales tax in integer cents for the selected year, groups it by category and can share the rows as CSV on mobile.

## Run it locally

Install Git and **Node.js 24.3 or later in the 24.x series** with its bundled npm. You’ll need a browser and internet access for the first install. The local walkthrough uses Tinbase, a Supabase-compatible development server that runs on your computer. It supports the app’s normal sign-in and receipt workflow with sample data. [Git downloads](https://git-scm.com/downloads) · [Node.js downloads](https://nodejs.org/en/download) · [Tinbase](https://github.com/tinbase/tinbase)

1. In a fresh terminal, clone the repository and install the app dependencies. Run npm commands in the inner `TaxMuncher` directory, where `package-lock.json` lives.

   ```sh
   git clone https://github.com/V1SHNUV1P3R/TaxMuncherApp.git
   cd TaxMuncherApp/TaxMuncher
   npm ci --no-audit --no-fund
   ```

   If Windows PowerShell blocks npm scripts, use `npm.cmd` and `npx.cmd` for the commands in this guide.

2. In that terminal, start the local database and authentication service. Wait for **tinbase running** and leave it open. It applies the included receipt schema on startup.

   ```sh
   npx --yes tinbase@0.25.0 start --engine wasm --memory
   ```

3. Open a second terminal **in the same app directory** and start Expo. The launcher creates a local demo account and points the app at the server in step 2.

   ```sh
   node docs/start-local-demo.mjs
   ```

4. Open the localhost address printed by Expo (usually `http://localhost:8081`). Choose **Already have an account? Sign in**. Enter **`demo@example.test`** and password **`Sample-demo-pass1`**. A successful sign-in opens **Overview**.

### Try one receipt

On **Overview**, choose **Add a receipt** and enter this purchase. A photo is optional.

| Merchant | Purchase date | Subtotal | Sales tax | Total paid | Payment method | Category |
| --- | --- | ---: | ---: | ---: | --- | --- |
| Blue Bottle Coffee | 2026-10-30 | 14.50 | 1.16 | 15.66 | Visa | Food |

Choose **Save receipt**. **Receipts** now lists **Blue Bottle Coffee**. Open **Tax summary** and select **2026**. With just this receipt, the screen shows **$1.16** in tracked sales tax, **1** receipt, **$15.66** in total purchases and **$1.16** under **Food**. Reload the page to see the saved row again.

Stop both terminals with **Ctrl+C** when finished. The demo keeps accounts and receipt rows in memory until Tinbase stops. Use sample images if you attach photos. The app stores attachments using public URLs, and the local server writes uploaded files to disk.

## Demo

The walkthrough follows the example above from sign-in through saving the receipt to checking the year’s totals. [Watch the 27-second walkthrough (WebM)](TaxMuncher/docs/walkthrough.webm)

## Tech stack

| Layer | Implementation |
| --- | --- |
| Language and runtime | TypeScript, Node.js and npm |
| Web and mobile app | Expo SDK 58, React 19, React Native 0.88, React Native Web and Expo Router |
| Capture and storage | Expo ImagePicker for camera/gallery input, Supabase Auth, PostgreSQL for receipts and profiles, Supabase Storage for images, AsyncStorage for client session persistence |
| Optional photo analysis | Express 5, Multer, express-rate-limit and the Google Gen AI SDK for Gemini |
| Development and testing | Expo CLI and Metro, Tinbase with embedded PostgreSQL for the local demo, Node’s test runner, TypeScript and ESLint |

## Use a hosted account or enable AI

The local example above is ready for manual receipt entry. To use your own Supabase project and optionally scan photos with Gemini, follow these steps.

1. In a **new Supabase project**, enable email/password sign-in and the Data API for the `public` schema. In SQL Editor, run the included SQL once to create `Profiles`, `receipts`, per-user row policies and the `receipt-images` bucket. In the Auth settings, enable new user signups and turn off **Confirm email** so new users can sign in immediately. [Database setup SQL](TaxMuncher/supabase/migrations/20261128000000_receipts.sql) · [Supabase Data API](https://supabase.com/docs/guides/api/creating-routes)
2. Create `TaxMuncher/.env.local` with the project URL and **publishable** (or legacy `anon`) key from the project’s Connect dialog. Keep privileged keys out of `EXPO_PUBLIC_*` values. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=YOUR_PUBLISHABLE_KEY
   ```

3. From the app directory, run `npm run web` and select **Sign up** with an email and a password of at least eight characters. A successful signup signs you in and opens **Overview**. For manual entry, this completes the hosted setup.
4. For **photo auto-fill**, create `TaxMuncher/backend/.env` with the following values. Use a Gemini model available to your account that accepts images and returns structured JSON. [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output)

   ```dotenv
   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   SUPABASE_KEY=YOUR_PUBLISHABLE_KEY
   GEMINI_API_KEY=YOUR_GOOGLE_API_KEY
   GEMINI_MODEL=YOUR_MODEL_ID
   ```

5. Add `EXPO_PUBLIC_RECEIPT_AI_URL=http://localhost:3000/api/receipts/analyze` to the app’s `.env.local`. In a second terminal in the app directory, run `npm run backend`, then restart `npm run web` in the first. Choose a sample receipt photo under 8 MB, run photo analysis and review the returned fields before saving. For a physical phone, use the backend computer’s reachable LAN address in place of `localhost`.

### Run on a phone

After configuring the hosted account, install an Expo Go build compatible with SDK 58 on your phone. Connect the phone and computer to the same Wi-Fi, run `npx expo start --go` in the app directory and scan the terminal’s QR code. For a native development build, use `npm run android` with the Android SDK or `npm run ios` on a Mac with Xcode. The recorded walkthrough uses the browser build. [Expo CLI launch targets](https://docs.expo.dev/more/expo-cli/#launch-target)

## Checks

Run these commands from `TaxMuncherApp/TaxMuncher`.

```sh
npm test
npm --prefix backend test
npm run typecheck
```

In a fresh Windows clone with the pending changes applied, Node 24.16 and a warm npm cache, the browser served the app at **1 minute 13 seconds**. By **1 minute 41 seconds**, the demo account had signed in, saved the example and reloaded its tax summary. All six automated tests and the TypeScript check passed. This run exercised the local database and browser UI. Hosted services, live Gemini responses and physical devices were outside the timed run.

The receipt suite checks cent-based totals, year and category grouping, edits, deletion, date and amount validation, and malformed AI results. The backend test checks how the health endpoint handles a reachable service, rejected credentials and missing configuration using a local test server.

## Roadmap

- [x] Build the Overview, Receipts and Tax summary screens and navigation.
- [x] Implement account sign-in, receipt creation, editing, deletion and photo attachments.
- [x] Add search, filtering, yearly totals, category breakdowns and CSV sharing.
- [x] Connect receipt photos to Gemini through an authenticated Express endpoint and let users review the extracted fields.
- [x] Add automated checks for receipt calculations, validation and backend health.
- [x] Let new users choose an email and password together on the welcome screen.
- [ ] Test camera capture and photo analysis end to end on physical Android and iOS devices.
- [ ] Measure extraction accuracy across different receipt layouts and image conditions.
- [ ] Move receipt photos to private storage with expiring links.

