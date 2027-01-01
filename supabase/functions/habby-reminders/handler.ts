// Habby reminders. Supabase Cron calls this every minute (see supabase/reminders.sql).
// It sends due one-off reminders (table `reminders`) and the daily messages from the dashboard to Telegram.
// Secrets (Edge Functions → Secrets): TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, CRON_SECRET.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { dashboardMessages, kyivNow, esc, TIMES, reminderText, reminderHtml } from './logic.js';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

async function send(text: string) {
  const r = await fetch(`https://api.telegram.org/bot${Deno.env.get('TELEGRAM_BOT_TOKEN')}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: Deno.env.get('TELEGRAM_CHAT_ID'), text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (!r.ok) throw new Error(`Telegram ${r.status}: ${await r.text()}`);
}

// Weekly backup: the whole dashboard as a file in the Telegram chat (Sunday 20:00 Kyiv, or ?mode=backup).
async function sendBackup(data: unknown, date: string) {
  const form = new FormData();
  form.append('chat_id', Deno.env.get('TELEGRAM_CHAT_ID')!);
  form.append('caption', `Habby backup ${date}. To restore: Profile → Backup → Restore.`);
  form.append('document', new Blob([JSON.stringify(data)], { type: 'application/json' }), `habby-backup-${date}.json`);
  const r = await fetch(`https://api.telegram.org/bot${Deno.env.get('TELEGRAM_BOT_TOKEN')}/sendDocument`, { method: 'POST', body: form });
  if (!r.ok) throw new Error(`Telegram ${r.status}: ${await r.text()}`);
}

// Whose dashboard this is. The site is public, so someone else could sign up: then the oldest account is the owner.
async function owner() {
  const { data: rows, error } = await db.from('dashboards').select('user_id');
  if (error) throw new Error(error.message);
  if (!rows?.length) return null;
  if (rows.length === 1) return rows[0].user_id;
  const accounts = await Promise.all(rows.map(r => db.auth.admin.getUserById(r.user_id)));
  return accounts.map(a => a.data?.user).filter(Boolean).sort((a, b) => a!.created_at.localeCompare(b!.created_at))[0]?.id ?? null;
}

Deno.serve(async req => {
  if (req.headers.get('x-cron-secret') !== Deno.env.get('CRON_SECRET')) return new Response('forbidden', { status: 403 });
  const force = new URL(req.url).searchParams.get('mode') ?? '';
  const { date, time } = kyivNow();
  const sent: string[] = [];
  const me = await owner();
  if (!me) return Response.json({ ok: true, note: 'no dashboard yet' });

  // 1) one-off reminders that are due (older than a day are skipped, not spammed)
  const now = new Date();
  const { data: due, error } = await db.from('reminders').select('id, text, task_id, created_at').eq('user_id', me)
    .is('sent_at', null).lte('remind_at', now.toISOString())
    .gte('remind_at', new Date(now.getTime() - 864e5).toISOString());
  if (error) return new Response(error.message, { status: 500 });
  const board = due?.some(r => r.task_id) ? (await db.from('dashboards').select('days:data->days, pauses:data->pauses').eq('user_id', me).maybeSingle()).data : null;
  for (const r of due ?? []) {
    const text = reminderText(board, r, date);
    if (text) await send(reminderHtml(text));
    await db.from('reminders').update({ sent_at: new Date().toISOString() }).eq('id', r.id);
    sent.push('reminder: ' + r.text);
  }

  // 2) morning plan, events in an hour, evening habits, review
  // Most minutes only need the calendar, so the whole dashboard (with photos) is read just at message times.
  const backup = force === 'backup' || (new Date(date + 'T12:00:00Z').getUTCDay() === 0 && time === '20:00');
  const full = !!force || backup || Object.values(TIMES).includes(time);
  const { data: row, error: readError } = await db.from('dashboards').select(full ? 'data' : 'events:data->events, pauses:data->pauses')
    .eq('user_id', me).maybeSingle();
  if (readError) return new Response(readError.message, { status: 500 });
  const data = full ? row?.data : row;
  // did the assistant on the PC write today's morning or evening message? If this cannot be read, the plain one goes out
  const written = Object.values(TIMES).includes(time)
    ? (await db.from('reminders').select('text').eq('user_id', me).eq('task_date', date).is('task_id', null)).data?.map(r => r.text) ?? [] : [];
  if (data) for (const text of dashboardMessages(data, date, time, force, written)) { await send(text); sent.push(text.slice(0, 40)); }
  if (data && backup) { await sendBackup(data, date); sent.push('backup'); }

  return Response.json({ ok: true, kyiv: `${date} ${time}`, sent });
});
