#!/bin/bash
set -eu
cd "$(dirname "$0")"
app="CoinClock Native.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cat > "$app/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>CoinClock</string>
<key>CFBundleIdentifier</key><string>local.coinclock.native</string>
<key>CFBundleName</key><string>CoinClock Native</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.3</string>
<key>CFBundleVersion</key><string>4</string>
<key>CFBundleIconFile</key><string>Coin.icns</string>
<key>LSMinimumSystemVersion</key><string>14.0</string>
</dict></plist>
PLIST
mkdir -p Coin.iconset
swift -module-cache-path cache icon.swift
python3 pack.py
swiftc -module-cache-path cache -target arm64-apple-macos14 -O Shared.swift main.swift -o "$app/Contents/MacOS/CoinClock"
mkdir -p "$app/Contents/Resources/Extension"
cp Extension/* "$app/Contents/Resources/Extension/"
swiftc -module-cache-path cache -target arm64-apple-macos14 -O Shared.swift Host.swift -o "$app/Contents/MacOS/Bridge"
codesign -fs - "$app/Contents/MacOS/Bridge"
codesign --force -s - "$app"
codesign --verify --strict "$app"
