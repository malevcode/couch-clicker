// One button layout per TV type, plus the user's own design.
// Placement follows how people expect a remote to be laid out. Colors and shapes are our own.

import { createContext, useContext, useMemo, useRef, useState } from 'react';
import { Linking, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Brand, Key } from './tv';
import { BID_URL, SPONSORS, Sponsor } from './sponsors';
import { ACCENTS, BUZZ_NAMES, CATALOG, LAYOUT_NAMES, LayoutChoice, Prefs, SYMBOL, WORD } from './settings';

type Tap = (k: Key) => void;
const AccentCtx = createContext('#FF7A1A');
const WordsCtx = createContext(false);
const KEY_BG = '#242424';

// Turns a button id into what it shows: a symbol, or a full word if the user chose words.
function useLabel() {
  const words = useContext(WordsCtx);
  return (id: string) => (words ? WORD : SYMBOL)[id] ?? id;
}

// The keys that send something to the TV. id is the button, key is what the TV receives.
const KEY_FOR: Record<string, Key> = {
  Power: 'PowerOff', Mute: 'VolumeMute', Back: 'Back', Home: 'Home', Menu: 'Info', Info: 'Info', Options: 'Info',
  Replay: 'InstantReplay', Rew: 'Rev', Play: 'Play', Fwd: 'Fwd', VolDown: 'VolumeDown', VolUp: 'VolumeUp',
};

function Btn(props: { id: string; tap: Tap; round?: boolean }) {
  const { id, tap, round } = props;
  const words = useContext(WordsCtx);
  const label = useLabel();
  return (
    <Pressable
      onPress={() => KEY_FOR[id] && tap(KEY_FOR[id])}
      style={({ pressed }) => [st.btn, round && st.round, pressed && { opacity: 0.6 }]}
    >
      <Text style={[st.btnText, !words && st.symbolText]} numberOfLines={1} adjustsFontSizeToFit>{label(id)}</Text>
    </Pressable>
  );
}

// Big round navigation ring with the OK button in the middle.
function Ring({ tap }: { tap: Tap }) {
  const ACCENT = useContext(AccentCtx);
  const label = useLabel();
  const R = 240;
  const zone = { position: 'absolute' as const, width: 70, height: 70, alignItems: 'center' as const, justifyContent: 'center' as const };
  const arrow = (id: string) => <Text style={st.arrow} numberOfLines={1} adjustsFontSizeToFit>{label(id)}</Text>;
  return (
    <View style={{ width: R, height: R, borderRadius: R / 2, backgroundColor: KEY_BG, alignSelf: 'center', marginVertical: 10 }}>
      <Pressable style={[zone, { top: 6, left: R / 2 - 35 }]} onPress={() => tap('Up')}>{arrow('Up')}</Pressable>
      <Pressable style={[zone, { bottom: 6, left: R / 2 - 35 }]} onPress={() => tap('Down')}>{arrow('Down')}</Pressable>
      <Pressable style={[zone, { left: 6, top: R / 2 - 35 }]} onPress={() => tap('Left')}>{arrow('Left')}</Pressable>
      <Pressable style={[zone, { right: 6, top: R / 2 - 35 }]} onPress={() => tap('Right')}>{arrow('Right')}</Pressable>
      <Pressable
        style={({ pressed }) => [{ position: 'absolute', top: R / 2 - 45, left: R / 2 - 45, width: 90, height: 90, borderRadius: 45, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.7 }]}
        onPress={() => tap('Select')}
      >
        <Text style={[st.btnText, { fontSize: 20 }]}>OK</Text>
      </Pressable>
    </View>
  );
}

// A sponsor key: one word, its own color, marked as an ad.
function SponsorKey({ sp }: { sp: Sponsor }) {
  return (
    <Pressable
      onPress={() => { if (sp.url) Linking.openURL(sp.url); }}
      style={({ pressed }) => [st.sponsorBtn, { backgroundColor: sp.color }, pressed && { opacity: 0.7 }]}
    >
      <Text style={st.sponsorText} numberOfLines={1} adjustsFontSizeToFit>{sp.word}</Text>
    </Pressable>
  );
}

// Shortcut keys. grid = 2 by 2 like the app buttons on a real remote, otherwise one row.
function SponsorRow({ slots, grid }: { slots: Sponsor[]; grid?: boolean }) {
  const rows: Sponsor[][] = grid ? [slots.slice(0, 2), slots.slice(2, 4)] : [slots];
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={st.sponsored}>Sponsored</Text>
      {rows.map((r, i) => (
        <View key={i} style={st.row}>
          {r.map((sp, j) => <SponsorKey key={j} sp={sp} />)}
        </View>
      ))}
      <Pressable onPress={() => Linking.openURL(BID_URL)}>
        <Text style={st.bidText}>Submit your ad bid here</Text>
      </Pressable>
    </View>
  );
}

