# Personal dashboard

Personal planner for one person: Today (tasks with subtasks per day), Habits (same list every day, streak, confetti), Calendar (events, yearly birthdays), Goals (with deadlines), Review (end-of-day questions + recommendations).

- Plain HTML/CSS/JS, no build step, no framework. Open `index.html` in a browser.
- UI text is English. Talk to the owner in Ukrainian; they do not write code, so explain changes simply.
- All data goes through `store.js` (`Store.load()` / `Store.save()`, localStorage key `dashboard-data-v1`). Step 2 swaps it for Supabase; keep other files unaware of where data lives.
- Data shape: `{ days: {"YYYY-MM-DD": {tasks:[{id,title,done,spent?,at?,subtasks:[{id,title,done}]}]}}, events:[{id,date,time,title,yearly}], goals:[{id,title,deadline,done,created}], reviews: {"YYYY-MM-DD": {mood,good,change,focus,claude}}, habits:[{id,title,color}], habitLog: {"YYYY-MM-DD": {done:[habit ids], total, time?:{habitId:{spent,at}}}} }`.
- Time log: `spent` = minutes, `at` = "HH:MM" start. Only done tasks/habits appear in Review → "Where the time went"; Calendar shows daily totals; "Compare weeks" groups by title across days; hints() uses it for time advice. Review also has "Time this week" (Screen Time style stacked bars, Mon–Sun, daily average vs last week). Activity colours: `--s1..--s6` + `--s-other` in style.css (validated palette, no orange), given out in order of first logged activity so a colour never moves.
- `reviews[date].claude` is where Claude-written recommendations go.
- Only free services. Planned: step 2 Supabase + login (phone sync, Claude edits data); step 3 Telegram reminders.
- Look: warm paper background, thin lines, serif headings, small-caps labels, ink-blue accent (no orange), handwritten quotes (Patrick Hand), continuous-line drawings that draw themselves. Owner dislikes generic "AI" filler and example data.
- Old versions live in `versions/<name>/`; save one before big redesigns.

## Phone app (PWA) and sync
- `manifest.json`, `sw.js`, `icons/` make it installable ("Add to Home Screen"). The service worker runs only from http(s), not from a file opened on disk. Bump `CACHE` in sw.js when adding files to the shell list.
- `config.js` holds the Supabase Project URL and anon/publishable key. Empty = local only, the cloud button is hidden. Never put the service_role/secret key anywhere in this folder.
- `supabase/schema.sql`: one row per user in `public.dashboards` (`data` jsonb = the whole Store object), protected by Row Level Security.
- `sync.js`: localStorage stays the working copy. Every `Store.save` marks the device dirty and uploads after 1.2 s. On open/focus/online it pulls; if both the cloud and this device changed, it asks which to keep.
- Limit: the whole dashboard is one JSON blob, so a conflict keeps one side entirely (no per-item merge). Upgrade to per-table rows if two devices are often edited offline.
