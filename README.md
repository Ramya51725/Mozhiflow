# MozhiFlow — Think in Tamil. Speak in English.

A minimal, focused, AI-powered English grammar practice web application for Tamil-speaking learners. Pick **English** or **Tanglish**, select any of the **12 English tenses**, translate everyday sentences into English, and get instant, encouraging grammar feedback from the **Google Gemini API**.

---

## Features (Focused by Design)
- **No Login / No Database / No Clutter** — Open directly and start practicing.
- **English & Tanglish Modes** — Preserved smoothly across all screens; switches both sentence prompts and AI grammar explanations.
- **All 12 English Tenses** — Grouped clearly into **Present**, **Past**, and **Future** (4 cards each).
- **120 Curated Everyday Sentences** — 10 Tamil + Tanglish + English reference sentences per tense, progressing from easy to challenge, randomly picked without immediate repeats.
- **Secure Google Gemini Evaluation** — Uses the official `@google/genai` SDK on an isolated Express backend (`POST /api/evaluate`). Your `GEMINI_API_KEY` stays strictly in `.env` and is never exposed to frontend code.
- **Educational Feedback UI** — Green confirmation for correct answers and warm amber correction cards for mistakes, including mistake type, correct sentence, simple explanation, tense feedback, and encouragement.

---

## Project Structure

```text
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
├── .env.example
├── server/
│   ├── index.js                 # Express server (/api/evaluate, /api/health, static dist/)
│   └── geminiService.js         # Isolated official @google/genai SDK evaluator
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── types/index.ts
    ├── data/
    │   ├── tenses.ts            # 12 English tenses metadata & category definitions
    │   └── sentences.ts         # 120 sentences (10 per tense) + non-repeating selector
    ├── services/
    │   └── evaluationApi.ts     # Calls POST /api/evaluate safely
    ├── components/
    │   ├── MozhiFlowLogo.tsx
    │   ├── LanguageSelector.tsx
    │   ├── TenseCard.tsx
    │   ├── TamilSentenceCard.tsx
    │   ├── AnswerInput.tsx
    │   ├── EvaluationFeedback.tsx
    │   └── ProgressIndicator.tsx
    └── pages/
        ├── HomePage.tsx
        ├── TenseSelectPage.tsx
        └── PracticePage.tsx
```

---

## Setup & Run Instructions

### 1. Install Dependencies
```bash
npm install
```
*(If `npm install` on Windows fails with `ENOENT mkdir node_modules` inside `Documents\`, move this folder outside `Documents\` — e.g. `C:\Projects\mozhiflow` — or allow `node.exe` in Windows Defender Controlled Folder Access.)*

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your real Gemini API key:
```bash
cp .env.example .env
```
*(Windows PowerShell: `Copy-Item .env.example .env`)*

```env
GEMINI_API_KEY=your_real_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
PORT=3001
```

### 3. Run in Development (Frontend + Backend)
```bash
npm run dev
```
- Frontend (Vite): **http://localhost:5173** (proxies `/api` → `http://localhost:3001`)
- Backend (Express): **http://localhost:3001**

### 4. Build & Run in Production
```bash
npm run build
npm start
```
Then open **http://localhost:3001**.

---

## Security Notes
- `GEMINI_API_KEY` is read **only** in `server/geminiService.js` via `process.env.GEMINI_API_KEY`.
- Never commit `.env` or put API keys in `src/` or `index.html`.
- `/api/evaluate` includes input validation, safe JSON parsing, and basic in-memory rate limiting.
