# Habby

A personal dashboard for habits, daily tasks, calendar events, goals and an evening review.
Plain HTML, CSS and JavaScript, no build step. Installable on a phone as a PWA ("Add to Home Screen").

- Data lives in the browser (localStorage) and syncs to Supabase after signing in (cloud button, top right).
- `config.js`: Supabase URL and publishable key. `supabase/schema.sql`: the table and its Row Level Security rules.
- `CLAUDE.md`: notes on structure and data format.
