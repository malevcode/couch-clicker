#!/bin/bash
# Build a signed Release archive of Couch Clicker and upload it to App Store
# Connect, using an App Store Connect API key. No paid build service, no
# recurring cost: everything here runs locally with Xcode's own tools.
#
# One-time setup:
#   1. In App Store Connect: Users and Access > Integrations > App Store
#      Connect API > generate a Team Key with the "App Manager" role.
#   2. Save the downloaded AuthKey_<KEYID>.p8 to
#        ~/.appstoreconnect/private_keys/AuthKey_<KEYID>.p8
#      (altool and xcodebuild both look there).
#   3. Put the key id and issuer id in scripts/asc.env:
#        ASC_KEY_ID=XXXXXXXXXX
#        ASC_ISSUER_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
#
# Usage:
#   scripts/ios-release.sh              bump build number, archive, export, upload
#   scripts/ios-release.sh --no-upload  stop after exporting the .ipa
#   scripts/ios-release.sh --no-bump    reuse the current build number
#   scripts/ios-release.sh --upload-only  upload the .ipa already in build/export
#
# First time through, the App Store Connect app record does not exist yet, and
# an upload with no record to land in fails. So the first run is two steps:
#   scripts/ios-release.sh --no-upload   (this also registers the bundle id and
#                                         creates the distribution certificate)
#   ... create the app record in App Store Connect ...
#   scripts/ios-release.sh --upload-only --no-bump
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"

TEAM_ID="ZHBNS6MM75"
SCHEME="CouchClicker"
WORKSPACE="ios/CouchClicker.xcworkspace"
ARCHIVE="$ROOT/build/CouchClicker.xcarchive"
EXPORT_DIR="$ROOT/build/export"

DO_UPLOAD=1
DO_BUMP=1
DO_BUILD=1
for arg in "$@"; do
  case "$arg" in
    --no-upload)   DO_UPLOAD=0 ;;
    --no-bump)     DO_BUMP=0 ;;
    --upload-only) DO_BUILD=0; DO_BUMP=0 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

# Load the API key ids, if present. Environment variables win.
if [ -f scripts/asc.env ]; then
  set -a; . scripts/asc.env; set +a
fi

# expo prebuild regenerates ios/ without a team, so put it back every time.
PBX="ios/$SCHEME.xcodeproj/project.pbxproj"
if [ -f "$PBX" ] && ! grep -q DEVELOPMENT_TEAM "$PBX"; then
  python3 - "$PBX" "$TEAM_ID" <<'PY'
import io, sys
path, team = sys.argv[1], sys.argv[2]
s = io.open(path, encoding='utf-8').read()
anchor = 'CODE_SIGN_ENTITLEMENTS = CouchClicker/CouchClicker.entitlements;'
s = s.replace(anchor, anchor + '\n\t\t\t\tCODE_SIGN_STYLE = Automatic;\n\t\t\t\tDEVELOPMENT_TEAM = ' + team + ';')
io.open(path, 'w', encoding='utf-8').write(s)
PY
  echo "==> restored DEVELOPMENT_TEAM in $PBX"
fi

if [ "$DO_BUMP" = 1 ]; then
  BUILD=$(scripts/bump-build.sh)
  echo "==> build number bumped to $BUILD"
else
  BUILD=$(plutil -extract CFBundleVersion raw ios/CouchClicker/Info.plist)
  echo "==> reusing build number $BUILD"
fi
VERSION=$(plutil -extract CFBundleShortVersionString raw ios/CouchClicker/Info.plist)
echo "==> archiving Couch Clicker $VERSION ($BUILD)"

# Let xcodebuild create the distribution certificate and App Store provisioning
# profile on its own when an API key is available.
AUTH=()
if [ -n "${ASC_KEY_ID:-}" ] && [ -n "${ASC_ISSUER_ID:-}" ]; then
  P8="$HOME/.appstoreconnect/private_keys/AuthKey_${ASC_KEY_ID}.p8"
  if [ ! -f "$P8" ]; then
    echo "API key not found at $P8" >&2
    exit 1
  fi
  AUTH=(-authenticationKeyPath "$P8"
        -authenticationKeyID "$ASC_KEY_ID"
        -authenticationKeyIssuerID "$ASC_ISSUER_ID")
else
  echo "!! ASC_KEY_ID / ASC_ISSUER_ID not set (see the header of this script)."
  echo "!! Falling back to whatever signing assets are already on this Mac."
fi

if [ "$DO_BUILD" = 1 ]; then
rm -rf "$ARCHIVE" "$EXPORT_DIR"

xcodebuild archive \
  -workspace "$WORKSPACE" \
  -scheme "$SCHEME" \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE" \
  -allowProvisioningUpdates \
  "${AUTH[@]+"${AUTH[@]}"}" \
  DEVELOPMENT_TEAM="$TEAM_ID" \
  | tail -40

echo "==> exporting .ipa"
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE" \
  -exportPath "$EXPORT_DIR" \
  -exportOptionsPlist scripts/ExportOptions.plist \
  -allowProvisioningUpdates \
  "${AUTH[@]+"${AUTH[@]}"}" \
  | tail -20

fi

IPA=$(ls "$EXPORT_DIR"/*.ipa | head -1)
echo "==> using $IPA"

if [ "$DO_UPLOAD" = 0 ]; then
  echo "==> --no-upload, stopping here"
  exit 0
fi

if [ -z "${ASC_KEY_ID:-}" ] || [ -z "${ASC_ISSUER_ID:-}" ]; then
  echo "==> no API key, so not uploading."
  echo "==> upload by hand with: Xcode > Window > Organizer > Distribute App"
  exit 0
fi

echo "==> validating with App Store Connect"
xcrun altool --validate-app -f "$IPA" -t ios \
  --apiKey "$ASC_KEY_ID" --apiIssuer "$ASC_ISSUER_ID"

echo "==> uploading to App Store Connect"
xcrun altool --upload-app -f "$IPA" -t ios \
  --apiKey "$ASC_KEY_ID" --apiIssuer "$ASC_ISSUER_ID"

echo "==> uploaded Couch Clicker $VERSION ($BUILD)."
echo "==> it shows up in TestFlight after Apple finishes processing it."
