# SkillSwap — Learn Together. Grow Together.

SkillSwap is a peer-to-peer skill exchange platform where students share what they know, discover complementary learning partners, and grow together without tuition barriers.

> **Demo Mode Notice:** This project ships with clearly labeled sample profiles, illustrative metrics, simulated demo authentication, and LocalStorage persistence so every workflow works out of the box without requiring a live backend server.

## Key Features

- **18 Curated Skill Tracks** across Technology, Creative, Professional, and Academic categories with prerequisites, outcomes, suggested roadmaps, mentors, and related skills.
- **Real-Time Search, Filters & Sorting** by keyword, category, experience level, popularity, date added, or alphabetical order, with clear empty states.
- **Deterministic Reciprocal Skill Matching** (`src/utils/matching.ts`) that calculates exact skill overlap and compatibility percentages between what you can teach and what a partner wants to learn—no random numbers.
- **Offer a Skill Form** validated with React Hook Form and Zod, duplicate submission prevention, loading feedback, confirmation screen, and LocalStorage persistence.
- **Interactive Dashboard** featuring Overview, My Profile, My Skills, Learning Requests (accept/decline/complete), My Matches, Saved Skills, Learning Progress tracker, and Settings.
- **Practice Sessions** with skill-based discovery, category/difficulty/date/availability filters, session creation, participant booking requests, a shared practice room, chat, resources, challenges, feedback, and locally persisted practice progress.
- **Authentication UI** with Sign Up (password strength meter & visibility toggle), Login, Forgot Password, and Reset Password flows in clearly marked demo mode.
- **Backend-Ready API Layer** (`src/services/api.ts`) designed to switch seamlessly from LocalStorage Demo Mode to a Node/Express + PostgreSQL or Supabase REST API via `VITE_API_BASE_URL`.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, React Router DOM, Lucide React
- **Forms & Validation:** React Hook Form, Zod, `@hookform/resolvers`
- **Persistence:** LocalStorage (Demo Mode) with REST API service abstraction

Practice session records (sessions, bookings, participants, room activity, resources, challenges, and feedback) are stored together under a versioned LocalStorage key. The practice data service is isolated from the UI so it can be replaced with a remote repository when a backend is added.

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Locally in Development

```bash
npm run dev
```

The development server runs at `http://localhost:3000`.

### 3. Build for Production

```bash
npm run build
```

Production assets are emitted to the `dist/` directory.

### 4. Lint & Type Check

```bash
npm run lint
```

## Optional Backend Integration

Set `VITE_API_BASE_URL` in your environment (for example in `.env`) to point `src/services/api.ts` at a live Express/PostgreSQL or Supabase backend exposing:

- `POST /api/offers`
- `POST /api/requests`

When `VITE_API_BASE_URL` is unset, `API_CONFIG.isDemoMode` evaluates to `true` and all state persists locally in the browser.

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the project in **Vercel**.
3. Use the default **Vite** preset:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add a `vercel.json` rewrite if you want SPA deep-link fallback:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

5. Deploy and share your live URL.

---

© 2026 SkillSwap. Built for learners, by learners.
