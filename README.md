# Baytul' Ulum AI — بَيْتُ العُلُوم

> **The House of Knowledge** — Your personal Islamic learning companion powered by AI.

Ask about the Qur'an, Hadith, Fiqh, Seerah, Arabic language, and more — grounded in authentic scholarship and responding in fully vocalized Arabic (with tashkeel).

---
vv
## Features

- **Arabic-First AI Responses** — All answers come in Arabic with full diacritics (حركات), scholarly citations, and proper Islamic etiquette.
- **Multi-Language Translation** — Translate any AI response into English, French, Yoruba, Spanish, Chinese, Portuguese, or Japanese with one click.
- **Real-Time Streaming** — Responses stream token-by-token for an instant, chat-like experience.
- **Firebase Persistence** — Chats and messages are saved to Firestore so you never lose a conversation.
- **File Upload** — Attach files via Firebase Storage and let the AI analyze them.
- **Topic Library** — Quick access to Qur'an & Tafsir, Hadith, Fiqh, Islamic History, and Arabic Language.
- **Search** — Search the knowledge base for specific topics, verses, or hadith.
- **Saved Notes** — Bookmark important AI responses and revisit them anytime.
- **Sharing** — Generate shareable links for chats and individual messages.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS v4 |
| State | Zustand (client), TanStack React Query (server/cache) |
| AI | Vercel AI SDK via OpenRouter (Gemini 2.0 Flash) |
| Database | Firebase Firestore |
| Storage | Firebase Storage |
| UI Icons | Lucide React |
| Notifications | Sonner (toast) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- A [Firebase](https://console.firebase.google.com) project
- An [OpenRouter](https://openrouter.ai) API key

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd baytul-ulum-ai

# Install dependencies
npm install
```

### Environment Variables

Copy the example and fill in your keys:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# AI Provider — OpenRouter
AI_PROVIDER=openrouter
OPENROUTER_API_KEY=sk-or-v1-your-key-here

# Firebase (from Firebase Console → Project Settings)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
baytul-ulum-ai/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # AI streaming endpoint
│   │   └── translate/route.ts     # Translation endpoint
│   ├── globals.css                # Global styles (Tailwind v4)
│   ├── layout.tsx                 # Root layout with fonts
│   └── page.tsx                   # Main page (client)
├── components/
│   ├── category-bar.tsx           # Topic category chips
│   ├── chat-view.tsx              # Message list with actions
│   ├── input-area.tsx             # Text input + file attach
│   ├── notes-view.tsx             # Saved notes panel
│   ├── providers.tsx              # React Query + Sonner setup
│   ├── quick-panel.tsx            # Right sidebar (daily verse, prayer times)
│   ├── search-modal.tsx           # Knowledge base search
│   ├── settings-modal.tsx         # Provider/model settings
│   ├── sidebar.tsx                # Left navigation
│   ├── topbar.tsx                 # Top toolbar
│   ├── topic-modal.tsx            # Topic selection modal
│   ├── translation-bar.tsx        # Language translator
│   └── welcome-screen.tsx         # Home/welcome view
├── hooks/
│   ├── use-chat-stream.ts         # SSE streaming hook
│   ├── use-chat.ts                # Zustand chat store
│   ├── use-firestore-query.ts     # TanStack Query + Firestore
│   └── use-translate.ts           # Translation mutation
├── lib/
│   ├── ai.ts                      # OpenRouter AI provider
│   ├── firebase.ts                # Firebase init
│   ├── prompts.ts                 # System prompts & language configs
│   └── utils.ts                   # cn() helper
└── .env.example                   # Environment template
```

---

## How It Works

1. **User sends a message** → saved to Firestore, streamed to OpenRouter AI.
2. **AI responds in Arabic** with full tashkeel, Quranic/hadith citations, and scholarly references.
3. **Translation bar** appears under every AI response — click "Translate" and choose a language.
4. **All chats persist** in Firebase Firestore and load automatically on return.
5. **File uploads** go to Firebase Storage; the AI receives the URL and analyzes the content.

---

## Supported Translation Languages

| Code | Language |
|------|----------|
| `en` | English |
| `fr` | Français |
| `yo` | Yorùbá |
| `es` | Español |
| `zh` | 中文 |
| `pt` | Português |
| `ja` | 日本語 |

---

## License

MIT

---

*Bārak Allāhu fīkum — بَارَكَ اللَّهُ فِيكُمْ*
