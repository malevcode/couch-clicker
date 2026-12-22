# Shipping Couch Clicker: TestFlight, then the App Store

Ordered. Everything marked **DONE** is already finished in this repo.
Everything marked **YOU** needs your Apple login and cannot be done for you.

Reused from the SetBuild submission (`~/setbuilder/SUBMIT_CHECKLIST.md`), with
one deliberate change: SetBuild was archived and uploaded by hand through the
Xcode Organizer, and this one is scripted with `scripts/ios-release.sh` so the
build number bumps itself and the upload needs no clicking.

## No new recurring costs

Nothing here adds a charge:

- Archiving and uploading use Xcode's own `xcodebuild` and `xcrun altool`,
  already on this Mac. No EAS plan, no paid build service.
- The privacy and support pages are static HTML on GitHub Pages, free for a
  public repo.
- App Store Connect API keys are free and unlimited.

The only cost is the Apple Developer Program membership at $99 a year, which
you already pay (team `ZHBNS6MM75`, the same one SetBuild ships under). This
adds nothing to it.

## 1. Preflight. DONE

- App name `Couch Clicker`, bundle id `com.adammalev.couchclicker`, version
  `1.0.0`, build `1`, all set in `app.json`.
- Icon is a real 1024x1024 PNG with no alpha channel (verified with `sips`).
- Launch screen is the generated `SplashScreen.storyboard`.
- `NSLocalNetworkUsageDescription` reworded to name the purpose plainly:
  "Couch Clicker looks for your TV on your Wi-Fi network and sends it remote
  control commands. Nothing is sent outside your network."
- `ITSAppUsesNonExemptEncryption` set to `false`.
- `supportsTablet` turned off. The app is portrait-only and has never been
  tested on an iPad, and claiming iPad support would both invite a layout
  rejection and force you to produce iPad screenshots.
- A Release build was compiled, signed with team `ZHBNS6MM75`, and installed on
  Adam's iPhone.

Four defects were found reading the code this round and fixed, because each one
would have been visible to a reviewer:

- **Customize could never be opened.** `setCustom` was declared in `App.tsx`
  and never called, so the panel was dead code. There is now a Customize
  button in the header. Without this, a headline feature was unreachable and
  unscreenshottable.
- **"Log out" implied an account.** There is no account. It said Log out where
  it meant Change TV, which is the kind of thing that gets a submission sent
  back asking for demo credentials. It now reads Change TV.
- **Sponsor buttons went nowhere.** Covered in section 2b below.
- **The trademark disclaimer had been dropped** from the first screen in a
  rewrite of `App.tsx`. It is back.

## 2. Review risks. DONE

- No brand name appears in the app name, the subtitle, the keywords, or the
  promotional text. See `docs/app-store-listing.md`.
- Brand names appear in the description only as compatibility statements, under
  a "WORKS WITH" heading, followed by the disclaimer.
- In-app text keeps the brand names that identify which TV was found, because
  the user needs to know, and the first screen now carries the disclaimer:
  "Couch Clicker is an independent app and is not affiliated with or endorsed
  by any TV maker. Brand names are used only to say which TVs it works with."
- **The Customize layout chips were renamed** from Fire TV, Roku and Samsung to
  **Compact**, **Classic** and **Simple**. That screen appears in the
  screenshots, and you asked for no brand names there. Nothing else about the
  layouts changed.
- **The layouts and colours are original.** The arrangement is the generic one
  every remote shares, a navigation ring with OK in the middle, back and home
  under it, then media keys and volume. No manufacturer's proportions, button
  shapes, colour scheme, or logo is reproduced. The palette is the app's own
  orange and greys, and the user can change the accent anyway.
- **The icon** is the app's own artwork and carries no manufacturer's mark.

## 2b. Ads compliance. DONE

