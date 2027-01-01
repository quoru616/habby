// Habby auto-review: when a day is ticked "ready" in Review, Claude analyses it on its own.
// Runs next to the Telegram bot on the PC (started by "Habby bot.bat"): bun watch.js
// It also lets the assistant write first (morning plan, a reason in the afternoon, an evening question): see assistant.js.
// Every minute it asks habby.js which days are waiting, then runs Claude Code headless (claude -p)
// in this folder, which reads CLAUDE.md, looks at the day and saves advice with `advise --notify`
// (the advice lands in Habby and, within a minute, in Telegram). Uses your Claude plan, no API key.
import { parseAnswer } from './assistant.js';
const EVERY = 60e3, RETRY_AFTER = 30 * 60e3, TIME_LIMIT = 6 * 60e3;
const tried = new Map(); // date → when we last tried, so a failing run is not repeated every minute
const claude = Bun.which('claude');
if (!claude) { console.error('Claude Code (claude) is not found in PATH.'); process.exit(1); }
// npm installs a .cmd wrapper on Windows, which has to go through cmd
const claudeCmd = /\.(cmd|bat)$/i.test(claude) ? ['cmd', '/c', claude] : [claude];
const stamp = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

const prompt = date => `Автоматичний запуск із Habby: власник поставив галочку "ready" у Review за ${date}.
Розбери цей день за розділом "Розбери день" у CLAUDE.md: спершу bun habby.js day ${date},
потім збережи поради командою bun habby.js advise --date ${date} --notify --text "..." (поради англійською, кожна з "• ").
Флаг --notify сам надішле їх у Telegram, тож більше нічого не надсилай і нічого іншого в Habby не змінюй.`;

// Sunday evening: the week's review (habby.js pending prints "week:<sunday>").
const weekPrompt = date => `Автоматичний запуск із Habby: неділя, час для тижневого розбору (тиждень, що містить ${date}).
Зроби його за розділом "Розбери тиждень" у CLAUDE.md: спершу bun habby.js week ${date},
потім збережи розбір командою bun habby.js advise --week --date ${date} --text "..." (англійською, кожен пункт з "• ").
Без --notify: про розбір розкаже окреме недільне повідомлення. Нічого не надсилай і нічого іншого в Habby не змінюй.`;

async function run(cmd, opts = {}) {
  const p = Bun.spawn(cmd, { cwd: import.meta.dir, stdout: 'pipe', stderr: 'pipe', ...opts });
  const timer = setTimeout(() => p.kill(), TIME_LIMIT);
  const [out, err] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
  clearTimeout(timer);
  return { code: await p.exited, out, err };
}

// The assistant writes first. Claude gets no tools here, only the prompt: it returns text, and habby.js decides if it may be sent.
const asked = new Set(); // attempts already made, so one is never repeated every minute
async function assistant() {
  const r = await run(['bun', 'habby.js', 'auto']);
  if (r.code) return console.log(stamp(), 'habby.js auto failed:', (r.err || r.out).trim());
  const a = JSON.parse(r.out);
  if (!a.slot || asked.has(a.slot)) return;
  asked.add(a.slot);
  if (a.skip) return console.log(stamp(), `Assistant: silent (${a.skip}).`);
  const c = await run([...claudeCmd, '-p', '--model', 'sonnet', '--tools=', '--strict-mcp-config', '--no-session-persistence'], { stdin: new Blob([a.prompt]) });
  if (c.code) return console.log(stamp(), `Claude failed (${c.code}): ${(c.err || c.out).trim().slice(0, 300)}`);
  const { text, ifYes } = parseAnswer(c.out);
  if (!text) return console.log(stamp(), 'Assistant: Claude had nothing to say.');
  const s = await run(['bun', 'habby.js', 'say', a.kind, '--text', text, ...(ifYes ? ['--yes', ifYes] : [])]);
  console.log(stamp(), 'Assistant:', (s.out || s.err).trim());
}

async function tick() {
  const r = await run(['bun', 'habby.js', 'pending']);
  if (r.code) return console.log(stamp(), 'habby.js pending failed:', (r.err || r.out).trim());
  for (const item of r.out.split(/\s+/).filter(Boolean)) {
    if (Date.now() - (tried.get(item) ?? 0) < RETRY_AFTER) continue;
    tried.set(item, Date.now());
    const week = item.startsWith('week:'), date = item.replace('week:', '');
    console.log(stamp(), week ? `Reviewing the week of ${date}…` : `Analysing ${date}…`);
    // the prompt goes in through stdin, so no quoting problems on Windows
    const c = await run([...claudeCmd, '-p', '--allowedTools', 'Bash(bun habby.js:*)'], { stdin: new Blob([week ? weekPrompt(date) : prompt(date)]) });
    console.log(stamp(), c.code ? `Claude failed (${c.code}): ${(c.err || c.out).trim().slice(0, 300)}` : `Done: ${c.out.trim().slice(0, 300)}`);
  }
}

console.log(stamp(), 'Habby auto-review is on. Keep this window open (it can stay minimised).');
while (true) {
  await assistant().catch(e => console.log(stamp(), 'Error:', e.message));
  await tick().catch(e => console.log(stamp(), 'Error:', e.message));
  await Bun.sleep(EVERY);
}
