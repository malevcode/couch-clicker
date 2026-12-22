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
- Talk to type: tap the microphone, say it out loud, and the words are typed on the TV. Your voice is turned into text on your iPhone itself and the audio never leaves the phone. It is optional, and the keyboard does the same job if you would rather not use it.
- One-tap setup: press Find my TV and the app looks for it on your Wi-Fi.
- It remembers your TV, so the next time you open it, it just connects.

MAKE IT YOURS

Tap Customize and the remote becomes yours. Pick one of the ready-made layouts, or choose My design and build your own: add the buttons you actually use, drop the ones you never touch, move them into the order you want, and set the accent colour. Your layout is saved on your phone.

WORKS WITH

Couch Clicker works with Fire TV streaming devices and with Fire TV Edition televisions, including Insignia models.

Volume is not available yet, and on-screen typing on Fire TV is still experimental, which applies to Talk to type as well since it types by the same route. Support for more TV brands is in progress, and this description will say so when it is ready, not before.

PRIVATE BY DESIGN

There is no server. Your phone sends each button press straight to your TV across your home network, and that is the whole trip. Couch Clicker collects nothing, sends nothing off your phone, and carries no analytics and no advertising. What it saves is which TV you picked and how you like the remote laid out, kept on your phone.

That includes Talk to type. Your voice is turned into text on the iPhone itself, and the audio is never sent to us, to Apple, or to anyone else. If a phone cannot do that on its own, the app says so and asks you to use the keyboard rather than quietly sending your voice over the internet instead.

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

## App Privacy: Data Not Collected

1. "Do you or your third-party partners collect data from this app?" **No.**
2. That is the whole questionnaire. Leave **every** data type unchecked:
   contact info, health, financial info, location, sensitive info, contacts,
   user content, browsing history, search history, identifiers, purchases,
   usage data, diagnostics.
3. At submission, the Advertising Identifier (IDFA) question: **No.**

This is accurate for the shipped build. The app has no server, no analytics SDK,
and no ad SDK. The only things written anywhere are the chosen TV's address and
pairing token and the user's Customize preferences, stored in the app's own
sandbox on the phone via AsyncStorage, which Apple does not count as collection
because they never leave the device.

### Why voice typing does not change this answer

Audio Data under User Content would have to be declared if the app sent voice
off the device. It does not. `App.tsx` starts recognition with
`requiresOnDeviceRecognition: true`, so iOS transcribes on the phone and makes
no network request, and when a device cannot do that the app shows a message
asking the user to type instead rather than falling back to network
recognition. Nothing is transmitted, so nothing is collected, and the
questionnaire stays a straight **No**.

Keep that flag in mind if voice typing is ever touched again. Dropping it would
silently send user audio to Apple and would make this section, the privacy
policy, and the App Review notes all untrue at once.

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
