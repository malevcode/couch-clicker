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
account, no login, no sign-up, and no server of ours anywhere. The app makes no
requests to the internet at all: every request it sends goes to one device on
the user's own local network, the TV.

The app does use the microphone, for optional voice typing on the Keyboard tab.
That runs entirely on the device and sends no audio anywhere, which is enforced
in code rather than left to chance. Details under VOICE TYPING below, since the
permission prompt will otherwise raise the question.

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

VOICE TYPING IS ON-DEVICE ONLY

The Keyboard tab has a button reading "Tap and talk". It listens for one spoken
phrase, turns it into text on the device, and sends that text to the TV as
keystrokes. It is the reason the app declares microphone and speech recognition
usage, so here is precisely how it works.

- The app calls Apple's Speech framework (through expo-speech-recognition) and
  sets requiresOnDeviceRecognition to true. SFSpeechRecognizer therefore
  transcribes on the device and performs no network request. The call site is
  the toggleMic function in App.tsx.
- If the device cannot do on-device recognition for the requested locale, the
  recognizer refuses before any audio is captured, and the app shows this
  message: "This iPhone cannot turn speech into text on its own for English,
  and Couch Clicker will not send your voice anywhere else. Type it with the
  keyboard below instead."
- There is deliberately no fallback to network-based recognition. The app would
  rather turn the feature off than send a user's voice off the device. This is
  a one-line decision in App.tsx and it is commented as such, so it is easy to
  verify in the public source.
- No audio is recorded to a file, stored, or transmitted. The resulting text is
  displayed, sent to the TV over the local network, and held in component state
  only until the user leaves the screen.
- The microphone is off until the user taps the button, and recognition starts
  with continuous: false, so it stops after a single phrase. There is no
  background listening.
- The feature is optional. The text field directly below it does the same job
  from the keyboard.
- Both usage strings are declared and shown to the user:
  NSMicrophoneUsageDescription is "Couch Clicker listens when you tap Talk to
  type, so it can type what you say on your TV." and
  NSSpeechRecognitionUsageDescription is "Couch Clicker turns your speech into
  text to type on your TV."
- There is no AppTrackingTransparency prompt and no advertising identifier, and
  voice typing does not change that.

ABOUT THE WHY THERE IS A PHOTO LIBRARY PURPOSE STRING

Info.plist declares NSPhotoLibraryUsageDescription, and the app never asks for
photos, so we would rather explain it here than have it look like a leftover.

Build 4 was rejected during processing with ITMS-90683, which requires that
string because something in the binary references the photo library API. The
reference comes from React Native's own prebuilt core (React-Core-prebuilt),
not from any code in this app. Apple's own message says the string is required
even when the app does not use the API. We added it rather than ship a binary
that cannot be processed.

The string says so plainly, so that if iOS ever did show it the user would not
be misled: "Couch Clicker does not use your photo library. This notice is
required because a framework the app is built with contains photo library code
that Couch Clicker never calls."

Couch Clicker has no photo picker, no camera, no image upload, and no code path
that reads the photo library.

SELF-SIGNED CERTIFICATE HELPER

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

Nothing is collected. The only data the app writes is the chosen TV's address
and pairing token, plus the user's Customize preferences, kept in the app's own
sandbox on the device via AsyncStorage so the app can reconnect and look the way
the user left it. That never leaves the phone. Voice typing is on-device only
and transmits nothing, as described above. There is no analytics SDK and no
advertising SDK in the build.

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
