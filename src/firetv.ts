// Fire TV (including Insignia Fire TV Edition) local remote API.
// Port 8080 over HTTPS (self-signed cert), PIN pairing gives a token.
// Source: community reverse-engineering of Amazon's own remote app. Not an official Amazon API.
// Volume and typing endpoints are not known, so those keys do nothing on Fire TV for now.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TrustHttp } from '../modules/trust-http';

const API_KEY = '0987654321';
const tokenKey = (ip: string) => `firetv_token_${ip}`;

const KEY_ACTIONS: Record<string, string> = {
  Up: 'dpad_up', Down: 'dpad_down', Left: 'dpad_left', Right: 'dpad_right',
  Select: 'select', Home: 'home', Back: 'back', Info: 'menu', PowerOff: 'sleep', Enter: 'select',
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function raw(
  url: string, method: string, headers: Record<string, string>, body: string | null, secs: number,
): Promise<{ status: number; body: string }> {
  if (TrustHttp) return TrustHttp.request(url, method, headers, body, secs);
  // Expo Go fallback: works for plain HTTP only, HTTPS will fail on self-signed certs.
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), secs * 1000);
  try {
    const res = await fetch(url, { method, headers, body: body ?? undefined, signal: c.signal });
    return { status: res.status, body: await res.text() };
  } finally {
    clearTimeout(t);
  }
}

// A sleeping Fire TV refuses port 8080. This plain-HTTP poke wakes the remote service.
async function wake(ip: string): Promise<void> {
  try { await raw(`http://${ip}:8009/apps/FireTVRemote`, 'POST', {}, null, 3); } catch { /* ignore */ }
  await sleep(800);
}

async function api(ip: string, path: string, body?: object, token?: string): Promise<{ status: number; body: string }> {
  const headers: Record<string, string> = {
    'X-Api-Key': API_KEY,
    'user-agent': 'okhttp/4.10.0',
    'Content-Type': 'application/json; charset=utf-8',
  };
  if (token) headers['X-Client-Token'] = token;
  const payload = body ? JSON.stringify(body) : null;
  const url = `https://${ip}:8080${path}`;
  try {
    return await raw(url, 'POST', headers, payload, 4);
  } catch {
    await wake(ip);
    return raw(url, 'POST', headers, payload, 4);
  }
}

export async function firetvHasToken(ip: string): Promise<boolean> {
  return !!(await AsyncStorage.getItem(tokenKey(ip)));
}

// Step 1 of pairing: the TV shows a PIN on screen.
export async function firetvShowPin(ip: string): Promise<void> {
  const r = await api(ip, '/v1/FireTV/pin/display', { friendlyName: 'Couch Clicker' });
  if (r.status >= 300) throw new Error(`pin display failed (${r.status})`);
}

// Step 2: send the PIN back, get a token, save it.
export async function firetvVerifyPin(ip: string, pin: string): Promise<boolean> {
  for (let i = 0; i < 3; i++) {
    const r = await api(ip, '/v1/FireTV/pin/verify', { pin });
    if (r.status >= 300) return false;
    let token = '';
    try { token = JSON.parse(r.body).description ?? ''; } catch { /* ignore */ }
    if (token && token !== 'OK') {
      await AsyncStorage.setItem(tokenKey(ip), token);
      return true;
    }
    await sleep(500); // some TVs answer "OK" first and want a retry
  }
  return false;
}

let sentSleep = false;

// Any answer from port 8080 (even an error page) means the TV is awake and listening.
async function awake(ip: string): Promise<boolean> {
  try { await raw(`https://${ip}:8080/`, 'GET', {}, null, 2); return true; } catch { return false; }
}

// Experimental: community docs say the TV takes whole-text updates at /v1/FireTV/keyboard.
export async function firetvText(ip: string, text: string): Promise<void> {
  const token = (await AsyncStorage.getItem(tokenKey(ip))) ?? undefined;
  if (!token) return;
  await api(ip, '/v1/FireTV/keyboard', { text }, token);
}

export async function firetvPress(ip: string, key: string): Promise<string | void> {
  const token = (await AsyncStorage.getItem(tokenKey(ip))) ?? undefined;
  if (!token) return;

  // Volume is not part of the Fire TV remote service.
  if (key === 'VolumeUp' || key === 'VolumeDown' || key === 'VolumeMute') {
    return 'Fire TV cannot change volume from an app. Use the TV remote for volume.';
  }

  // Power is a toggle: sleep when awake, wake when asleep.
  if (key === 'PowerOff') {
    if (sentSleep || !(await awake(ip))) {
      // Poke the remote service awake, then wait up to about 12 seconds for it to answer.
      let up = false;
      for (let i = 0; i < 6 && !up; i++) {
        await wake(ip);
        for (let j = 0; j < 3 && !up; j++) {
          up = await awake(ip);
          if (!up) await sleep(700);
        }
      }
      if (!up) return 'The TV did not answer. It may be fully powered down. Try the TV remote once, then try again.';
      await api(ip, '/v1/FireTV?action=home', undefined, token); // a key press wakes the screen
      sentSleep = false;
    } else {
      await api(ip, '/v1/FireTV?action=sleep', undefined, token);
      sentSleep = true;
    }
    return;
  }
  sentSleep = false;

  if (key === 'Play' || key === 'InstantReplay') {
    await api(ip, '/v1/media?action=play', undefined, token);
    return;
  }
  if (key === 'Rev' || key === 'Fwd') {
    const direction = key === 'Fwd' ? 'forward' : 'back';
    await api(ip, '/v1/media?action=scan', { direction, keyAction: { keyActionType: 'keyDown' } }, token);
    await sleep(220);
    await api(ip, '/v1/media?action=scan', { direction, keyAction: { keyActionType: 'keyUp' } }, token);
    return;
  }
  const action = KEY_ACTIONS[key];
  if (action) await api(ip, `/v1/FireTV?action=${action}`, undefined, token);
}

// Fire TVs answer plain HTTP on port 8009 (even if only with a 404).
export async function firetvProbe(ip: string, ms = 700): Promise<string | null> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    await fetch(`http://${ip}:8009/`, { signal: c.signal });
    return `Fire TV (${ip})`;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
