import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View,
  PanResponder,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Network from 'expo-network';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from 'expo-speech-recognition';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Tv, Key, pressKey, typeText, probeTv, scanTvs } from './src/tv';
import { RemoteLayout, Customize } from './src/Layouts';
import { BUZZ_NAMES, DEFAULT_PREFS, Prefs, loadPrefs, savePrefs } from './src/settings';
import { firetvHasToken, firetvShowPin, firetvVerifyPin } from './src/firetv';

const SAVED_KEY = 'tv_ip';
const BUILD = 'build 2026-12-14a';
const STYLES = [Haptics.ImpactFeedbackStyle.Light, Haptics.ImpactFeedbackStyle.Light, Haptics.ImpactFeedbackStyle.Medium, Haptics.ImpactFeedbackStyle.Heavy];
const ACCENT = '#FF7A1A';
const BG = '#121212';
const KEY_BG = '#242424';

type Tab = 'remote' | 'pad' | 'type';

export default function App() {
  const [tv, setTv] = useState<Tv | null>(null);
  const [tab, setTab] = useState<Tab>('remote');

  useEffect(() => {
    // Trust the saved TV. Do not re-check it, a sleeping TV would look "gone".
    AsyncStorage.getItem(SAVED_KEY).then((saved) => {
      if (!saved) return;
      try { setTv(JSON.parse(saved) as Tv); } catch { /* ignore bad saved data */ }
    });
  }, []);

  const connect = async (t: Tv) => {
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify(t));
    setTv(t);
  };

  const forget = async () => {
    await AsyncStorage.removeItem(SAVED_KEY);
    setTv(null);
  };

  return (
    <SafeAreaView style={s.screen}>
      <StatusBar style="light" />
      {tv ? (
        <Remote tv={tv} tab={tab} setTab={setTab} onForget={forget} />
      ) : (
        <Connect onConnect={connect} />
      )}
    </SafeAreaView>
  );
}

function Connect({ onConnect }: { onConnect: (tv: Tv) => void }) {
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<Tv[]>([]);
  const [manual, setManual] = useState('');
  const [msg, setMsg] = useState('Phone and TV must be on the same Wi-Fi.');
  const [pairing, setPairing] = useState<Tv | null>(null);
  const [pin, setPin] = useState('');
  const [phoneIp, setPhoneIp] = useState('');
  const [copied, setCopied] = useState('');

  const copyIp = async (ip: string) => {
    await Clipboard.setStringAsync(ip);
    setCopied(ip);
    setTimeout(() => setCopied(''), 2000);
  };
  const pasteIp = async () => setManual((await Clipboard.getStringAsync()).trim());

  // Fire TV needs a one-time PIN. Everything else connects right away.
  const choose = async (tv: Tv) => {
    if (tv.brand !== 'firetv' || (await firetvHasToken(tv.ip))) return onConnect(tv);
    setMsg('Asking the TV for a PIN...');
    try {
      await firetvShowPin(tv.ip);
      setPairing(tv);
      setMsg('Type the PIN shown on your TV.');
    } catch {
      setMsg('Could not reach that Fire TV. Wake it up and try again.');
    }
  };

  const submitPin = async () => {
    if (!pairing) return;
    setMsg('Checking PIN...');
    if (await firetvVerifyPin(pairing.ip, pin.trim())) onConnect(pairing);
    else setMsg('PIN did not work. Try again.');
  };

  const runScan = async () => {
    setScanning(true);
    setResults([]);
    setMsg('Looking for TVs...');
    try {
      const myIp = await Network.getIpAddressAsync();
      setPhoneIp(myIp);
      const prefix = myIp.split('.').slice(0, 3).join('.');
      const found = await scanTvs(prefix);
      setResults(found);
      setMsg(found.length ? 'Tap your TV.' : 'No TV found. Type the TV address below.');
    } catch {
      setMsg('Could not scan. Type the TV address below.');
    }
    setScanning(false);
  };

  const tryManual = async () => {
    setMsg('Checking...');
    const found = await probeTv(manual.trim(), 2000);
    if (found) choose(found);
    else setMsg('That address did not answer. Check Wi-Fi and the number.');
  };

  return (
    <ScrollView contentContainerStyle={s.connectBox} keyboardShouldPersistTaps="handled">
      <Text style={s.title}>Couch Clicker</Text>
      <Text style={{ color: '#555', fontSize: 11, marginTop: -6, marginBottom: 8 }}>{BUILD}</Text>
      <Text style={s.sub}>{msg}</Text>

      <Pressable style={s.bigBtn} onPress={runScan} disabled={scanning}>
        {scanning ? <ActivityIndicator color="#fff" /> : <Text style={s.bigBtnText}>Find my TV</Text>}
      </Pressable>

      {phoneIp !== '' && <Text style={[s.sub, { marginTop: 10, marginBottom: 0 }]}>Your phone is on {phoneIp}. Scanned {phoneIp.split('.').slice(0, 3).join('.')}.1 to .254</Text>}

      {results.map((r) => (
        <View key={r.ip} style={[s.tvRow, { flexDirection: 'row', alignItems: 'center' }]}>
          <Pressable style={{ flex: 1 }} onPress={() => choose(r)}>
            <Text style={s.tvRowName}>{r.name}</Text>
            <Text style={s.tvRowIp}>{r.brand === 'roku' ? 'Roku' : r.brand === 'samsung' ? 'Samsung' : 'Fire TV'}  {r.ip}</Text>
          </Pressable>
          <Pressable onPress={() => copyIp(r.ip)} style={{ paddingVertical: 8, paddingLeft: 12 }}>
            <Text style={s.link}>{copied === r.ip ? 'Copied' : 'Copy IP'}</Text>
          </Pressable>
        </View>
      ))}

      {pairing && (
        <View>
          <TextInput
            style={[s.input, { marginTop: 16 }]}
            value={pin}
            onChangeText={setPin}
            placeholder="PIN from the TV"
            placeholderTextColor="#777"
            keyboardType="number-pad"
          />
          <Pressable style={s.smallBtn} onPress={submitPin}>
            <Text style={s.smallBtnText}>Pair</Text>
          </Pressable>
        </View>
      )}

      <Text style={[s.sub, { marginTop: 32 }]}>Or type it (Roku: Settings, Network, About. Fire TV: Settings, My Fire TV, About, Network):</Text>
      <TextInput
        style={s.input}
        value={manual}
        onChangeText={setManual}
        placeholder="192.168.1.50"
        placeholderTextColor="#777"
        keyboardType="numbers-and-punctuation"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable style={s.smallBtn} onPress={pasteIp}>
        <Text style={s.smallBtnText}>Paste copied address</Text>
      </Pressable>
      <Pressable style={s.smallBtn} onPress={tryManual}>
        <Text style={s.smallBtnText}>Connect</Text>
      </Pressable>

      <Text style={{ color: '#666', fontSize: 12, marginTop: 28 }}>
        Couch Clicker is an independent app and is not affiliated with or endorsed by any TV maker. Brand names are used only to say which TVs it works with.
      </Text>
    </ScrollView>
  );
}

