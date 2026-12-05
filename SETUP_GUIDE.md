# AI Email Outreach Tool — Setup & Configuration Guide

Welcome to the **AI Email Outreach Tool**! This application is built with **Next.js (App Router)**, **Tailwind CSS**, **Node.js**, **PostgreSQL (Prisma ORM)**, **Google OAuth 2.0 / Gmail API**, and **Google Gemini AI**.

---

## ⚡ 1. Instant Quickstart (Test / Preview Mode)

You can launch and test every single feature **immediately** without waiting for Google Cloud or PostgreSQL credentials:

```bash
# 1. Start the development server
npm run dev

# 2. Open in your browser
http://localhost:3000
```

1. Click **"Preview Mode"** in the top **Gmail Integration** card.
2. Click **"Load Sample Leads File"** in the Upload section. Notice how:
   - Duplicate contacts (`sarah.jenkins@apexcloud.io`) are automatically purged.
   - Invalid email addresses are detected and skipped.
   - Dynamic columns (`Industry`, `Role`) are automatically extracted as `{{Industry}}` and `{{Role}}` placeholder variables.
3. Test personalizing the **Message Box** or click **"AI Polish Draft"**.
4. Test **"Send Test to My Email"** to verify formatting.
5. Click **"Review & Send to Recipients"**, adjust the throttling slider (e.g. 3s delay), and click **"Yes, Start Sending"**.
6. Click **"Sync Replies from Gmail"** to simulate incoming prospect replies and hear the **instant positive chord chime** when an "Interested" lead arrives!

---

## 🌐 2. Connecting Personal Gmail (Google Cloud Console)

To send real emails through your personal Gmail address and monitor real incoming replies, follow these steps to generate your Google OAuth 2.0 credentials.

### Step 1: Create a Project & Enable Gmail API
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click **Select a project** > **New Project**, name it `AI Email Outreach`, and click **Create**.
3. In the search bar at the top, search for **"Gmail API"** and click **Enable**.

### Step 2: Configure OAuth Consent Screen
1. In the left navigation menu, go to **APIs & Services** > **OAuth consent screen**.
2. Select **External** and click **Create**.
3. Fill in:
   - **App name**: `AI Email Outreach Tool`
   - **User support email**: Your personal Gmail address
   - **Developer contact information**: Your personal Gmail address
4. Click **Save and Continue**.
5. On the **Scopes** step, click **Add or Remove Scopes** and add:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
6. Click **Save and Continue**.
7. **CRITICAL STEP — Test Users**:
   - Because your app is in "Testing" mode, Google only permits designated test users to authenticate.
   - Click **+ Add Users** and type your personal Gmail address (e.g., `yourname@gmail.com`).
   - Click **Save and Continue**.

### Step 3: Create OAuth 2.0 Client ID Credentials
1. In the left navigation menu, go to **APIs & Services** > **Credentials**.
2. Click **+ Create Credentials** > **OAuth client ID**.
3. **Application type**: Select **Web application**.
4. **Name**: `Email Outreach Web Client`.
5. Under **Authorized redirect URIs**, click **+ Add URI** and enter:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
6. Click **Create**.
7. A dialog will display your **Client ID** and **Client Secret**. Copy them into your `.env` file!

---

## 🐘 3. PostgreSQL Database Configuration

This tool uses **Prisma ORM** with native PostgreSQL support.

### Setting your Database URL
Open your `.env` file and set:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/email_outreach?schema=public"
```

### Initializing Tables
Once your PostgreSQL database service is running, push the Prisma schema:
```bash
npx prisma db push
```

> **Smart Fallback Note:** If PostgreSQL is temporarily not started or credentials haven't been provided yet, the application gracefully switches to a local persistence store (`.data/outreach_store.json`), ensuring the server **never crashes**. As soon as PostgreSQL is accessible, it connects to PostgreSQL.

---

## 🤖 4. Google Gemini AI Setup (Optional)

For AI Cold Email Polishing and Deep Sentiment Classification:
1. Visit [Google AI Studio](https://aistudio.google.com/) to obtain a free Gemini API key.
2. Add it to your `.env` file:
   ```env
   GEMINI_API_KEY="AIzaSy..."
   ```

*If no key is configured, the application automatically uses its high-accuracy heuristic engine to classify replies based on intent patterns.*

---

## 📋 5. Environment Variables Summary (`.env`)

```env
# Application Host
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# PostgreSQL Connection
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/email_outreach?schema=public"

# Google OAuth 2.0 Credentials
GOOGLE_CLIENT_ID="YOUR_CLIENT_ID.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="YOUR_CLIENT_SECRET"
GOOGLE_REDIRECT_URI="http://localhost:3000/api/auth/callback/google"

# Google Gemini API Key
GEMINI_API_KEY=""

# Throttling & Daily Safety Limits
DEFAULT_SEND_DELAY_SECONDS=3
MAX_EMAILS_PER_DAY=500
```

---

## 🚀 6. Core Features Verification

| Feature | Verification Method |
| :--- | :--- |
| **Gmail OAuth 2.0** | Click **Connect Gmail**, complete Google authorization, verify your Gmail address is displayed in green badge with quota meter. |
| **Excel/CSV Upload** | Upload `sample-data/sample_leads.csv` or your own `.xlsx` file. Verify columns are auto-detected and duplicates are removed. |
| **Personalization** | Use `{{Contact Name}}`, `{{Business Name}}`, and custom tags like `{{Industry}}`. Check the **Live Preview** carousel to see each recipient rendered in real-time. |
| **Test Send Mode** | Click **"Send Test to My Email"** to verify rendering in your real inbox before mass sending. |
| **Rate Throttling** | Safety slider enforces 1–10 second delay between sends, preventing Gmail 429 rate limits. |
| **Reply Monitoring** | Click **"Sync Replies from Gmail"** to fetch and categorize replies into *Interested*, *Not Interested*, or *Needs Review*. |
| **Instant Chime Alert** | Browser chimes with a Web Audio API synthesizer whenever an *Interested* lead is detected. |
