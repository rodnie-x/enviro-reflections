# Bug Log

- [fixed] Anonymous sign-ins not persisted (toggle didn't save) — re-toggled and saved in Supabase dashboard
- [fixed] Email not confirmed error — ran SQL to set email_confirmed_at
- [fixed] app.js referenced `window.supabase` which was undefined — changed to global `supabase`
- [fixed] `supabase.` replaceAll corrupted SUPABASE_URL and createClient — reverted
- [fixed] Owner account not created via dashboard (silent fail) — recreated via Add User dialog
- [fixed] Plaintext password in docs triggered test failure — removed passwords from md/txt
- [fixed] utils.js lint error (useless escape) — fixed regex
- [fixed] no-unused-vars warning for catch (e) — changed to catch
