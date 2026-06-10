# HumanizeAI

Transform AI-generated text into natural, human-sounding writing that bypasses detectors like GPTZero and Turnitin. Supports **Turkish** and **English**.

## Features

- Paste AI-generated text and get a humanized version in seconds
- Powered by Claude (`claude-sonnet-4-20250514`)
- Side-by-side before/after comparison view
- One-click copy to clipboard
- Character limit indicator (10,000 chars)
- Dark, minimal UI

## Tech Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [Tailwind CSS](https://tailwindcss.com/)
- [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript)
- TypeScript

---

## Local Development

### 1. Clone the repo

```bash
git clone https://github.com/your-username/humanize-ai.git
cd humanize-ai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Then open `.env.local` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get your key at [console.anthropic.com](https://console.anthropic.com/).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

### Option A — One-click (recommended)

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. In the **Environment Variables** step, add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** your Anthropic API key
4. Click **Deploy**.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel
```

When prompted, add your `ANTHROPIC_API_KEY` in the Vercel dashboard under **Project → Settings → Environment Variables**.

---

## Environment Variables

| Variable           | Description                    | Required |
| ------------------ | ------------------------------ | -------- |
| `ANTHROPIC_API_KEY` | Your Anthropic API key         | ✅ Yes   |

---

## How the Humanizer Works

The API route (`/api/humanize`) sends the text to Claude with a detailed system prompt that instructs it to:

1. **Vary sentence rhythm** — mix short punchy sentences with long complex ones
2. **Add natural imperfections** — contractions, em-dashes, informal transitions
3. **Increase lexical unpredictability** — avoid the most statistically likely word choices
4. **Add subtle personal voice** — hedges, rhetorical questions, direct address
5. **Preserve meaning 100%** — no facts added or removed
