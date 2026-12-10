# Project rules (read first)
Vanilla HTML/CSS/JS + Supabase. Static hosting on GitHub Pages. Hello Kitty pastel-blue theme.
- NEVER put passwords/secrets in any file. The anon key is public; RLS is the real security.
- Owner status comes ONLY from the `owners` table via `is_owner()`. Never trust client-side role checks.
- Escape every dynamic value with `escapeHtml`; validate URLs with `safeUrl`. No inline `onclick` with data.
- Every DB change = new numbered file in `supabase/migrations/`. Every feature = a test in `test/`.
- Before finishing: `npm run lint && npm test`.
Team roles live in `.claude/agents/`.