- **No ad SDK, no analytics, no identifiers.** Checked, not assumed: the only
  dependencies are `expo`, `expo-dev-client`, `expo-network`, `expo-status-bar`,
  `@expo/vector-icons` and `async-storage`. A scan of `node_modules` for
  admob, firebase, facebook, segment, amplitude, mixpanel, sentry, appsflyer,
  adjust, branch and onesignal returns nothing. There is no
  `NSUserTrackingUsageDescription`, no AppTrackingTransparency, and no
  `advertisingIdentifier` anywhere in the native project.
- **No App Tracking Transparency prompt**, deliberately. There is nothing to
  track, so asking would be both pointless and a rejection risk in itself.
- **Every sponsor slot sits under a visible "Sponsored" label.** The label is
  rendered by `SponsorRow` and `Wordmark` in `src/Layouts.tsx` and is not
  conditional, so it cannot be switched off from `src/sponsors.ts`. A sponsor
  can buy the word, the colour and the link, and cannot buy the label.
- **Sponsor taps open Safari and nothing else happens.** `openSponsor` in
  `src/Layouts.tsx` calls `Linking.openURL`, which hands the address to Safari.
  No click is counted, no identifier is attached, nothing is reported. The app
  has no analytics, so it could not count a tap if it tried.
- **https only.** `openSponsor` refuses anything that does not start with
  `https://`, so a mistake in `src/sponsors.ts` cannot turn a button into some
  other kind of link.
- **Sponsor words suit 4+**, which is the rating you chose. `docs/sponsor.html`
  states that constraint to prospective sponsors in writing.

### The placeholder problem, and what was done about it

The slots read Advertise, Here, Your, Brand and Sponsor, and none of them had
a `url`, so tapping one did nothing at all. Apple's guideline 2.1 names
placeholder content as a rejection reason, and an ad slot reading "Advertise
Here / Your Brand" that does nothing when tapped is close to the textbook
example of it. In my judgement that was the single most likely cause of a
rejection in this submission.

Every slot now points at `docs/sponsor.html`, a real page explaining how to buy
one. The buttons are functional, the words stay honest about being unsold, and
nothing pretends to be a sponsor who does not exist. When you sell a slot,
change the word, the colour and the `url` in `src/sponsors.ts` and ship a new
build.

## 3. Privacy pages. DONE in repo, hosting is YOU

`docs/privacy.html`, `docs/support.html`, and `docs/index.html` are written.

**YOU:** the repo's git remote is still the placeholder
`https://github.com/YOURNAME/couch-clicker.git`, so nothing is published yet.

1. Create a public repo on GitHub, for example `malevcode/couch-clicker`.
2. `git remote set-url origin https://github.com/malevcode/couch-clicker.git`
3. `git add -A && git commit && git push -u origin master`
4. On GitHub: Settings > Pages > Source: **Deploy from a branch**, branch
   `master`, folder `/docs`. Save.
5. Wait a minute, then confirm both of these load in a browser (the contact
   address on both pages is `bookings@comediq.com`):
   - `https://malevcode.github.io/couch-clicker/privacy.html`
   - `https://malevcode.github.io/couch-clicker/support.html`

Also open `https://malevcode.github.io/couch-clicker/sponsor.html`.

**Do step 3 before you submit, not after.** Three things in the shipped build
point at that site and all of them break if it is not live:

- the Privacy Policy URL, and a 404 there is an automatic rejection
- the Support URL
- **every sponsor button in the app.** They are compiled to point at
  `sponsor.html`. If Pages is not switched on, a reviewer tapping a Sponsored
  button lands on a 404, which is a worse version of the placeholder problem
  those links were added to solve.

So: push, enable Pages, open all three URLs in a browser, and only then
submit.

## 4. The signed build. DONE

`build/export/CouchClicker.ipa` already exists, 12.8 MB, Couch Clicker 1.0.0 (2).
It is signed by **Apple Distribution: Adam Malev (ZHBNS6MM75)** and carries an
App Store provisioning profile with no provisioned devices, which is what the
store requires. `xcodebuild` registered the bundle id and produced the
distribution signature through the Apple ID session already in Xcode, using
Apple's cloud-managed signing, so no certificate had to be created in your
keychain by hand.

Verified on the built artifact, not assumed:

