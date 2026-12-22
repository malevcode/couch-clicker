# App Review Information

Paste the block below into **App Review Information > Notes** in App Store
Connect. Leave **Sign-In Required** unchecked: there is no account and no login
anywhere in the app.

Fill in a real name, phone number, and email in the contact fields so the
reviewer can reach you.

## Notes (paste this)

```
WHAT THE APP DOES

Couch Clicker is a TV remote. It replaces the physical remote for a television
the user already owns, on the Wi-Fi network the user is already on. There is no
account, no login, no sign-up, and no server of ours anywhere.

Every network request the app itself makes goes to one device on the user's own
local network, the TV. The app has no backend and contacts no server of ours,
because there is none.

There is one feature that can result in data leaving the device, and we would
rather flag it here than have you find it: the optional "Tap and talk" button on
the Keyboard tab. It calls Apple's own speech recognition (SFSpeechRecognizer,
via the expo-speech-recognition module), which may transcribe the audio on
Apple's servers rather than on the device. Details under VOICE TYPING below.

HOW TO TEST IT (please read, a TV is needed)

The app needs a Fire TV device on the same Wi-Fi network as the test device:
either a Fire TV streaming stick or box, or a Fire TV Edition television,
including the Insignia models. Without one, "Find my TV" will correctly report
that it found nothing, and there is nothing further to see, because there is no
TV for the app to control. This is the app working as intended, not a failure.

With a Fire TV on the same network:
1. Open the app and tap "Find my TV". Allow the local network prompt.
2. Tap the TV in the list that appears.
3. The TV displays a PIN. Type it into the app once. This pairs them for good.
4. The remote appears. Buttons, the Trackpad tab, and the Keyboard tab all
   drive the TV live. The Keyboard tab also has a "Tap and talk" button that
   dictates into the TV's search box; it will ask for microphone and speech
   recognition permission the first time.
5. Tap "Customize" in the top right to switch layouts, pick an accent colour,
   or choose "My design" and build a remote button by button. This needs no TV
   and can be explored even if no TV is available.

The app also contains code for Roku and Samsung sets, and the interface will
name them if it finds one, but neither is claimed in the App Store description
because neither has been confirmed on real hardware yet.

If you cannot put a Fire TV on the review network, a screen recording of the
full flow working against a real one is here:

  <PASTE SCREEN RECORDING LINK HERE>

WHY THE APP ASKS FOR LOCAL NETWORK PERMISSION

This is the core of the app and it cannot work without it. To find the TV, the
app asks iOS for the phone's own IP address, then sends a short request to each
address on that same subnet to see which one answers like a TV. To press a
button, it sends one request to the TV's address. iOS requires
NSLocalNetworkUsageDescription for both. The usage string shown to the user is:

  "Couch Clicker looks for your TV on your Wi-Fi network and sends it remote
  control commands. Nothing is sent outside your network."

VOICE TYPING, AND THE ONE WAY DATA CAN LEAVE THE DEVICE

The Keyboard tab has a button reading "Tap and talk". It records one spoken
phrase, turns it into text, and sends that text to the TV as keystrokes. This is
the only part of the app that can involve anything beyond the local network, so
here is exactly what it does.

- The app does no speech recognition of its own and bundles no recognition
  engine. It calls Apple's Speech framework through the expo-speech-recognition
  module. The call site is the toggleMic function in App.tsx.
- We do not set requiresOnDeviceRecognition, so it takes the framework default
  of false. That means iOS may send the audio to Apple's servers to transcribe
  it, and on many devices and languages it does. We are not claiming this is
  on-device only, because it is not.
- Apple's handling of that audio is covered by Apple's privacy policy. The app
  receives only the resulting transcript back from the framework.
- Both usage strings are declared and shown to the user:
  NSMicrophoneUsageDescription is "Couch Clicker listens when you tap Talk to
  type, so it can type what you say on your TV." and
  NSSpeechRecognitionUsageDescription is "Couch Clicker turns your speech into
  text to type on your TV."
- The microphone is off until the user taps the button, and recognition is
  started with continuous: false, so it stops after a single phrase. There is no
  background listening and no always-on microphone.
- The feature is entirely optional. The text field directly below it does the
  same job from the keyboard, and the rest of the app does not touch the
  microphone.
- Neither the audio nor the transcript is sent to the developer, logged, or
  stored. The app has no server and no analytics. The transcript is shown on
  screen, sent to the TV on the local network, and held only in component state
  until the screen is left.
- The privacy policy at
  https://malevcode.github.io/couch-clicker/privacy.html has a section headed
  "Talk to type, and what Apple does with your voice" that tells users the same
  thing in plain language.

ABOUT THE SELF-SIGNED CERTIFICATE HELPER

Fire TV devices serve their local remote-control API over HTTPS using a
self-signed certificate, which iOS refuses by default. The app contains a small
native module (modules/trust-http, TrustHttpModule.swift, about 60 lines) that
accepts that certificate so the app can talk to the TV.

It is deliberately narrow, and we want to be upfront about exactly how narrow:

- Every request is checked before it is sent. If the host is not a private
  RFC 1918 address (192.168.x.x, 10.x.x.x, or 172.16.x.x through 172.31.x.x),
  the call is rejected outright and no connection is made.
- The certificate challenge handler applies the same check again. For any host
  that is not one of those private ranges, it falls through to
  performDefaultHandling, so normal iOS certificate validation applies
  unchanged.
- The module therefore cannot be used to reach any public internet host, and it
  weakens nothing outside the user's own home network.
- It is used only for Fire TV. The other TV protocols in the app are reached
  over plain local HTTP and a local WebSocket, both covered by
  NSAllowsLocalNetworking.

The full source is public: https://github.com/malevcode/couch-clicker

ABOUT THE SPONSORED BUTTONS

Sponsor buttons are static labeled placeholders set by the developer, with no
ad network or data collection.

In more detail, since this is the part most likely to raise a question:

- They are plain strings in source, in src/sponsors.ts, compiled into the app.
  There is no ad network, no ad SDK, no ad server, and no remote configuration.
  What ships is what you see, and it cannot change without a new build.
- Every one of them sits under a visible "Sponsored" label in the interface.
- No slot is sold yet, so each currently reads Advertise, Here, Your or Brand,
  and each opens the developer's own page explaining how to buy a slot:
  https://malevcode.github.io/couch-clicker/sponsor.html
- Tapping one calls Linking.openURL, which hands the address to Safari. The app
  takes no other action: no click is counted, no identifier is attached, no
  request is made, and nothing is reported to anyone. The app has no analytics
  of any kind, so it could not count a tap even if it wanted to.
- The code only opens addresses beginning with https, so a sponsor entry cannot
  turn a button into a different kind of link.
- There is no Advertising Identifier (IDFA) and no App Tracking Transparency
  prompt, because there is nothing to track.

PRIVACY

The developer collects nothing. The only data the app writes is the chosen TV's
address and pairing token, plus the user's Customize preferences, all kept in
the app's own sandbox on the device via AsyncStorage so the app can reconnect
and look the way the user left it. None of that leaves the phone. There is no
analytics SDK and no advertising SDK in the build.

The single exception is voice typing, described above: when the user taps "Tap
and talk", Apple's speech recognition may send that audio to Apple. The
developer never receives it, and it is not used for tracking, advertising, or
any purpose other than producing the text the user asked to type on their TV.

TRADEMARKS

Couch Clicker is an independent app and is not affiliated with or endorsed by
any TV maker. Brand names appear in the description and in the app only to tell
the user which televisions the app works with. The same disclaimer is shown on
the app's first screen and in the App Store description.
```

## The screen recording

Apple's reviewer very likely will not have a Fire TV on the review network, so
the recording is the single most useful thing in this submission. This is the one part nobody but you can produce, because it needs
your actual TV.

Record it on your iPhone (Settings > Control Center > add Screen Recording,
then swipe down and tap the record button), about 30 to 60 seconds:

1. Start on the app's first screen.
2. Tap "Find my TV" and let the TV appear in the list.
3. Tap the TV, then pair with the PIN it shows.
4. Press a few buttons with the TV visible in frame, so the reviewer can see
   the TV actually responding. Filming the phone and the TV together with a
   second camera works even better than a screen recording here.
5. Open the Trackpad tab and swipe. Open the Keyboard tab and type.

Upload it somewhere that needs no login to view, then paste the link over
`<PASTE SCREEN RECORDING LINK HERE>` above. A reviewer who cannot open the link
is the same as no link at all, so avoid anything that asks them to sign in.
