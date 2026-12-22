# Couch Clicker: App Store listing

Everything App Store Connect asks for, drafted and ready to paste. Character
limits in brackets are Apple's.

No brand name appears in the name, subtitle, keywords, or promotional text.
Brand names appear only in the description, only as compatibility statements,
and always with the disclaimer at the end.

## Name [30]

```
Couch Clicker
```

(13 characters. If you want the extra search weight, `Couch Clicker: TV Remote`
is 24 characters and still brand-free. Pick one before you create the record,
because the name is awkward to change later.)

## Subtitle [30]

```
Your phone is the remote
```

(24 characters. Deliberately avoids the word "free": Apple's guideline 2.3.7
forbids price information in the name and subtitle.)

## Promotional text [170]

```
Lost the remote again? Couch Clicker turns your phone into one. Tap Find my TV, pair once, and get back to watching. No ads, no account, no subscription.
```

(151 characters. This one field can be changed any time without a new build.)

## Keywords [100, comma separated, no spaces]

```
remote,tv remote,universal remote,clicker,smart tv,streaming,wifi,controller,trackpad,dpad,couch
```

(96 characters. No brand names on purpose: third-party trademarks in the
keyword field are one of the most common metadata rejections.)

## Description [4000]

```
Couch Clicker turns your phone into a TV remote. It talks straight to your TV over your own Wi-Fi, so there is nothing to sign up for and nothing to pay for.

I lost my TV remote, found that the remote apps on offer wanted a subscription or a steep one-time fee, and built this instead. It is free and open source, with no ads, no accounts, and no subscriptions. Ever.

WHAT YOU GET

- A full button remote: a navigation ring with OK in the middle, Home, Back, Menu, play, pause, rewind, fast forward, volume and mute.
- A trackpad: swipe to move around, tap to select.
- A keyboard: type on your phone and the letters land in the TV's search box.
- Talk to type: tap the microphone, say it out loud, and the words are typed on the TV. It uses the speech recognition built into your iPhone, so there is no account and nothing to buy. It is optional, and the keyboard does the same job if you would rather not use it.
- One-tap setup: press Find my TV and the app looks for it on your Wi-Fi.
- It remembers your TV, so the next time you open it, it just connects.

MAKE IT YOURS

Tap Customize and the remote becomes yours. Pick one of the ready-made layouts, or choose My design and build your own: add the buttons you actually use, drop the ones you never touch, move them into the order you want, and set the accent colour. Your layout is saved on your phone.

WORKS WITH

Couch Clicker works with Fire TV streaming devices and with Fire TV Edition televisions, including Insignia models.

Volume is not available yet, and on-screen typing on Fire TV is still experimental, which applies to Talk to type as well since it types by the same route. Support for more TV brands is in progress, and this description will say so when it is ready, not before.

PRIVATE BY DESIGN

There is no server. Your phone sends each button press straight to your TV across your home network, and that is the whole trip. Couch Clicker has no account, collects nothing about you, and carries no analytics and no advertising. What it saves is which TV you picked and how you like the remote laid out, kept on your phone.

One honest exception, because you deserve to know before you tap it: Talk to type hands your voice to Apple's speech recognition, and Apple may transcribe it on their servers rather than on your iPhone. That audio goes to Apple, never to us, and only when you tap the microphone. If you would rather nothing left your phone, use the keyboard instead. The full privacy policy spells this out.

A WORD ON THE SPONSORED BUTTONS

A few buttons on the remote are marked Sponsored. They are plain words written into the app before it ships, the way a logo is printed on a physical remote. There is no ad network, no ad SDK, and nothing that watches you. Tapping one opens that sponsor's website in Safari, and nothing is counted or reported, because the app has no way to count anything.

OPEN SOURCE

The whole app is on GitHub. Read it, change it, or fix your own problem with it.

Couch Clicker is an independent app and is not affiliated with or endorsed by any TV maker. Fire TV and Insignia are trademarks of their respective owners. Use Couch Clicker only with televisions you own.
```

