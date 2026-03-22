# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Contains a Node.js API server backend and an Expo React Native mobile app ("Gita Sahayak").

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (not yet used in Gita Sahayak)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Mobile**: Expo SDK 54, React Native, Expo Router

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── mobile/             # Gita Sahayak Expo app
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Gita Sahayak App

### Concept
An AI-driven spiritual guide providing solutions based on the Bhagavad Gita. Minimalist, premium Gemini-style chat interface.

### Features
- Chat interface with AI responses powered by Gemini 2.0 Flash
- Structured "Gita Cards" showing: Sanskrit Shloka, Translation, Modern Insight, 3 Karma Steps
- Left sidebar drawer with conversation history grouped by Today/Yesterday/Last 30 Days
- 4 suggestion chips on new chat screen
- Share wisdom to clipboard (WhatsApp-ready)
- AdMob banner ad placeholder (320x50) at bottom
- Interstitial ad trigger every 5 messages or on new chat
- AsyncStorage for local conversation persistence
- Guest mode (no auth required)

### Color Palette
- Background: #FFFDF5 (Cream)
- Accent: #FF9933 (Saffron)
- Text: #2C1810 (Deep Brown)
- Cards: #FFFBF0

### API Endpoint
- `POST /api/ask` — Calls Gemini 2.0 Flash, returns structured JSON with shloka, translation, insight, actions

### Required Secrets
- `GEMINI_API_KEY` — Google Gemini API key (get from https://aistudio.google.com/apikey)

### Note on Free Tier Rate Limits
Gemini free tier has daily quota limits. If you see rate limit errors, wait a few minutes or upgrade to a paid API key.

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes in `src/routes/`:
- `health.ts` — GET /api/healthz
- `ask.ts` — POST /api/ask (Gemini AI endpoint)

### `artifacts/mobile` (`@workspace/mobile`)

Expo React Native app. Key files:
- `app/_layout.tsx` — Root layout with ChatProvider
- `app/index.tsx` — Main chat screen
- `components/GitaCard.tsx` — AI response card component
- `components/MessageBubble.tsx` — Chat message wrapper
- `components/ChatInput.tsx` — Input + suggestion chips
- `components/Sidebar.tsx` — Conversation history drawer
- `components/TypingIndicator.tsx` — Animated loading dots
- `context/ChatContext.tsx` — App-wide state + AsyncStorage
- `constants/colors.ts` — Design system colors

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Not yet used in Gita Sahayak.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI spec. Run codegen: `pnpm --filter @workspace/api-spec run codegen`
