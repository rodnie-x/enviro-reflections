# Setup v2 (do in this order)

1. **Rotate the owner password NOW.** The old one was written in HANDOFF.md / CLAUDE_CONTEXT.txt.
   Supabase > Auth > Users > set a new strong password for both owner accounts
   (or "Add user" with Auto Confirm if they don't exist yet). Delete those two .txt/.md files from anywhere public.
2. Supabase SQL editor: run `supabase/migrations/002_security_and_features.sql`
   (001 is your original schema; skip it if already run).
3. Supabase > Auth > Providers: keep Anonymous sign-ins ON. Turn ON "Confirm email".
4. GitHub: create repo, push this folder. Settings > Pages > Source = "GitHub Actions".
5. Settings > Secrets and variables > Actions > New secret: `ANTHROPIC_API_KEY` (for the AI reviewers).
6. Push to `main` -> CI (lint, tests, secret scan) -> auto deploy.
   PRs get AI review; comment `@claude <task>` on an issue/PR to have it implement changes; Mondays it opens a suggestions issue.
7. Settings > Branches: protect `main`, require the "quality" check to pass.

Local: `npm install && npm test`, open index.html.