### Why this claims only Fire TV

The app also speaks the Roku and Samsung protocols, and `src/roku.ts` and
`src/samsung.ts` are in the shipped build. `documentation.md` records that
neither was ever tried against real hardware, so neither is claimed here.
Roku sets are common enough that a reviewer may well own one, and an app that
does nothing on the reviewer's TV is a guideline 2.1 rejection. Claiming less
than the app does is safe. Claiming more is not.

Once you have confirmed Roku or Samsung on a real set, add it back to WORKS
WITH, add the brand to the trademark line, and ship it as a metadata update.
No new build is needed for a description change.

## What's New in This Version

```
First release.
```

## URLs

- **Support URL**: `https://malevcode.github.io/couch-clicker/support.html`
- **Privacy Policy URL**: `https://malevcode.github.io/couch-clicker/privacy.html`
- **Marketing URL** (optional): `https://malevcode.github.io/couch-clicker/`

Both pages are in this repo under `docs/`. They go live once the repo is pushed
to GitHub and Pages is switched on (Settings > Pages > Source: Deploy from a
branch > `master` > `/docs`). Hosting on GitHub Pages is free for a public
repo, with no recurring cost. **Check both URLs load in a browser before you
submit**: a privacy policy URL that 404s is an automatic rejection.

## Category

- **Primary**: Utilities
- **Secondary**: Entertainment (optional, costs nothing to set)

## Age rating: 4+

Answer **None** / **No** to every content question. Couch Clicker has no
content of its own, no user-generated content, no in-app browser, no chat, no
gambling, no in-app purchases, and no location use.

Three worth thinking about rather than clicking through:

- *Unrestricted web access*: **No**. The question is about an in-app browser
  that can reach any site. Couch Clicker has none. A sponsor button hands one
  fixed, developer-set https address to Safari and the app is then out of the
  picture. That is an external link, not web access inside the app.
- *User-generated content*: **No**. The My design layout is a personal setting
  saved on the phone. Nothing is authored for anyone else, shared, or uploaded.
- *IDFA*: at submission App Store Connect asks whether the app uses the
  Advertising Identifier. **No.** There is no ad SDK, so there is nothing to
  declare, and App Tracking Transparency is deliberately not used.

**4+ is a commitment, not just an answer.** It binds the sponsor words you can
sell later: no alcohol, gambling, adult content, or anything that would push
the rating up. `docs/sponsor.html` states that to prospective sponsors so it
does not come as a surprise after money has changed hands.

## App Privacy

Voice typing changed this section. Read it rather than clicking through, because
there is one genuine judgement call in it.

### The answer to give

1. "Do you or your third-party partners collect data from this app?" **No.**
2. Leave **every** data type unchecked: contact info, health, financial info,
   location, sensitive info, contacts, user content, browsing history, search
   history, identifiers, purchases, usage data, diagnostics.
3. At submission, the Advertising Identifier (IDFA) question: **No.**

The resulting label reads **Data Not Collected**.

### Why that is still the right answer with voice typing in the app

Apple defines "collect" as transmitting data off the device in a way that lets
**you or your third-party partners** access it for longer than it takes to
service the request in real time. Measured against that definition:

- The developer never receives the audio or the transcript. There is no server,
  no analytics, and no logging, so there is nothing for the developer to access
  at any point.
- The app bundles no speech engine and no third-party recognition SDK. It calls
  Apple's own Speech framework. Apple here is the platform processing the
  request on the user's behalf, not a third-party partner of the developer.
- The audio is used for one thing, in real time: producing the text the user
  asked to type on their TV. It is not used for tracking, advertising,
  marketing, or anything unrelated to the feature the user tapped.
- Nothing about it is linked to an identity, because the app has no accounts and
  no identifiers.

