# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup          # First-time setup: install deps, generate Prisma client, run migrations
npm run dev            # Start dev server (Turbopack + Node.js compat polyfill)
npm run build          # Production build
npm run lint           # ESLint
npm test               # Run all tests (Vitest + jsdom)
npm test -- src/path/to/test.tsx  # Run a single test file
npm run db:reset       # Reset database (destructive)
```

**Environment**: Copy `.env.example` to `.env` and add `ANTHROPIC_API_KEY`. Without it, the app uses a `MockLanguageModel` that returns static components.

## Architecture

UIGen is an AI-powered React component generator. Users describe a component in chat; Claude generates it using tool calls; a live preview renders in-browser without a bundler.

### Request Flow

1. User sends a chat message → `ChatContext` (`src/lib/contexts/chat-context.tsx`) sends messages + the serialized `VirtualFileSystem` to `POST /api/chat`
2. The API route (`src/app/api/chat/route.ts`) reconstructs the VFS, calls the LLM (real or mock) via Vercel AI SDK with two tools: `str_replace_editor` and `file_manager`
3. As the LLM streams tool calls, the client's `onToolCall` callback in `ChatContext` forwards them to `FileSystemContext` (`src/lib/contexts/file-system-context.tsx`), which mutates the in-memory VFS
4. The preview (`src/components/preview/PreviewFrame.tsx`) re-renders on VFS changes by running a client-side Babel transform and generating an iframe with an import map of blob URLs

### Virtual File System

`VirtualFileSystem` (`src/lib/file-system.ts`) is an in-memory file tree (never touches disk). It serializes to/from plain JSON for transport (HTTP body, database storage). The `@/` import alias in generated components maps to the root `/` of the VFS.

Every generated project must have `/App.jsx` as its entry point with a default export.

### AI Tools

Two tools are given to the LLM:
- `str_replace_editor` (`src/lib/tools/str-replace.ts`): `create`, `str_replace`, and `insert` commands for file editing
- `file_manager` (`src/lib/tools/file-manager.ts`): `rename` and `delete` commands

The system prompt (`src/lib/prompts/generation.tsx`) instructs Claude to use Tailwind CSS (not inline styles), always create `/App.jsx` first, and use `@/` for local imports.

### Preview Rendering

`src/lib/transform/jsx-transformer.ts` runs Babel in the browser to transform JSX/TSX → JS, creates blob URLs for each file, and builds an ES module import map. The iframe loads Tailwind from CDN and React from `esm.sh`. Third-party npm packages in `import` statements are automatically routed to `https://esm.sh/<package>`. Missing local imports get placeholder stub modules.

### Auth & Persistence

JWT sessions stored in httpOnly cookies (`jose`). Prisma + SQLite stores `User` and `Project` records. A `Project` stores `messages` and `data` (serialized VFS) as JSON strings. Anonymous users can work without sign-up; their work is tracked in `src/lib/anon-work-tracker.ts` and can be saved after sign-up.

The database schema is defined in `prisma/schema.prisma` — reference it whenever you need to understand the structure of data stored in the database.

### Provider Selection

`src/lib/provider.ts` exports `getLanguageModel()`: returns `anthropic("claude-haiku-4-5")` when `ANTHROPIC_API_KEY` is set, otherwise a `MockLanguageModel` that returns hard-coded components (Counter, ContactForm, Card).

### Key Directories

- `src/app/` — Next.js App Router pages and API routes
- `src/components/` — UI components; `__tests__/` subdirs hold co-located tests
- `src/lib/contexts/` — React contexts for VFS and chat state
- `src/lib/tools/` — AI tool implementations (operate on `VirtualFileSystem`)
- `src/lib/transform/` — Client-side JSX → blob URL pipeline for preview
- `src/actions/` — Next.js server actions for project CRUD
- `src/generated/prisma/` — Auto-generated Prisma client (do not edit)

### Node Compatibility

`node-compat.cjs` is required at startup via `NODE_OPTIONS=--require ./node-compat.cjs` in all `next` commands. This provides Node.js polyfills needed by Prisma on Windows/non-standard environments.
