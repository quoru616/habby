// Voice messages: Telegram's .oga file → text, free and on this PC (whisper.cpp; nothing is sent to any service).
// habby.js calls transcribe() for `bun habby.js voice <file>`. Everything it needs lives in ./voice/. Install it once with: bun voice.js setup
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join } from 'node:path';

const DIR = join(import.meta.dir, 'voice'), MODEL = join(DIR, 'model.bin');
const FILES = [
  { url: 'https://github.com/ggml-org/whisper.cpp/releases/download/b5907/whisper-bin-x64.zip', to: join(DIR, 'whisper.zip'), algo: 'sha256', hash: 'ecca07b277d943e9b9f4712856a144b857271a6b333104e511e1988e80db582b' },
  // the large model in its small form: the smaller ones make too many mistakes in Ukrainian
  { url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin', to: MODEL, algo: 'sha1', hash: 'e050f7970618a659205450ad97eb95a18d69c9ee' },
];
const program = () => process.env.WHISPER_CLI ?? (existsSync(DIR) && readdirSync(DIR, { recursive: true }).filter(f => /(^|[\\/])whisper-cli\.exe$/.test(f)).map(f => join(DIR, f))[0]);

// 16-bit mono WAV, the form whisper.cpp reads
export function wav(samples, rate) {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  return b;
}

export async function transcribe(file) {
  if (!file || !existsSync(file)) throw new Error('no such file: ' + file);
  const exe = program(), model = process.env.WHISPER_MODEL ?? MODEL;
  if (!exe || !existsSync(model)) throw new Error('speech recognition is not installed here yet. Run once: bun voice.js setup');
  const { OggOpusDecoder } = await import('ogg-opus-decoder');
  const decoder = new OggOpusDecoder({ sampleRate: 16000 });
  await decoder.ready;
  const { channelData, sampleRate } = await decoder.decodeFile(readFileSync(file));
  decoder.free();
  if (!channelData[0]?.length) throw new Error('no sound in the file');
  const tmp = join(tmpdir(), `habby-voice-${process.pid}.wav`);
  writeFileSync(tmp, wav(channelData[0], sampleRate));
  try {
    const p = Bun.spawn([exe, '-m', model, '-f', tmp, '-l', 'uk', '-nt', '-np', '-t', String(Math.max(4, cpus().length >> 1))], { stdout: 'pipe', stderr: 'pipe' });
    const [out, err] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text()]);
    if (await p.exited) throw new Error(err.trim().slice(-300) || 'whisper stopped');
    return out.replace(/\s+/g, ' ').trim();
  } finally { rmSync(tmp, { force: true }); }
}

async function setup() {
  mkdirSync(DIR, { recursive: true });
  const ok = ({ to, algo, hash }) => new Promise((yes, no) => { const h = createHash(algo); createReadStream(to).on('data', d => h.update(d)).on('end', () => yes(h.digest('hex') === hash)).on('error', no); });
  for (const f of FILES) {
    if (existsSync(f.to)) continue;
    console.log('Downloading', f.url);
    const r = await fetch(f.url);
    if (!r.ok) throw new Error(`download failed (${r.status})`);
    const part = { ...f, to: f.to + '.part' };
    await Bun.write(part.to, r);
    if (!await ok(part)) { rmSync(part.to); throw new Error('the downloaded file is not the expected one'); }
    renameSync(part.to, f.to);
  }
  if (!program() && await Bun.spawn(['tar', '-xf', FILES[0].to, '-C', DIR], { stderr: 'inherit' }).exited) throw new Error('could not unpack whisper.zip'); // Windows' own tar reads zip
  if (!program()) throw new Error('whisper-cli.exe is not in the archive');
  if (await Bun.spawn(['bun', 'add', '--exact', 'ogg-opus-decoder@1.7.5'], { cwd: import.meta.dir, stdout: 'inherit', stderr: 'inherit' }).exited) throw new Error('bun add failed');
  console.log('Voice messages are ready.');
}
if (import.meta.main && process.argv[2] === 'setup') await setup().catch(e => { console.error('ERROR: ' + e.message); process.exit(1); });
