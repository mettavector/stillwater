#!/bin/bash
set -eu
cd "$(dirname "$0")"
APP="$PWD/build/Stillwater.app"
RES="$APP/Contents/Resources"
mkdir -p "$APP/Contents/MacOS" "$RES" build/AppIcon.iconset
cp index.html browser.js manifest.webmanifest icon-*.png ui.js leaves.js timer.js landscape.js stream.js water-mixes.js shuffle.js "$RES/"
rm -f "$RES/brook.wav"
node sounds.cjs "$RES"
swift icon.swift build/icon.png
for n in 16 32 128 256 512; do
 sips -z "$n" "$n" build/icon.png --out "build/AppIcon.iconset/icon_${n}x${n}.png" >/dev/null
 sips -z "$((n*2))" "$((n*2))" build/icon.png --out "build/AppIcon.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns build/AppIcon.iconset -o "$RES/AppIcon.icns"
cat > "$APP/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>Stillwater</string>
<key>CFBundleName</key><string>Stillwater</string>
<key>CFBundleIdentifier</key><string>io.github.mettavector.stillwater</string>
<key>CFBundleVersion</key><string>1</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleIconFile</key><string>AppIcon</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSPrincipalClass</key><string>NSApplication</string>
</dict></plist>
PLIST
swiftc -O main.swift -o "$APP/Contents/MacOS/Stillwater"
codesign --force --sign - "$APP"
codesign --verify --strict "$APP"
"$APP/Contents/MacOS/Stillwater" --verify
