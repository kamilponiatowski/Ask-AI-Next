# Ask AI

Ask AI is a portfolio-ready Next.js application for asking AI questions about three kinds of source material:

- written text
- English speech transcripts
- images from a URL or local upload

The original Vue/Vite app has been migrated into a production-oriented React and Next.js repository with typed contracts, server-only AI providers, strict TypeScript, validation, and a focused UI.

## Stack

- Next.js App Router
- React 19
- TypeScript strict mode
- TanStack Query for client mutations
- Zod for request validation
- OpenAI Responses API for text and vision fallback
- LangChain + OpenAI for transcript question sessions
- Deepgram for English speech-to-text
- Replicate MiniGPT for image questions when `REPLICATE_API_TOKEN` is configured
- Vitest and Testing Library for test coverage
- ESLint flat config and Prettier

## Features

- Text workspace
  - paste source text
  - load a demo culture quote
  - ask questions through a server-side OpenAI route
  - display returned token usage when available

- Audio workspace
  - record microphone audio in the browser
  - upload audio from disk
  - transcribe with Deepgram using `language: "en"` only
  - ask follow-up questions about the transcript through LangChain
  - copy and manually edit the transcript

- Image workspace
  - inspect an image URL
  - upload a local image file
  - ask follow-up questions about the image
  - use Replicate MiniGPT when configured, otherwise fall back to OpenAI vision

## Architecture

```txt
src/
  app/
    api/                    Next route handlers
    audio/ image/ text/      App Router pages
    layout.tsx              Shell, metadata, navigation
  components/
    providers/              React Query provider
    ui/                     Small shared UI controls
  features/
    audio/ image/ text/      Client workspaces and local UI state
  lib/
    api-client.ts           Typed browser fetch helper
    contracts.ts            Shared request/response types
  server/
    *-service.ts            Server-only AI integrations
    schemas.ts              Zod contracts
    env.ts                  Safe env access
```

The browser never imports OpenAI, Deepgram, Replicate, or LangChain SDKs. It only calls typed `/api/*` routes.

## API Routes

```txt
POST /api/text/questions
POST /api/audio/transcriptions
POST /api/audio/questions
POST /api/images/questions
GET  /api/health
```

All failures use the same response shape:

```ts
{
  error: {
    code: string;
    message: string;
    details?: unknown;
  }
}
```

## Environment

Create `.env.local` or use the existing ignored `.env` file.

```txt
OPENAI_API_KEY=sk-proj-your-key
OPENAI_TEXT_MODEL=gpt-5.4-mini
OPENAI_CHAT_MODEL=gpt-5.4-mini
OPENAI_VISION_MODEL=gpt-5.4-mini

DEEPGRAM_API_KEY=your-deepgram-key

# Optional. If omitted, image questions fall back to OpenAI vision.
REPLICATE_API_TOKEN=your-replicate-token
```

Legacy env names still work:

- `DG_API` for Deepgram
- `REPLICATE` for Replicate

## Local Development

```bash
npm install
npm run dev
```

Then open:

```txt
http://localhost:3000
```

## Quality Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Migration Notes

- Vue, Pinia, Vue Router, Vite runtime, Express, `gpt-3-encoder`, and language selection for speech-to-text were removed from the new runtime path.
- The `Ask-AI-09-end` folder remains as a reference snapshot.
- LangChain behavior from the legacy app is preserved for transcript Q&A, with session history handled by the client and a small server-side cache.
- Speech transcription intentionally supports English only, per the current product scope.
