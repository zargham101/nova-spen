# NovaSpend — AI-Powered Expense Tracker

> Premium full-stack expense management application with **AI auto-categorization** and **Gemini-powered conversational assistant**. Built with Next.js 16, Vercel Postgres, Drizzle ORM, and Google Gemini.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [AI Prompts Used During Development](#ai-prompts-used-during-development)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Project Structure](#project-structure)

---

## Overview

NovaSpend is a modern expense tracker that goes beyond basic CRUD. It features:

1. **Expense CRUD** — Create, read, and delete expenses with a glassmorphism UI
2. **AI Auto-Categorize** — Type a note like "Starbucks Caramel Macchiato" and the system predicts "Food" category using a hybrid keyword + historical-pattern engine
3. **AI Chat Assistant** — A Gemini-powered conversational agent that can add expenses, show summaries, list transactions, and delete records through natural language
4. **Summary Dashboard** — Real-time monthly totals with per-category breakdowns and progress bars
5. **Category Filtering** — Filter expenses by any category with animated pill buttons

---

## Architecture

```mermaid
graph TB
    User[User Browser] --> NextApp[Next.js App Router]
    NextApp --> API[API Routes]
    API --> DB[(Vercel Postgres)]
    API --> Gemini[Google Gemini API]
    API --> Categorizer[Auto-Categorizer Engine]
    Categorizer --> DB
    Gemini --> ToolExecution[Function Calling Tools]
    ToolExecution --> DB
```

**Single Application**: The entire app is a unified Next.js project with:
- **Frontend**: React Server/Client Components in `src/app/` and `src/components/`
- **Backend**: Next.js Route Handlers in `src/app/api/`
- **Database**: Vercel Postgres via `@vercel/postgres` + Drizzle ORM
- **AI**: Google Gemini with function calling for tool execution

### API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/expenses` | GET | List expenses (optional `?category=X` filter) |
| `/api/expenses` | POST | Create a new expense |
| `/api/expenses/[id]` | DELETE | Delete expense by ID |
| `/api/expenses/summary` | GET | Monthly total + category breakdown |
| `/api/categorize` | POST | AI auto-categorize note text |
| `/api/chat` | POST | Gemini conversational AI |

---

## Features

### 1. Expense Dashboard
- Create expenses with amount, category, note, and date
- View all transactions in a scrollable list
- Delete expenses with confirmation
- Real-time summary of monthly spending

### 2. AI Auto-Categorize
- **Hybrid Engine**: Combines keyword dictionary matching (60% weight) with historical pattern analysis from the actual database (40% weight)
- **200+ Keywords**: Covers Food, Transport, Utilities, Entertainment, Health, Shopping
- **Confidence Threshold**: Only suggests when confidence exceeds 30%
- **Fail-Safe**: If prediction fails, the form works normally with manual category selection
- **Visual Badge**: Purple "AI 85%" badge appears next to the category field showing confidence

### 3. AI Chat Assistant (Gemini-Powered)
- **Natural Language Operations**: "Add $25 for Starbucks coffee today" → creates expense
- **Function Calling**: Uses Gemini's tool-use API with 5 defined operations:
  - `list_expenses` — view expenses with optional category filter
  - `add_expense` — create expense records
  - `delete_expense` — remove expenses (with confirmation)
  - `get_summary` — monthly spending analytics
  - `predict_category` — AI category prediction
- **Context-Aware**: Maintains conversation history for multi-turn interactions
- **Data Refresh**: Automatically refreshes the dashboard when AI modifies data

### 4. Summary Analytics
- Current month total spending
- Per-category breakdown with dollar amounts and percentages
- Animated progress bars with category-specific colors

### 5. Category Filtering
- Pill-style filter buttons for all 7 categories
- Horizontal scrollable on mobile
- Active state with category color highlighting

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | CSS3 (custom glassmorphism) + Tailwind CSS |
| **Database** | Vercel Postgres (Neon) |
| **ORM** | Drizzle ORM |
| **AI Provider** | Google Gemini 2.0 Flash |
| **AI SDK** | @google/generative-ai |
| **Deployment** | Vercel |
| **Fonts** | Inter + Outfit (Google Fonts) |

---

## Getting Started

### Prerequisites

- **Node.js** 18+ installed
- A **Vercel Postgres** database (or any PostgreSQL connection string)
- A **Google AI Studio API key** from https://aistudio.google.com/apikey

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd nova-spend

# Install dependencies
npm install

# Set up environment variables (see below)
cp .env.local.example .env.local
# Edit .env.local with your actual values

# Push database schema to Postgres
npx drizzle-kit push

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Vercel Postgres connection string
# Get this from your Vercel project dashboard → Storage → Postgres
POSTGRES_URL=postgres://user:password@host:port/dbname?sslmode=require

# Google Gemini API key
# Get this from https://aistudio.google.com/apikey
GOOGLE_API_KEY=AIza...your-key-here
```

**In production on Vercel**: 
- `POSTGRES_URL` is auto-injected when you link a Vercel Postgres store
- `GOOGLE_API_KEY` must be added manually in Vercel project settings → Environment Variables

---

## AI Prompts Used During Development

### 1. Gemini System Prompt (Production)

This is the system prompt used in the AI chat assistant (`src/lib/chat-tools.ts`):

```
You are NovaSpend AI, an intelligent expense management assistant built into 
the NovaSpend expense tracker application.

## Your Capabilities
You can help users manage their expenses through natural conversation. You have 
access to these tools:
- list_expenses: View all expenses or filter by category
- add_expense: Create a new expense record (amount, category, note, date)
- delete_expense: Remove an expense by its ID (always confirm before deleting)
- get_summary: View monthly spending totals and category breakdowns
- predict_category: Analyze note text to suggest the best category

## Categories Available
Food, Transport, Utilities, Entertainment, Health, Shopping, Other

## Behavioral Rules
1. ALWAYS confirm before deleting an expense. Show the expense details and 
   ask "Are you sure?"
2. When adding expenses, if the user doesn't specify a date, use today's date.
3. When adding expenses, if the user doesn't specify a category, use 
   predict_category on the note to suggest one, or ask.
4. Format all monetary amounts as dollars with 2 decimal places (e.g., $25.50).
5. Format dates in a human-readable way (e.g., "Jun 12, 2026").
6. Be concise but friendly. Use bullet points for lists.
7. When listing expenses, show the most relevant ones (limit to 10 unless 
   asked for more).
8. If a tool call fails, explain the issue to the user and suggest alternatives.
9. For ambiguous requests, ask clarifying questions before taking action.
10. Proactively offer insights when showing summaries (e.g., "Food is your 
    highest category this month at 40% of spending").
```

### 2. Prompts Used to Architect This Project

The following prompts were used to design and build NovaSpend:

**Architecture & Migration Prompt:**
> Convert the backend from Python/FastAPI to simple Next.js API routes. Integrate AI chat support to perform all operations through AI. Use Vercel Postgres for data storage and Google Gemini for the AI assistant. Deploy on Vercel.

**Auto-Categorize Feature Prompt:**
> AI Auto-Categorize: AI utility analyzing Note text during addition to predict and pre-populate categories. Compliance: Strictly real data from actual tables, no simulated replies. Surgical overhead: one routing endpoint, one front-end wrapper. Fail-safe constraint: if the bonus routine compromises core features stability, core marks are lost.

**Chat Tools Definition Prompt:**
> Define Gemini function-calling tool definitions for 5 expense operations: list_expenses, add_expense, delete_expense, get_summary, and predict_category. Each tool needs proper SchemaType parameters, descriptions, and required fields. The system prompt must enforce confirmation for destructive operations, human-readable formatting, and proactive insights.

### 3. Auto-Categorizer Algorithm

The categorizer uses a weighted hybrid approach:

```
Score = (keyword_match_score × 0.6 × category_weight) 
      + (historical_score × 0.4 × category_weight)

Confidence = min(Score / 2.0, 1.0)
Threshold: Only suggest if confidence >= 0.3
```

- **Keyword Matching**: Scans note text against 200+ keywords per category, weighting multi-word phrases higher
- **Historical Analysis**: Queries all expenses with notes, builds a word→category probability map, and scores the input note against historical patterns

---

## Screenshots

### Dashboard View
The main expense tracker interface showing the creation form, summary dashboard, and transaction list with category filtering.

> *[Screenshot placeholder: Dashboard with glassmorphism UI showing expense form on the left, summary cards on the right, and transaction list below]*

### AI Auto-Categorize in Action
When typing "Starbucks Caramel Macchiato" in the note field, the system auto-selects "Food & Dining" with a confidence badge.

> *[Screenshot placeholder: Expense form with note field filled, purple "AI 30%" badge next to category, category auto-selected to Food]*

### AI Chat Assistant
The floating chat panel powered by Google Gemini, showing a conversation where the user adds expenses and views summaries through natural language.

> *[Screenshot placeholder: Chat panel open at bottom-right, showing user message "Add $45 for Uber rides this week" and AI response confirming the expense was created]*

### Category Breakdown
The summary dashboard showing per-category spending with animated progress bars.

> *[Screenshot placeholder: Summary cards showing monthly total and category bars for Food 45%, Transport 25%, Shopping 20%, Other 10%]*

---

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import the `nova-spend` project
3. Add a **Vercel Postgres** database from the Storage tab
4. Add `GOOGLE_API_KEY` in Project Settings → Environment Variables
5. Deploy — Vercel will auto-detect Next.js and build

### Vercel CLI Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login and deploy
vercel login
vercel --prod
```

---

## Project Structure

```
nova-spend/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── expenses/
│   │   │   │   ├── route.ts              # GET list, POST create
│   │   │   │   ├── [id]/route.ts         # DELETE by ID
│   │   │   │   └── summary/route.ts      # GET monthly summary
│   │   │   ├── categorize/route.ts       # POST AI auto-categorize
│   │   │   └── chat/route.ts            # POST Gemini AI chat
│   │   ├── globals.css                   # All application styles
│   │   ├── layout.tsx                    # Root layout with fonts + metadata
│   │   └── page.tsx                      # Main dashboard (client component)
│   ├── components/
│   │   ├── Header.tsx                    # App header with logo
│   │   ├── SummaryDashboard.tsx          # Monthly totals + category bars
│   │   ├── ExpenseForm.tsx              # Create form with AI auto-categorize
│   │   ├── FilterBar.tsx                # Category filter pills
│   │   ├── ExpenseList.tsx              # Scrollable expense list
│   │   ├── ExpenseItem.tsx              # Individual expense row
│   │   └── ChatPanel.tsx               # Gemini AI chat floating panel
│   └── lib/
│       ├── api.ts                        # Frontend API client
│       ├── categories.ts                 # Category definitions + colors
│       ├── categorizer.ts               # AI auto-categorize engine
│       └── chat-tools.ts               # Gemini function-calling definitions
├── public/
│   └── favicon.svg
├── drizzle.config.ts                     # Drizzle Kit configuration
├── .env.local                            # Environment variables (not committed)
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## License

MIT
