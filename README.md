# Email-market
# AI Email Outreach Console

A personalized mass email sending, rate-throttling, and AI reply classification dashboard built to streamline cold outreach campaigns via Gmail.

## Overview

The **AI Email Outreach Console** allows users to import lead lists, dynamically personalize email copy using custom variables, preview messages in real time, send emails safely within Gmail's daily limits, and automatically categorize incoming replies using AI.

## Key Features

* **Campaign Analytics Dashboard**: Real-time tracking of total contacts, sent emails, failed/bounced deliveries, total replies, and high-intent interested conversions (with conversion rate calculation).
* **Gmail Integration & Rate Throttling**: Connects directly to a Gmail sender account with built-in daily sending limit tracking (e.g., `500 emails/day`) and a Preview/Test Mode.
* **Smart Lead Importer (Excel / CSV)**:
  * Automatically detects columns such as `Email`, `Contact Name`, `Business Name`, `Industry`, and `Role`.
  * Cleans lists by removing duplicate entries and skipping invalid email addresses.
  * Includes an interactive data table with search filtering and individual lead status indicators (`IDLE`, `SENT`, etc.).
* **Dynamic Message Composer & AI Polish**:
  * Supports variable placeholders (`{{Business Name}}`, `{{Contact Name}}`, `{{Industry}}`, `{{Role}}`).
  * Includes tone selection (e.g., *Friendly & Warm*) and an **AI Polish Draft** tool to refine outreach copy.
* **Live Personalization Preview**: Cycles through imported leads to render exact subject lines, recipient details, and substituted body copy before sending, plus a **Send Test to My Email** option.
* **AI Reply Monitoring & Classification**:
  * Syncs incoming email threads from Gmail.
  * Automatically analyzes response text and classifies replies into actionable buckets: **Interested**, **Not Interested**, and **Needs Review** (e.g., detecting out-of-office auto-responders).

## Workflow

1. **Connect Gmail**: Link your sender email address and review daily sending quotas.
2. **Upload Leads**: Import a `.csv` or `.xlsx` file; verify auto-detected columns and valid lead counts.
3. **Draft & Personalize**: Write your email subject and body using dynamic `{{Placeholders}}` and optionally refine with AI.
4. **Preview & Send**: Inspect rendered emails per lead, send a test email, and dispatch the campaign.
5. **Monitor Replies**: Sync inbox responses to view AI-sorted leads and follow up with interested prospects.

## Tech Stack *(Update to match your repository)*

* **Frontend**: React / Next.js / Tailwind CSS
* **Backend & APIs**: Node.js / Python, Gmail API, OpenAI / Gemini API (for draft polishing & reply intent classification)
* **File Parsing**: SheetJS (`xlsx`) / PapaParse

## Getting Started

### Prerequisites

* Node.js (v18+ recommended)
* A Google Cloud Project with the **Gmail API** enabled (OAuth 2.0 credentials)
* An LLM API Key (for AI draft polishing and reply classification)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com
   cd ai-email-outreach-console
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Create a `.env` file in the root directory and add your credentials:
   ```env
   GMAIL_CLIENT_ID=your_google_client_id
   GMAIL_CLIENT_SECRET=your_google_client_secret
   GMAIL_REDIRECT_URI=http://localhost:3000/api/auth/callback
   AI_API_KEY=your_llm_api_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000` in your browser to access the console.

