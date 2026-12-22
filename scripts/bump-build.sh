#!/bin/bash
# Bumps the iOS build number in app.json and keeps the generated
# ios/CouchClicker/Info.plist in step, so an archive never collides with a
# build number App Store Connect has already seen.
set -euo pipefail
cd "$(dirname "$0")/.."

NEXT=$(node -e '
const fs = require("fs");
const p = "app.json";
const j = JSON.parse(fs.readFileSync(p, "utf8"));
j.expo.ios = j.expo.ios || {};
const next = String(Number(j.expo.ios.buildNumber || "0") + 1);
j.expo.ios.buildNumber = next;
fs.writeFileSync(p, JSON.stringify(j, null, 2) + "\n");
process.stdout.write(next);
')

if [ -f ios/CouchClicker/Info.plist ]; then
  plutil -replace CFBundleVersion -string "$NEXT" ios/CouchClicker/Info.plist
fi

echo "$NEXT"
