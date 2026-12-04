# CareerOS — Personal AI Career Companion for Students

CareerOS is a full-stack personal AI career companion that guides students step-by-step from Class 10 stream selection through roadmaps, skill building, projects, hackathons, scholarships, internships, and interview preparation—without requiring a login gate.

## Architecture & Security

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite (`src/`).
- **Backend API**: Express + `@google/genai` (`src/server/`), exposed via `server.ts` for Node/AI Studio and `api/[...route].ts` for Vercel Serverless Functions.
- **Security**:
  - `GEMINI_API_KEY` is read strictly on the server via `process.env.GEMINI_API_KEY` (never exposed to client bundles).
  - All `/api/ai/*` endpoints validate inputs using strict Zod schemas (`src/server/schemas.ts`), apply payload size limits (`100kb`), and enforce per-IP sliding-window rate limiting (`src/server/security.ts`).
  - Security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) and safe URL checks are enforced across the stack.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
3. Start the full-stack development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Deploying to Vercel via GitHub

1. Initialize and push this repository to a **public** GitHub repository (make sure `.env` is never committed; `.gitignore` already excludes `.env*`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default framework settings (`vercel.json` configures `npm run build` and `dist` automatically).
4. In **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key
5. Click **Deploy**. Your `/api/health` and `/api/ai/*` endpoints run automatically as Vercel Serverless Functions alongside the built frontend.
