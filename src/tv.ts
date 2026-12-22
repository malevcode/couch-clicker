// One door for the app: it asks this file to press a key, and this file
// picks the right brand (Roku or Samsung).

import { press as rokuPress, typeChar as rokuChar, probe as rokuProbe, RokuKey } from './roku';
import { samsungPress, samsungText, samsungProbe } from './samsung';
import { firetvPress, firetvProbe, firetvText } from './firetv';

export type Key = RokuKey;
export type Brand = 'roku' | 'samsung' | 'firetv';
export type Tv = { brand: Brand; ip: string; name: string };

export async function pressKey(tv: Tv, key: Key): Promise<string | void> {
  if (tv.brand === 'roku') return rokuPress(tv.ip, key);
  if (tv.brand === 'firetv') return firetvPress(tv.ip, key);
  return samsungPress(tv.ip, key);
}

// `fullText` is everything in the phone's text box after this edit; `added` is the new letters.
export async function typeText(tv: Tv, fullText: string, added: string): Promise<void> {
  if (tv.brand === 'roku') {
    for (const ch of added) await rokuChar(tv.ip, ch);
    return;
  }
  if (tv.brand === 'firetv') return firetvText(tv.ip, fullText); // experimental
  return samsungText(tv.ip, fullText);
}

export async function probeTv(ip: string, ms = 700): Promise<Tv | null> {
  const [roku, samsung] = await Promise.all([rokuProbe(ip, ms), samsungProbe(ip, ms)]);
  if (roku) return { brand: 'roku', ip, name: roku };
  if (samsung) return { brand: 'samsung', ip, name: samsung };
  // Fire TV last, because it is the loosest check (any answer on port 8009).
  const fire = await firetvProbe(ip, Math.max(ms, 1500));
  if (fire) return { brand: 'firetv', ip, name: fire };
  return null;
}

export async function scanTvs(prefix: string): Promise<Tv[]> {
  const found: Tv[] = [];
  const BATCH = 20;
  for (let start = 1; start <= 254; start += BATCH) {
    const jobs: Promise<void>[] = [];
    for (let i = start; i < start + BATCH && i <= 254; i++) {
      jobs.push(probeTv(`${prefix}.${i}`).then((tv) => { if (tv) found.push(tv); }));
    }
    await Promise.all(jobs);
  }
  return found;
}