// The spot where the logo sits at the bottom of a real remote: one big sponsor word.
function Wordmark({ sp }: { sp?: Sponsor }) {
  if (!sp) return null;
  return (
    <Pressable onPress={() => { if (sp.url) Linking.openURL(sp.url); }} style={{ alignItems: 'center', marginTop: 22 }}>
      <Text style={st.sponsored}>Sponsored</Text>
      <Text style={[st.wordmark, { color: sp.color }]}>{sp.word}</Text>
    </Pressable>
  );
}

function FireLayout({ tap }: { tap: Tap }) {
  return (
    <>
      <View style={st.row}><Btn id="Power" tap={tap} /></View>
      <Ring tap={tap} />
      <View style={st.row}>
        <Btn id="Back" tap={tap} round />
        <Btn id="Home" tap={tap} round />
        <Btn id="Menu" tap={tap} round />
      </View>
      <View style={st.row}>
        <Btn id="Rew" tap={tap} />
        <Btn id="Play" tap={tap} />
        <Btn id="Fwd" tap={tap} />
      </View>
      <View style={st.row}>
        <Btn id="VolDown" tap={tap} />
        <Btn id="Mute" tap={tap} />
        <Btn id="VolUp" tap={tap} />
      </View>
    </>
  );
}

function RokuLayout({ tap }: { tap: Tap }) {
  return (
    <>
      <View style={st.row}>
        <Btn id="Power" tap={tap} />
        <View style={{ flex: 2 }} />
      </View>
      <Ring tap={tap} />
      <View style={st.row}>
        <Btn id="Back" tap={tap} />
        <Btn id="Home" tap={tap} />
      </View>
      <View style={st.row}>
        <Btn id="Replay" tap={tap} />
        <Btn id="Options" tap={tap} />
      </View>
      <View style={st.row}>
        <Btn id="Rew" tap={tap} />
        <Btn id="Play" tap={tap} />
        <Btn id="Fwd" tap={tap} />
      </View>
      <View style={st.row}>
        <Btn id="VolDown" tap={tap} />
        <Btn id="Mute" tap={tap} />
        <Btn id="VolUp" tap={tap} />
      </View>
    </>
  );
}

function SamsungLayout({ tap }: { tap: Tap }) {
  return (
    <>
      <View style={st.row}>
        <Btn id="Power" tap={tap} />
        <Btn id="Mute" tap={tap} />
      </View>
      <Ring tap={tap} />
      <View style={st.row}>
        <Btn id="Back" tap={tap} />
        <Btn id="Home" tap={tap} />
        <Btn id="Info" tap={tap} />
      </View>
      <View style={st.row}>
        <Btn id="VolDown" tap={tap} />
        <Btn id="Play" tap={tap} />
        <Btn id="VolUp" tap={tap} />
      </View>
      <View style={st.row}>
        <Btn id="Rew" tap={tap} />
        <Btn id="Fwd" tap={tap} />
      </View>
    </>
  );
}

// The user's own design: their chosen buttons, three per row, in their order.
function CustomLayout({ tap, items, brand }: { tap: Tap; items: string[]; brand: Brand }) {
  return (
    <>
      <View style={st.grid}>
        {items.map((id, i) => {
          if (id === 'Ring') return <View key={i} style={{ width: '100%' }}><Ring tap={tap} /></View>;
          if (id === 'Space' || !CATALOG[id]) return <View key={i} style={st.cell} />;
          return <View key={i} style={st.cell}><Btn id={id} tap={tap} /></View>;
        })}
      </View>
      <SponsorRow slots={SPONSORS[brand].slots} grid />
      <Wordmark sp={SPONSORS[brand].wordmark} />
    </>
  );
}

export function RemoteLayout(props: {
  tap: Tap; brand: Brand; layout: LayoutChoice; custom: string[]; accent: string; words: boolean;
}) {
  const { tap, brand, layout, custom, accent, words } = props;
  const [viewH, setViewH] = useState(0);
  const adBrand: Brand = layout === 'custom' ? brand : (layout as Brand);
  const ads = SPONSORS[adBrand];
  return (
    <AccentCtx.Provider value={accent}>
      <WordsCtx.Provider value={words}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          onLayout={(e) => setViewH(e.nativeEvent.layout.height)}
        >
          {/* The remote fills the first screen. Sponsors live below, so you scroll to see them. */}
          <View style={{ minHeight: viewH }}>
            {layout === 'firetv' && <FireLayout tap={tap} />}
            {layout === 'roku' && <RokuLayout tap={tap} />}
            {layout === 'samsung' && <SamsungLayout tap={tap} />}
            {layout === 'custom' && <CustomLayout tap={tap} items={custom} brand={brand} />}
          </View>
          <SponsorRow slots={ads.slots} grid />
          <Wordmark sp={ads.wordmark} />
        </ScrollView>
      </WordsCtx.Provider>
    </AccentCtx.Provider>
  );
}