function Remote(props: {
  tv: Tv; tab: Tab; setTab: (t: Tab) => void; onForget: () => void;
}) {
  const { tv, tab, setTab, onForget } = props;
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [custom, setCustom] = useState(false);
  const [locked, setLocked] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => { loadPrefs().then(setPrefs); }, []);
  const update = (p: Partial<Prefs>) => {
    const next = { ...prefs, ...p };
    setPrefs(next);
    savePrefs(next);
  };
  const tap = useCallback((k: Key) => {
    if (prefs.buzz > 0) Haptics.impactAsync(STYLES[prefs.buzz]).catch(() => {});
    pressKey(tv, k)
      .then((msg) => { if (msg) { setNotice(msg); setTimeout(() => setNotice(''), 4000); } })
      .catch(() => {});
  }, [tv, prefs.buzz]);

  return (
    <View style={s.remote}>
      <View style={s.header}>
        <Text style={s.tvName} numberOfLines={1}>{tv.name}</Text>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Pressable onPress={() => {
            const next = (prefs.buzz + 1) % BUZZ_NAMES.length;
            update({ buzz: next });
            if (next > 0) Haptics.impactAsync(STYLES[next]).catch(() => {});
          }}>
            <Text style={s.link}>Vibrate: {BUZZ_NAMES[prefs.buzz]}</Text>
          </Pressable>
          <Pressable onPress={() => setCustom(!custom)}><Text style={s.link}>{custom ? 'Done' : 'Customize'}</Text></Pressable>
          <Pressable onPress={onForget}><Text style={s.link}>Change TV</Text></Pressable>
        </View>
      </View>

      {notice !== '' && <Text style={[s.sub, { color: '#FFB74D', marginBottom: 8 }]}>{notice}</Text>}
      <Text style={{ color: '#555', fontSize: 11, marginBottom: 6 }}>{BUILD}</Text>

      {custom ? (
        <ScrollView scrollEnabled={!locked} showsVerticalScrollIndicator={false}>
          <Customize prefs={prefs} update={update} lock={setLocked} />
        </ScrollView>
      ) : (
      <>

      <View style={s.tabs}>
        {(['remote', 'pad', 'type'] as Tab[]).map((t) => (
          <Pressable key={t} style={[s.tab, tab === t && s.tabOn]} onPress={() => setTab(t)}>
            <Text style={[s.tabText, tab === t && s.tabTextOn]}>
              {t === 'remote' ? 'Remote' : t === 'pad' ? 'Trackpad' : 'Type + Talk'}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 'remote' && (
        <RemoteLayout
          tap={tap}
          brand={tv.brand}
          layout={prefs.layout === 'auto' ? tv.brand : prefs.layout}
          custom={prefs.custom}
          accent={prefs.accent}
          words={prefs.words}
        />
      )}
      {tab === 'pad' && <Trackpad tap={tap} />}
      {tab === 'type' && <Typer tv={tv} tap={tap} />}
      </>
      )}
    </View>
  );
}

function KeyBtn({ label, onPress, wide, accent }: { label: string; onPress: () => void; wide?: boolean; accent?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.key, wide && { flex: 2 }, accent && { backgroundColor: ACCENT }, pressed && { opacity: 0.6 }]}
    >
      <Text style={s.keyText}>{label}</Text>
    </Pressable>
  );
}