So nothing is collected **by the developer**, which is what the questionnaire
asks about.

### The judgement call, stated plainly

This is not black and white, and it is worth knowing where the grey is. Audio
does leave the device and go to Apple. "Audio Data" is a real category in
Apple's questionnaire, under **User Content**. A reviewer who reads the
questionnaire strictly could take the view that an app whose feature sends voice
to a server should say so on the label, even when the server is Apple's.

The common practice across apps using SFSpeechRecognizer is to declare **Data
Not Collected**, and the definition above supports it. That is the recommended
answer and the one to go with.

**If you would rather be conservative**, or if Apple ever raises it, the
over-declaring answer costs very little and is easy to switch to:

1. "Do you or your third-party partners collect data from this app?" **Yes.**
2. Check **User Content > Audio Data**, and nothing else.
3. Purpose: **App Functionality** only. Not Analytics, not Product
   Personalization, not Advertising.
4. "Is this data linked to the user's identity?" **No.**
5. "Is this data used for tracking?" **No.**

That produces a label reading "Data Not Linked to You: Audio Data", with "Data
Used to Track You: None". It is a mild label and it will not cost downloads.
Switching between these two answers is a metadata change at any time and needs
no new build, so this is not a decision you are locked into.

### The way to remove the ambiguity entirely

`App.tsx` starts recognition without setting `requiresOnDeviceRecognition`,
which defaults to `false` (see
`node_modules/expo-speech-recognition/ios/SpeechRecognitionOptions.swift`). That
default is exactly why audio can go to Apple.

Setting it to `true` forces iOS to transcribe on the device, and then no audio
leaves the phone at all, the original "nothing ever leaves your network" claim
becomes true again, and the privacy question disappears. The trade-off is real:
on-device recognition is not supported on every device and language, so the
feature would need a fallback path, and accuracy is usually a little lower than
the server model. That is a code change and a decision, so it has been flagged
rather than made.

### Unchanged

The app still has no server, no analytics SDK, and no ad SDK. The only things
written anywhere are the chosen TV's address and pairing token and the user's
Customize preferences, stored in the app's own sandbox via AsyncStorage, which
Apple does not count as collection because they never leave the device.

## Export compliance

`ITSAppUsesNonExemptEncryption` is already set to `false` in `app.json`, so App
Store Connect will not ask. The app uses only HTTPS to talk to a TV on the
local network and implements no encryption of its own.

## Screenshots

`supportsTablet` is `false`, so **no iPad screenshots are needed**. Required
iPhone sizes, generated into `docs/screenshots/`:

| Display | Pixels (portrait) | Simulator used |
| --- | --- | --- |
| 6.9 inch | 1320 x 2868 | iPhone 17 Pro Max |
| 6.5 inch | 1242 x 2688 | iPhone 11 Pro Max |

Seven shots per size, in upload order:

| File | Shows |
| --- | --- |
| `01-connect.png` | The first screen, Find my TV, and the trademark disclaimer |
| `02-remote.png` | The Compact remote, symbols on every key, Sponsored row visible |
| `03-trackpad.png` | The trackpad |
| `04-keyboard.png` | Typing into the TV's search box from the phone |
| `05-customize.png` | The Customize panel: layouts and accent colours |
| `06-mydesign.png` | The My design builder, reordering and removing buttons |
| `07-classic.png` | The Classic layout, to show the layouts really differ |

Apple shows the first three most often, so the order matters: the remote itself
is second and the trackpad third.

No TV brand name and no manufacturer logo appears in any of them. That is why
the Customize chips read Compact, Classic and Simple rather than brand names.
The Sponsored label is plainly visible in `02-remote.png`, which is worth
keeping: it shows a reviewer that the ad slots are disclosed in the product
itself and not only in the review notes.

Apple requires the 6.9 inch set. The 6.5 inch set is optional on current App
Store Connect but cheap to provide, and it fills the listing out on older
devices.
