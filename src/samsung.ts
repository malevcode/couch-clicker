// Samsung Tizen TVs (about 2016 and newer) take remote commands over a WebSocket.
// First connect: the TV shows an "Allow" popup. After Allow, it hands us a token we save.

import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_NAME = btoa('Couch Clicker');
const tokenKey = (ip: string) => `samsung_token_${ip}`;

let current: { ip: string; ws: WebSocket } | null = null;

function open(url: string, ms: number): Promise<{ ws: WebSocket; token?: string }> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => { ws.close(); reject(new Error('timeout')); }, ms);
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(String(e.data));
        if (msg.event === 'ms.channel.connect') {
          clearTimeout(timer);
          resolve({ ws, token: msg.data?.token });
        }
      } catch { /* ignore */ }
    };
    ws.onerror = () => { clearTimeout(timer); reject(new Error('socket error')); };
  });
}

async function connect(ip: string): Promise<WebSocket> {
  if (current && current.ip === ip && current.ws.readyState === 1) return current.ws;
  const saved = await AsyncStorage.getItem(tokenKey(ip));
  const q = saved ? `&token=${saved}` : '';
  const base = `/api/v2/channels/samsung.remote.control?name=${APP_NAME}${q}`;

  let res: { ws: WebSocket; token?: string };
  try {
    // Older Tizen TVs: plain socket. Allow popup can take a while, so wait 20s.
    res = await open(`ws://${ip}:8001${base}`, 20000);
  } catch {
    // Newer TVs: secure socket (needs a TLS-friendly build, see documentation.md).
    res = await open(`wss://${ip}:8002${base}`, 20000);
  }
  if (res.token) await AsyncStorage.setItem(tokenKey(ip), res.token);
  current = { ip, ws: res.ws };
  return res.ws;
}

const KEYS: Record<string, string> = {
  Home: 'KEY_HOME', Back: 'KEY_RETURN', Select: 'KEY_ENTER',
  Up: 'KEY_UP', Down: 'KEY_DOWN', Left: 'KEY_LEFT', Right: 'KEY_RIGHT',
  Rev: 'KEY_REWIND', Play: 'KEY_PLAY', Fwd: 'KEY_FF', InstantReplay: 'KEY_PAUSE',
  Info: 'KEY_INFO', VolumeUp: 'KEY_VOLUP', VolumeDown: 'KEY_VOLDOWN',
  VolumeMute: 'KEY_MUTE', PowerOff: 'KEY_POWER', Enter: 'KEY_ENTER',
};

export async function samsungPress(ip: string, key: string): Promise<void> {
  const code = KEYS[key];
  if (!code) return;
  const ws = await connect(ip);
  ws.send(JSON.stringify({
    method: 'ms.remote.control',
    params: { Cmd: 'Click', DataOfCmd: code, Option: 'false', TypeOfRemote: 'SendRemoteKey' },
  }));
}

// Works when a text box is open on the TV. Sends the whole box contents each time.
export async function samsungText(ip: string, fullText: string): Promise<void> {
  const ws = await connect(ip);
  ws.send(JSON.stringify({
    method: 'ms.remote.control',
    params: { Cmd: btoa(fullText), DataOfCmd: 'base64', TypeOfRemote: 'SendInputString' },
  }));
}

// If a Samsung answers at this IP, return its name.
export async function samsungProbe(ip: string, ms = 700): Promise<string | null> {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const res = await fetch(`http://${ip}:8001/api/v2/`, { signal: c.signal });
    if (!res.ok) return null;
    const j = await res.json();
    return j?.device?.name ?? j?.name ?? 'Samsung TV';
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