function Buttons({ tap }: { tap: (k: Key) => void }) {
  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      <View style={s.row}>
        <KeyBtn label="Power" onPress={() => tap('PowerOff')} />
        <KeyBtn label="Mute" onPress={() => tap('VolumeMute')} />
      </View>

      <View style={s.dpad}>
        <View style={s.row}><KeyBtn label="Up" onPress={() => tap('Up')} /></View>
        <View style={s.row}>
          <KeyBtn label="Left" onPress={() => tap('Left')} />
          <KeyBtn label="OK" accent onPress={() => tap('Select')} />
          <KeyBtn label="Right" onPress={() => tap('Right')} />
        </View>
        <View style={s.row}><KeyBtn label="Down" onPress={() => tap('Down')} /></View>
      </View>

      <View style={s.row}>
        <KeyBtn label="Back" onPress={() => tap('Back')} />
        <KeyBtn label="Home" onPress={() => tap('Home')} />
        <KeyBtn label="Info" onPress={() => tap('Info')} />
      </View>
      <View style={s.row}>
        <KeyBtn label="Rew" onPress={() => tap('Rev')} />
        <KeyBtn label="Play" onPress={() => tap('Play')} />
        <KeyBtn label="Fwd" onPress={() => tap('Fwd')} />
      </View>
      <View style={s.row}>
        <KeyBtn label="Vol -" onPress={() => tap('VolumeDown')} />
        <KeyBtn label="Replay" onPress={() => tap('InstantReplay')} />
        <KeyBtn label="Vol +" onPress={() => tap('VolumeUp')} />
      </View>
    </View>
  );
}

// Swipe to move, tap to select.
function Trackpad({ tap }: { tap: (k: Key) => void }) {
  const tapRef = useRef(tap);
  tapRef.current = tap;
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderRelease: (_e, g) => {
      const { dx, dy } = g;
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return tapRef.current('Select');
      if (Math.abs(dx) > Math.abs(dy)) tapRef.current(dx > 0 ? 'Right' : 'Left');
      else tapRef.current(dy > 0 ? 'Down' : 'Up');
    },
  }), []);

  return (
    <View style={{ flex: 1 }}>
      <View style={s.pad} {...pan.panHandlers}>
        <Text style={s.padHint}>Swipe to move. Tap to select.</Text>
      </View>
      <View style={s.row}>
        <KeyBtn label="Back" onPress={() => tap('Back')} />
        <KeyBtn label="Home" onPress={() => tap('Home')} />
      </View>
    </View>
  );
}

// Shown when the phone cannot turn speech into text by itself. Couch Clicker
// does not offer to send the audio to Apple instead, so the keyboard is the
// answer.
const NO_ON_DEVICE_MSG =
  'This iPhone cannot turn speech into text on its own for English, and Couch Clicker will not send your voice anywhere else. Type it with the keyboard below instead.';

// iOS reports the refusal as 'not-allowed' with its own wording, the same code
// it uses for a denied permission. We only ask after permission was granted, so
// either the message names the cause or the code is all we have to go on.
function noOnDevice(e: { error: string; message?: string }): boolean {
  if (/on-device/i.test(e.message ?? '')) return true;
  return e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'language-not-supported';
}

