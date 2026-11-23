# Couch Clicker

A free, open source TV remote for your phone. No ads, no accounts, no subscription.

I lost my Fire TV remote, saw that remote apps charge up to $80 for a "lifetime" plan, and built my own in an afternoon with Claude. It works. Fork it, change it, fix your own problem.

## What it controls

| TV | Status |
| --- | --- |
| Fire TV (including Insignia Fire TV Edition) | Works. D-pad, OK, Home, Back, Menu, play/pause, rewind, forward. No volume or typing yet. |
| Roku | Written, untested. Buttons, trackpad, typing. |
| Samsung (Tizen) | Written, untested. Newer models may need extra TLS work. |

Everything talks straight from your phone to your TV over Wi-Fi. There is no server and no data leaves your home.

## Run it

You need a Mac with Xcode, Node, and an iPhone on the same Wi-Fi as your TV.

```
git clone <this repo>
cd couch-clicker
npm install
npx expo run:ios --device
```

Pick your iPhone when asked. On first launch, allow the local network popup.

Fire TV: tap Find my TV, or type the TV's IP address (Settings, My Fire TV, About, Network). The TV shows a PIN. Type it in the app once and you are paired.

Tip: no remote to read the IP from? Scan your network for devices answering on port 8009.

## How it works

Read [documentation.md](documentation.md). It is written so a 5th grader can follow it.

Short version:
- `src/firetv.ts`, `src/roku.ts`, `src/samsung.ts` each speak one brand's language.
- `src/tv.ts` picks the right one.
- `App.tsx` is the screen.
- `modules/trust-http` is a small Swift helper that lets iOS talk to Fire TVs, which use a self-signed certificate. It only allows home-network addresses.

## Honest limits

- Fire TV control is based on community reverse engineering of Amazon's own remote app. It is not an official API and Amazon can change it.
- Roku and Samsung code has not been tested on real hardware yet. Reports and fixes welcome.
- iPhone only so far. Android is a good first contribution.

## Contribute

Issues and pull requests are welcome. Good first ones:
- Fire TV volume and typing
- LG, Android TV, Apple TV
- Android support
- Better auto-discovery (mDNS)

## Legal

Couch Clicker is an independent project. It is not affiliated with or endorsed by Amazon, Roku, Samsung, Insignia, or Best Buy. Fire TV, Roku, Samsung, and Insignia are trademarks of their owners. Use it only with TVs you own.

MIT licensed. See [LICENSE](LICENSE).