// ---------- Drag and drop editor ----------

const G = 8;
const CELL_H = 46;
const RING_H = 56;
type Box = { x: number; y: number; w: number; h: number };

// Works out where each tile sits: three per row, the ring takes a full row.
function place(items: string[], W: number): { boxes: Box[]; height: number } {
  const cw = (W - 2 * G) / 3;
  const boxes: Box[] = [];
  let y = 0;
  let col = 0;
  for (const id of items) {
    if (id === 'Ring') {
      if (col !== 0) { y += CELL_H + G; col = 0; }
      boxes.push({ x: 0, y, w: W, h: RING_H });
      y += RING_H + G;
    } else {
      boxes.push({ x: col * (cw + G), y, w: cw, h: CELL_H });
      col++;
      if (col === 3) { col = 0; y += CELL_H + G; }
    }
  }
  const height = col === 0 ? Math.max(y - G, CELL_H) : y + CELL_H;
  return { boxes, height };
}

// Press a tile and drag it onto another spot to move it. Drag it below the grid to remove it.
function GridEditor({ items, onChange, lock }: { items: string[]; onChange: (n: string[]) => void; lock: (b: boolean) => void }) {
  const accent = useContext(AccentCtx);
  const label = useLabel();
  const [W, setW] = useState(0);
  const [drag, setDrag] = useState<{ i: number; x: number; y: number } | null>(null);
  const { boxes, height } = useMemo(() => place(items, W || 300), [items, W]);

  // The gesture handler is created once, so it reads the latest values from this ref.
  const live = useRef({ boxes, height, items, onChange, lock });
  live.current = { boxes, height, items, onChange, lock };
  const dragIdx = useRef(-1);

  const pan = useMemo(() => {
    const end = (x: number, y: number, cancel: boolean) => {
      const i = dragIdx.current;
      dragIdx.current = -1;
      setDrag(null);
      live.current.lock(false);
      if (i < 0 || cancel) return;
      const { boxes: bx, height: h, items: its, onChange: change } = live.current;
      if (y > h + 8) { change(its.filter((_, k) => k !== i)); return; }
      let best = -1;
      let bestD = Infinity;
      bx.forEach((b, k) => {
        const d = Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2));
        if (d < bestD) { bestD = d; best = k; }
      });
      if (best < 0 || best === i) return;
      const next = [...its];
      const [moved] = next.splice(i, 1);
      next.splice(best, 0, moved);
      change(next);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        const i = live.current.boxes.findIndex((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
        dragIdx.current = i;
        if (i >= 0) { live.current.lock(true); setDrag({ i, x, y }); }
      },
      onPanResponderMove: (e) => {
        if (dragIdx.current < 0) return;
        setDrag({ i: dragIdx.current, x: e.nativeEvent.locationX, y: e.nativeEvent.locationY });
      },
      onPanResponderRelease: (e) => end(e.nativeEvent.locationX, e.nativeEvent.locationY, false),
      onPanResponderTerminate: () => end(0, 0, true),
    });
  }, []);

  const name = (id: string) => (id === 'Ring' ? 'Nav ring' : id === 'Space' ? 'Gap' : label(id));
  const overTrash = !!drag && drag.y > height + 8;

  return (
    <View>
      <View
        style={{ height }}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        {...pan.panHandlers}
      >
        {items.map((id, i) => {
          const b = boxes[i];
          return (
            <View
              key={i}
              pointerEvents="none"
              style={[st.tile, { left: b.x, top: b.y, width: b.w, height: b.h }, id === 'Space' && st.tileGap, drag?.i === i && { opacity: 0.25 }]}
            >
              <Text style={st.tileText} numberOfLines={1} adjustsFontSizeToFit>{name(id)}</Text>
            </View>
          );
        })}
        {drag && boxes[drag.i] && (
          <View
            pointerEvents="none"
            style={[st.tile, { left: drag.x - boxes[drag.i].w / 2, top: drag.y - boxes[drag.i].h / 2, width: boxes[drag.i].w, height: boxes[drag.i].h, backgroundColor: accent, zIndex: 10 }]}
          >
            <Text style={st.tileText} numberOfLines={1} adjustsFontSizeToFit>{name(items[drag.i])}</Text>
          </View>
        )}
      </View>
      <View style={[st.trash, overTrash && { backgroundColor: '#7f1d1d' }]}>
        <Text style={st.chipText}>Drag here to remove</Text>
      </View>
    </View>
  );
}

