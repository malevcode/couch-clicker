// Talks to a Roku TV using Roku's open "ECP" API (plain HTTP on port 8060).
// No pairing, no accounts, no cost.

const PORT = 8060;

export type RokuKey =
  | 'Home' | 'Back' | 'Select' | 'Up' | 'Down' | 'Left' | 'Right'
  | 'Rev' | 'Play' | 'Fwd' | 'InstantReplay' | 'Info'
  | 'VolumeUp' | 'VolumeDown' | 'VolumeMute' | 'PowerOff' | 'Backspace' | 'Enter';

function withTimeout(ms: number): { signal: AbortSignal; done: () => void } {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => clearTimeout(t) };
}

export async function press(ip: string, key: RokuKey): Promise<void> {
  await send(ip, key);
}

export async function typeChar(ip: string, ch: string): Promise<void> {
  await send(ip, 'Lit_' + encodeURIComponent(ch));
}

async function send(ip: string, key: string): Promise<void> {
  const t = withTimeout(2000);
  try {
    await fetch(`http://${ip}:${PORT}/keypress/${key}`, { method: 'POST', signal: t.signal });
  } finally {
    t.done();
  }
}

// Returns the TV's friendly name if a Roku answers at this IP, otherwise null.
export async function probe(ip: string, ms = 700): Promise<string | null> {
  const t = withTimeout(ms);
  try {
    const res = await fetch(`http://${ip}:${PORT}/query/device-info`, { signal: t.signal });
    if (!res.ok) return null;
    const xml = await res.text();
    const m = xml.match(/<user-device-name>(.*?)<\/user-device-name>/);
    return m ? m[1] : 'Roku';
  } catch {
    return null;
  } finally {
    t.done();
  }
}

// Checks every address on the phone's Wi-Fi (x.x.x.1 to x.x.x.254) in batches.
export async function scan(prefix: string): Promise<{ ip: string; name: string }[]> {
  const found: { ip: string; name: string }[] = [];
  const BATCH = 40;
  for (let start = 1; start <= 254; start += BATCH) {
    const jobs: Promise<void>[] = [];
    for (let i = start; i < start + BATCH && i <= 254; i++) {
      const ip = `${prefix}.${i}`;
      jobs.push(probe(ip).then((name) => { if (name) found.push({ ip, name }); }));
    }
    await Promise.all(jobs);
  }
  return found;
}
