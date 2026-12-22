// What the user picked in Customize. Saved on the phone, no server.
import AsyncStorage from '@react-native-async-storage/async-storage';

export type LayoutChoice = 'auto' | 'firetv' | 'roku' | 'samsung' | 'custom';
export type Prefs = { layout: LayoutChoice; accent: string; custom: string[]; words: boolean; buzz: number };

// Every button a user can drop into their own design. key = what it sends to the TV.
export const CATALOG: Record<string, { label: string; key?: string }> = {
  Ring: { label: 'Nav ring' },
  Space: { label: 'Gap' },
  Power: { label: 'Power', key: 'PowerOff' },
  Mute: { label: 'Mute', key: 'VolumeMute' },
  Back: { label: 'Back', key: 'Back' },
  Home: { label: 'Home', key: 'Home' },
  Menu: { label: 'Menu', key: 'Info' },
  Replay: { label: 'Replay', key: 'InstantReplay' },
  Rew: { label: 'Rew', key: 'Rev' },
  Play: { label: 'Play', key: 'Play' },
  Fwd: { label: 'Fwd', key: 'Fwd' },
  VolDown: { label: 'Vol -', key: 'VolumeDown' },
  VolUp: { label: 'Vol +', key: 'VolumeUp' },
};

export const DEFAULT_CUSTOM = ['Power', 'Mute', 'Space', 'Ring', 'Back', 'Home', 'Menu', 'Rew', 'Play', 'Fwd', 'VolDown', 'Space', 'VolUp'];

export const DEFAULT_PREFS: Prefs = { layout: 'auto', accent: '#FF7A1A', custom: DEFAULT_CUSTOM, words: false, buzz: 1 };

// What each button shows. Symbols by default, full words if the user switches the setting.
export const SYMBOL: Record<string, string> = {
  Power: '⏻', Mute: '🔇', Back: '↩', Home: '⌂', Menu: '☰', Replay: '↺', Options: '✱', Info: 'ⓘ',
  Rew: '⏪', Play: '⏯', Fwd: '⏩', VolDown: '−', VolUp: '+',
  Up: '▲', Down: '▼', Left: '◀', Right: '▶', OK: 'OK',
};
export const WORD: Record<string, string> = {
  Power: 'Power', Mute: 'Mute', Back: 'Back', Home: 'Home', Menu: 'Menu', Replay: 'Replay', Options: 'Options', Info: 'Info',
  Rew: 'Rewind', Play: 'Play / Pause', Fwd: 'Fast Forward', VolDown: 'Volume Down', VolUp: 'Volume Up',
  Up: 'Up', Down: 'Down', Left: 'Left', Right: 'Right', OK: 'OK',
};
export const ACCENTS = ['#FF7A1A', '#3B82F6', '#10B981', '#EC4899', '#8B5CF6', '#EF4444'];

const KEY = 'couch_prefs';

export async function loadPrefs(): Promise<Prefs> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULT_PREFS, ...JSON.parse(raw) } : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

export async function savePrefs(p: Prefs): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(p));
}

// Names shown in Customize. Change them here in one place.
export const LAYOUT_NAMES: Record<LayoutChoice, string> = {
  auto: 'Match my TV',
  firetv: 'Compact',
  roku: 'Classic',
  samsung: 'Simple',
  custom: 'My design',
};

// 0 = off, 1 = light, 2 = medium, 3 = strong
export const BUZZ_NAMES = ['Off', 'Light', 'Medium', 'Strong'];