// Customize screen: layout, color, symbols or words, and the drag and drop editor.
export function Customize(props: { prefs: Prefs; update: (p: Partial<Prefs>) => void; lock: (b: boolean) => void }) {
  const { prefs, update, lock } = props;
  const layouts = Object.keys(LAYOUT_NAMES) as LayoutChoice[];
  const items = prefs.custom;
  const addable = Object.keys(CATALOG).filter((id) => id === 'Space' || !items.includes(id));
  return (
    <AccentCtx.Provider value={prefs.accent}>
      <WordsCtx.Provider value={prefs.words}>
        <View style={st.panel}>
          <Text style={st.panelLabel}>Layout</Text>
          <View style={st.chips}>
            {layouts.map((id) => (
              <Pressable
                key={id}
                onPress={() => update({ layout: id })}
                style={[st.chip, prefs.layout === id && { backgroundColor: prefs.accent }]}
              >
                <Text style={st.chipText}>{LAYOUT_NAMES[id]}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={st.panelLabel}>Buttons show</Text>
          <View style={st.chips}>
            {[{ w: false, t: 'Symbols' }, { w: true, t: 'Full words' }].map((o) => (
              <Pressable
                key={o.t}
                onPress={() => update({ words: o.w })}
                style={[st.chip, prefs.words === o.w && { backgroundColor: prefs.accent }]}
              >
                <Text style={st.chipText}>{o.t}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={st.panelLabel}>Vibration on tap</Text>
          <View style={st.chips}>
            {BUZZ_NAMES.map((name, level) => (
              <Pressable
                key={name}
                onPress={() => update({ buzz: level })}
                style={[st.chip, prefs.buzz === level && { backgroundColor: prefs.accent }]}
              >
                <Text style={st.chipText}>{name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={st.panelLabel}>Color</Text>
          <View style={st.chips}>
            {ACCENTS.map((c) => (
              <Pressable
                key={c}
                onPress={() => update({ accent: c })}
                style={[st.swatch, { backgroundColor: c }, prefs.accent === c && st.swatchOn]}
              />
            ))}
          </View>

          {prefs.layout === 'custom' && (
            <View>
              <Text style={st.panelLabel}>Drag buttons to rearrange. Drag below the grid to remove.</Text>
              <GridEditor items={items} onChange={(n) => update({ custom: n })} lock={lock} />
              <Text style={[st.panelLabel, { marginTop: 12 }]}>Add a button</Text>
              <View style={st.chips}>
                {addable.map((id) => (
                  <Pressable key={id} onPress={() => update({ custom: [...items, id] })} style={st.chip}>
                    <Text style={st.chipText}>+ {WORD[id] ?? CATALOG[id].label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
      </WordsCtx.Provider>
    </AccentCtx.Provider>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginVertical: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  cell: { width: '31%', flexDirection: 'row' },
  btn: { flex: 1, backgroundColor: KEY_BG, borderRadius: 14, paddingVertical: 18, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  round: { borderRadius: 32 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  symbolText: { fontSize: 22 },
  arrow: { color: '#fff', fontSize: 22 },
  sponsored: { color: '#777', fontSize: 12, marginBottom: 4, marginLeft: 2 },
  bidText: { color: '#777', fontSize: 11, textDecorationLine: 'underline', marginTop: 2, marginLeft: 2 },
  sponsorBtn: { flex: 1, borderRadius: 16, paddingVertical: 18, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  sponsorText: { color: '#fff', fontSize: 16, fontWeight: '900' },
  wordmark: { fontSize: 34, fontWeight: '900' },
  panel: { backgroundColor: '#1a1a1a', borderRadius: 14, padding: 12, marginBottom: 24 },
  panelLabel: { color: '#aaa', fontSize: 13, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { backgroundColor: '#242424', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 },
  chipText: { color: '#fff', fontWeight: '700' },
  swatch: { width: 34, height: 34, borderRadius: 17 },
  swatchOn: { borderWidth: 3, borderColor: '#fff' },
  tile: { position: 'absolute', backgroundColor: KEY_BG, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  tileGap: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#444', borderStyle: 'dashed' },
  tileText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  trash: { marginTop: 12, backgroundColor: '#242424', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
});
