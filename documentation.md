# Couch Clicker: How It Works (5th grade version)

## What is it?
A phone app that acts like a TV remote. Free, no accounts, no subscriptions.

## The big idea
Your Roku TV has a tiny "front desk" open on your Wi-Fi (door number 8060). If you walk up and say "press Home", it presses Home. Our app just walks up to that door and says things.

## The pieces

- `src/roku.ts` is the messenger. It knows how to:
  - `press(ip, key)`: tell the TV to press a button.
  - `typeChar(ip, letter)`: tell the TV to type one letter.
  - `probe(ip)`: knock on a door and see if a Roku answers.
  - `scan(prefix)`: knock on all 254 doors in your home Wi-Fi, 40 at a time, to find the TV.
- `src/samsung.ts` is the Samsung messenger (WebSocket, saves the Allow token).
- `src/firetv.ts` is the Fire TV messenger. First time: TV shows a PIN, you type it in the app, the TV gives back a secret token we save. Fire TV sleeps a lot, so a quick "wake up" knock on door 8009 happens before retrying.
- `modules/trust-http` is a tiny iPhone-only helper written in Swift. Fire TVs show an ID card iOS does not trust (self-signed). The helper says "ok" to it, but ONLY for home-network addresses.
- `src/tv.ts` is the traffic cop: it picks Roku or Samsung for every button press.
- `App.tsx` is everything you see:
  - Connect screen: "Find my TV" button (runs `scan`) or type the TV's address by hand.
  - Remote screen with 3 tabs: Remote (buttons), Trackpad (swipe and tap), Keyboard (type on phone, letters show up on TV).
  - The TV's address is saved on the phone (AsyncStorage) so next time it connects by itself.

## Where does data go?
Nowhere. Phone talks straight to TV over your home Wi-Fi. No server, no cost.

## Limits (honest list)
- Roku, Samsung, and Fire TV (including Insignia Fire TV Edition). LG, Android TV, Apple TV are V2.
- Samsung: first connect shows an "Allow" popup on the TV. Tap Allow once; the app saves the secret token. Newer Samsung TVs only accept a secure connection with a self-signed certificate, which Expo Go may refuse. If it will not connect, we need a custom dev build (EAS or Xcode).
- Phone and TV must share Wi-Fi.
- Needs a real iPhone or Android phone to test. The cloud box cannot reach your TV.

## Run it
Roku and older Samsung work in Expo Go:
```
npx expo start
```
Fire TV needs the Swift helper, so it needs a dev build (Expo Go cannot load it):
```
npx expo run:ios        # needs a Mac with Xcode
# or: eas build --profile development --platform ios   (check EAS free-tier limits first)
```

## Fire TV honest notes
- Not tested on a real TV. The Swift helper was written but never compiled here.
- Based on community reverse-engineering of Amazon's remote app, not an official API. Amazon can change it.
- Works: D-pad, OK, Home, Back, Menu, sleep, play/pause, rewind/forward.
- Not working yet: volume, mute, typing (endpoints unknown).
- Old Fire TVs sometimes forget the token and need re-pairing.

## Summarize (session log)
- 2026-11-16: Inspected a TV remote app on the App Store (feature list only, no code or art copied). Built an original Expo app, "Couch Clicker", with Roku control: buttons, trackpad, keyboard, auto-find, saved TV. Type-checked.
- 2026-11-23: Added Samsung (Tizen) support and brand auto-detect. Insignia Roku TVs covered by Roku support; Insignia Fire TV not yet.
- 2026-11-23: Added Fire TV (Insignia Fire TV Edition) with PIN pairing and a Swift TLS helper. Type-checked only, Swift unverified.
