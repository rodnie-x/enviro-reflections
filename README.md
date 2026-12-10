# Shekina's Environmental Science Reflections

Hello Kitty pastel-blue themed site for weekly Environmental Science reflections.

## Setup

1. Create a free project at https://supabase.com
2. In the SQL editor, run `supabase-setup.sql`
3. In Auth settings, enable **Anonymous sign-ins**
4. In Storage, ensure the `reflections` bucket exists and is public
5. Copy your Project URL and anon key into `app.js` (top constants)
6. Set owner passwords for the two owner emails via Supabase Auth (sign up once) or use the in-app signup
7. Deploy the static files (index.html, styles.css, app.js) to GitHub Pages / Netlify / Vercel

## Owner emails
- shekinahleid@gmail.com
- shekishekileilei@gmail.com

## Features
- Loading screen: Hello Kitty orbiting the globe
- Guest login with email only (no OTP)
- Optional "remember my email"
- Owner-only panel to publish reflections with files/links/thumbnails
- Visitor tracking list (owner only)
- Reactions (customizable emoji per guest) + comments
- Read-only sharing for non-owners