function Typer({ tv, tap }: { tv: Tv; tap: (k: Key) => void }) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceMsg, setVoiceMsg] = useState('');
  const [heard, setHeard] = useState('');
  const prev = useRef('');

  const onChange = (next: string) => {
    const old = prev.current;
    if (next.length > old.length) {
      // New characters were added at the end.
      const added = next.slice(old.length);
      typeText(tv, next, added).catch(() => {});
    } else if (next.length < old.length) {
      if (tv.brand === 'samsung' || tv.brand === 'firetv') typeText(tv, next, '').catch(() => {});
      else for (let i = 0; i < old.length - next.length; i++) tap('Backspace');
    }
    prev.current = next;
    setText(next);
  };

  // Voice: when the phone finishes hearing you, type what it heard on the TV.
  useSpeechRecognitionEvent('result', (e) => {
    if (!e.isFinal) return;
    const said = (e.results[0]?.transcript ?? '').trim().toLowerCase();
    if (said) setHeard(said);
    if (said) onChange(prev.current ? `${prev.current} ${said}` : said);
  });
  useSpeechRecognitionEvent('end', () => setListening(false));
  useSpeechRecognitionEvent('error', (e) => {
    setListening(false);
    if (e.error === 'aborted') return;
    if (e.error === 'no-speech') { setVoiceMsg('Did not hear anything. Tap and try again.'); return; }
    // iOS refuses before it records anything when it cannot transcribe on the
    // phone itself. We asked for permission above and it was granted, so a
    // 'not-allowed' here is that refusal and not a permissions problem.
    if (noOnDevice(e)) { setVoiceMsg(NO_ON_DEVICE_MSG); return; }
    setVoiceMsg(`Voice problem (${e.error}). Check mic and speech permissions in Settings.`);
  });

  const toggleMic = async () => {
    if (listening) { ExpoSpeechRecognitionModule.stop(); return; }
    setVoiceMsg('');
    setHeard('');
    const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!perm.granted) { setVoiceMsg('Allow microphone and speech recognition in Settings to use voice.'); return; }
    setListening(true);
    // requiresOnDeviceRecognition keeps the audio on the phone. Without it iOS
    // is free to send what you say to Apple to transcribe, which is exactly
    // what we promise not to do. If the phone cannot manage it for this
    // language, start() fails and the error handler above says to type instead.
    // There is deliberately no fallback: never quietly use Apple's servers.
    ExpoSpeechRecognitionModule.start({
      lang: 'en-US',
      interimResults: false,
      continuous: false,
      requiresOnDeviceRecognition: true,
    });
  };

  return (
    <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
      <Text style={s.sub}>
        {tv.brand === 'firetv'
          ? 'Open a search box on the TV first. Fire TV typing is experimental.'
          : 'Open a search box on the TV first.'}
      </Text>
      <Pressable onPress={toggleMic} style={[s.bigBtn, listening && { backgroundColor: '#C62828' }]}>
        <Text style={s.bigBtnText}>{listening ? 'Listening... tap to stop' : 'Tap and talk'}</Text>
      </Pressable>
      {heard !== '' && <Text style={[s.sub, { marginTop: 10 }]}>Heard: {heard}</Text>}
      {voiceMsg !== '' && <Text style={[s.sub, { marginTop: 10 }]}>{voiceMsg}</Text>}
      <Text style={[s.sub, { marginTop: 18, marginBottom: 8 }]}>Or type it:</Text>
      <TextInput
        style={s.input}
        value={text}
        onChangeText={onChange}
        placeholder="Type here"
        placeholderTextColor="#777"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <View style={[s.row, { marginTop: 12 }]}>
        <KeyBtn label="Search" onPress={() => tap('Enter')} accent />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: BG, paddingTop: 40 },
  connectBox: { padding: 24, paddingBottom: 60 },
  title: { color: '#fff', fontSize: 34, fontWeight: '900', marginBottom: 8 },
  sub: { color: '#aaa', fontSize: 15, marginBottom: 16 },
  bigBtn: { backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 18, alignItems: 'center' },
  bigBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  smallBtn: { backgroundColor: KEY_BG, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 12 },
  smallBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  tvRow: { backgroundColor: KEY_BG, borderRadius: 12, padding: 16, marginTop: 12 },
  tvRowName: { color: '#fff', fontSize: 17, fontWeight: '700' },
  tvRowIp: { color: '#888', marginTop: 2 },
  input: { backgroundColor: KEY_BG, color: '#fff', borderRadius: 12, padding: 14, fontSize: 17 },
  remote: { flex: 1, padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  tvName: { color: '#fff', fontSize: 20, fontWeight: '800', flex: 1, marginRight: 12 },
  link: { color: ACCENT, fontWeight: '700' },
  tabs: { flexDirection: 'row', backgroundColor: KEY_BG, borderRadius: 12, padding: 4, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  tabOn: { backgroundColor: ACCENT },
  tabText: { color: '#aaa', fontWeight: '700' },
  tabTextOn: { color: '#fff' },
  row: { flexDirection: 'row', gap: 10, marginVertical: 5 },
  dpad: { alignItems: 'stretch', paddingHorizontal: 30 },
  key: { flex: 1, backgroundColor: KEY_BG, borderRadius: 14, paddingVertical: 18, alignItems: 'center', justifyContent: 'center' },
  keyText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  pad: { flex: 1, backgroundColor: KEY_BG, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  padHint: { color: '#777', fontSize: 15 },
});
