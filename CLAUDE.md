# Personal dashboard

Personal planner for one person: Today (tasks with subtasks per day), Habits (same list every day, streak, confetti), Calendar (events, yearly birthdays), Goals (with deadlines), Notes (advice to self, newest first), Review (end-of-day questions + recommendations).

- Plain HTML/CSS/JS, no build step, no framework. Open `index.html` in a browser.
- UI text is English. Talk to the owner in Ukrainian; they do not write code, so explain changes simply.
- All data goes through `store.js` (`Store.load()` / `Store.save()`, localStorage key `dashboard-data-v1`). Step 2 swaps it for Supabase; keep other files unaware of where data lives.
- Data shape: `{ days: {"YYYY-MM-DD": {noCopy?, tasks:[{id,title,done,spent?,at?,remind?,subtasks:[{id,title,done}]}]}}, events:[{id,date,time,title,yearly,weekly?,workdays?,alt?:{title,from}}], goals:[{id,title,deadline,done,created,horizon?,photo?}], reviews: {"YYYY-MM-DD": {rating,good,wrong,change,claude}} (old days may have mood/focus), habits:[{id,title,color}], notes?: [{id,text,created}], eventLog?: {"YYYY-MM-DD": {eventId: {done?, why?}}}, habitLog: {"YYYY-MM-DD": {done:[habit ids], total, time?:{habitId:{spent,at}}}} }`.
- Time log: `spent` = minutes, `at` = "HH:MM" start. Only done tasks/habits appear in Review → "Where the time went"; Calendar shows daily totals; "Compare weeks" groups by title across days; hints() uses it for time advice. Review also has "Time this week" (Screen Time style stacked bars, Mon–Sun, daily average vs last week). Activity colours: `--s1..--s6` + `--s-other` in style.css (validated palette, no orange), given out in order of first logged activity so a colour never moves.
- `reviews[date].claude` is where Claude-written recommendations go.
- Only free services. Supabase sync is live; Telegram reminders: see below.
- Look: warm paper background, thin lines, serif headings, small-caps labels, ink-blue accent (no orange), handwritten quotes (Patrick Hand), continuous-line drawings that draw themselves. Owner dislikes generic "AI" filler and example data.
- Old versions live in `versions/<name>/`; save one before big redesigns.
- Profile dialog (avatar button; on phone in the header): name + photo (`profile:{name,photo}`, photo = 192px JPEG data URL, ~3–10 KB, synced) and Backup download/restore. Interface font: Atkinson Hyperlegible Next (`--sans`); headings stay serif, quotes Patrick Hand.
- Calendar is the owner's daily routine. Events can repeat `weekly` (every 7 days from `date`) or `workdays` (Mon–Fri); `alt` makes one workday a week show `alt.title` instead (from `alt.from`, moving one workday later each week: Thu → Fri → Mon …). `occurrence()` is the same in app.js, logic.js and bot/habby.js. Month cells list every event. Items on today or earlier can be ticked (Calendar day panel, Today's Schedule, Review → "Your routine"); unticked ones ask "Why not?" in Review, the answer shows in the day panel, and the 22:00 Telegram message lists unticked items (bot: `done` / `why`). Repeating ones are left out of "Coming up" / "Next 30 days" so classes do not flood them.
- Desktop uses the width (content up to 1640px): Today is 2 columns on a laptop, 3 at ≥1500px (`.today-grid`: tasks | progress, habits, schedule | "This week" chart, coming up, goals). "This week" = done vs planned per day for tasks, habits, routine (`--s1..--s3`). Goals can have a background photo (`goal.photo`, 720×400 JPEG data URL). sync.js also pulls on window focus and every minute.
- Phone (≤760px) keeps the same design but a handier layout: `body[data-tab]` hides the big greeting off Today, Today shows tasks before the quote, goal buttons sit under the title, the habit graph opens at the newest weeks. Desktop is unchanged.

## Phone app (PWA) and sync
- `manifest.json`, `sw.js`, `icons/` make it installable ("Add to Home Screen"). The service worker runs only from http(s), not from a file opened on disk. Bump `CACHE` in sw.js when adding files to the shell list.
- `config.js` holds the Supabase Project URL and anon/publishable key. Empty = local only, the cloud button is hidden. Never put the service_role/secret key anywhere in this folder.
- `supabase/schema.sql`: one row per user in `public.dashboards` (`data` jsonb = the whole Store object), protected by Row Level Security.
- `sync.js`: localStorage stays the working copy. Every `Store.save` marks the device dirty and uploads after 1.2 s. On open/focus/online it pulls; if both the cloud and this device changed, it asks which to keep.
- Limit: the whole dashboard is one JSON blob, so a conflict keeps one side entirely (no per-item merge). Upgrade to per-table rows if two devices are often edited offline.

## Telegram reminders and the bot
- The owner's Telegram bot is Claude Code Channels running on their PC (`~\tg-claude`), not code in this repo. It changes Habby through `bot/habby.js` (copied into that folder, needs `.env` with the Supabase secret key, see `bot/.env.example`). Instructions for it: `bot/CLAUDE-bot.md` (appended to the bot folder's CLAUDE.md).
- Sending happens in Supabase, so it works with the PC off: Edge Function `habby-reminders` (paste `supabase/functions/habby-reminders/index.ts`, generated by `build.sh` from tested `logic.js` + `handler.ts`; Verify JWT off, guarded by `x-cron-secret`), called every minute by Cron (`supabase/reminders.sql`). It sends due rows of `public.reminders`, the 08:00 plan, events 1 h before, 21:00 unticked habits, 22:00 review nudge (Kyiv time, Ukrainian text).
- Task `remind` ("HH:MM") is only shown in the app (bell); the real reminder is the `reminders` row.