- `CFBundleIdentifier` `com.adammalev.couchclicker`
- `CFBundleShortVersionString` `1.0.0`, `CFBundleVersion` `2`
- `ITSAppUsesNonExemptEncryption` false
- `NSLocalNetworkUsageDescription` present and intact in Release. Worth
  calling out: expo-dev-client adds a "Strip Local Network Keys for Release"
  build phase that removes these keys from release builds. It leaves ours
  alone because `app.json` declares them explicitly, and that was checked in
  the shipped binary rather than taken on trust.
- `AppIcon` and `SplashScreen.storyboardc` both present
- The Ionicons font is bundled at
  `assets/node_modules/@expo/vector-icons/.../Ionicons.ttf`, so the button
  symbols render from the app itself and fetch nothing at runtime
- The binary contains no `advertisingIdentifier` and no `ATTrackingManager`
  symbol, checked with `strings`

To rebuild it later: `scripts/ios-release.sh --no-upload`.

## 5. App Store Connect API key. YOU, for the upload

The archive is done, so this is now only about uploading without clicking.

**If Xcode's Apple ID session ever expires**, signing stops working too, and
you fix that by opening Xcode > Settings > Accounts and signing in again.
The API key is the durable alternative.

1. Sign in at [appstoreconnect.apple.com](https://appstoreconnect.apple.com).
2. **Users and Access > Integrations > App Store Connect API > Team Keys**.
3. Click **+**. Name it something like `couch-clicker-ci`. Set **Access** to
   **Admin**.
   - **App Manager** is enough for uploading, which is all you need right now.
     Pick **Admin** if you want the key to be able to regenerate signing
     assets later without Xcode's session, which is the situation you would
     be in on a new Mac or after the session expires.
4. Click **Generate**, then **Download**. You get `AuthKey_XXXXXXXXXX.p8`.
   **Apple lets you download it once.** If you lose it, revoke and start over.
5. Note the **Key ID** (next to the key) and the **Issuer ID** (at the top of
   the page).
6. Put them where the script expects:

```bash
mkdir -p ~/.appstoreconnect/private_keys
mv ~/Downloads/AuthKey_XXXXXXXXXX.p8 ~/.appstoreconnect/private_keys/
cd ~/couch-clicker-tv-remote-replacement/tv-remote
cat > scripts/asc.env <<'EOF'
ASC_KEY_ID=XXXXXXXXXX
ASC_ISSUER_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
EOF
```

`scripts/asc.env` is gitignored, so the ids never get committed. The `.p8`
lives outside the repo.

### If you would rather not make an API key

Open `ios/CouchClicker.xcworkspace` in Xcode, choose **Any iOS Device
(arm64)** as the destination, then **Product > Archive**, and from the
Organizer **Distribute App > App Store Connect > Upload**. That is the SetBuild
path, and the archive from step 4 is already in the Organizer, so you can go
straight to Distribute. It works fine, but you repeat the clicking on every
build and you have to bump the build number yourself first with
`scripts/bump-build.sh`.

## 6. Create the app record. YOU

Do this before uploading: an upload with no app record to land in is rejected.

1. App Store Connect > **Apps** > **+** > **New App**.
2. Platform **iOS**. Name **Couch Clicker**. Primary language **English (U.S.)**.
3. Bundle ID: pick `com.adammalev.couchclicker` from the dropdown. It is
   already there, because the archive in step 4 registered it.
4. SKU: `couch-clicker-ios-1`.
5. User Access: **Full Access**. Click **Create**.

If Apple says the name is taken, `Couch Clicker: TV Remote` is the fallback
already drafted in `docs/app-store-listing.md`.

## 7. Upload the build. YOU run one command

```bash
cd ~/couch-clicker-tv-remote-replacement/tv-remote
scripts/ios-release.sh --upload-only
```

That validates and uploads the `.ipa` that already exists, build 2, without
rebuilding anything. Apple then takes anywhere from a few minutes to
about an hour to process it, and emails you when it is ready. Until then the
build shows "Processing" in TestFlight.

Every later build is just `scripts/ios-release.sh`, which bumps, archives, and
uploads in one go.

## 8. TestFlight. YOU

1. App Store Connect > your app > **TestFlight**.
2. Fill in **Test Information** if it asks. Internal testing does not need
   Beta App Review.
3. **Internal Testing > +** next to Testers, create a group called `Me`, and
   add yourself (`adammalev@gmail.com`). You are the Account Holder, so you are
   already on the team and need no invitation approval.
4. Pick build `1.0.0 (2)` for that group once it finishes processing.

### Installing it on your iPhone

1. Install **TestFlight** from the App Store if it is not already there.
2. Open the email Apple sends, or just open TestFlight and sign in with
   `adammalev@gmail.com`.
3. Couch Clicker is listed. Tap **Install**.
4. Open it, tap **Find my TV**, and allow the local network prompt.

The TestFlight build and the build already sideloaded on your phone have the
same bundle id, so TestFlight will replace it. That is fine and expected.

## 9. Listing, privacy answers, age rating. YOU

All the text is drafted in `docs/app-store-listing.md`. Paste it in:

- Name, Subtitle, Promotional text, Description, Keywords
- Support URL and Privacy Policy URL from step 3
- Category: **Utilities** primary, **Entertainment** secondary
- **App Privacy**: "Do you collect data?" **No**, then **Data Not Collected**,
  every data type left unchecked. The sponsor buttons change nothing here:
  there is no ad SDK. Voice typing does need a moment's thought, because audio
  can go to Apple: the reasoning, and the conservative alternative answer, are
  in the **App Privacy** section of `docs/app-store-listing.md`. Read that
  before you fill this in.
- **Age Rating**: **None** to everything, which gives **4+**. Say **No** to
  the Advertising Identifier (IDFA) question at submission.
- **Content rights**: the app contains no third-party content. The sponsor
  words are the developer's own placeholder text until a slot is sold.
- Screenshots: upload the seven in `docs/screenshots/6.9-inch/` in filename
  order. The seven in `docs/screenshots/6.5-inch/` are optional. Both sets are
  generated at exactly the pixel sizes Apple requires, show the app connected
  and driving a TV, show the Customize panel and the My design builder, and
  contain no TV brand name or manufacturer logo. `docs/app-store-listing.md`
  has a table of what each one shows.

## 10. Review notes, then submit. YOU

1. Paste the notes block from `docs/app-review-notes.md` into **App Review
   Information > Notes**. Leave **Sign-In Required** unchecked.
2. **Record the screen recording first** and paste its link into the notes
   where the placeholder says so. This is the single highest-value thing in the
   submission, because the reviewer almost certainly has no Fire TV, Roku, or
   Samsung TV on the review network, and an app they cannot make do anything is
   an app they reject. Details are at the bottom of
   `docs/app-review-notes.md`.
3. Fill in contact name, phone, and email.
4. **Add for Review**, then **Submit for Review**. Typically 1 to 3 days.

## Before you submit: test on the real Fire TV

This matters more than usual here. `documentation.md` records that the Swift
TLS helper had never been compiled and that none of the TV code had been tried
against real hardware. It compiles now and it is in the Release build sitting
on your phone, but compiling is not working.

You chose to claim only Fire TV in the listing, so Fire TV is what has to hold
up. On your own set, with the Release build already installed:

- Tap **Find my TV** and confirm the TV is found.
- Pair with the PIN the TV shows.
- Press every button on the Remote tab and watch the TV react.
- Swipe and tap on the Trackpad tab.
- Force-quit, reopen, and confirm it reconnects on its own.
- Check the uncommitted power-toggle change in `src/firetv.ts` actually sleeps
  and wakes the set.

Two things the description already admits, so they are not blockers: volume and
on-screen typing do not work on Fire TV. The Keyboard tab says so in the app.

If a button does not work, cut the claim rather than ship something a reviewer
can disprove in a minute. Roku and Samsung stay out of the listing until you
have a set to try them on; adding them later is a metadata change and needs no
new build.
