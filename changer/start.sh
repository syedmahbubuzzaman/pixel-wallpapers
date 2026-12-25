#!/bin/zsh
# Turns the moving wallpapers on, now and at every login.
set -e
here=${0:A:h}; label=local.pixel-wallpapers; plist=~/Library/LaunchAgents/$label.plist
swiftc -O $here/pixel-wallpapers.swift -o $here/pixel-wallpapers.new
# without this permission macOS runs the drawing code about ten times slower
codesign -f -s - --entitlements $here/fast-scripts.plist $here/pixel-wallpapers.new 2>/dev/null
launchctl bootout gui/$UID/$label 2>/dev/null || true
mv -f $here/pixel-wallpapers.new $here/pixel-wallpapers
mkdir -p ~/Library/LaunchAgents
cat > $plist <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$label</string>
  <key>ProgramArguments</key><array><string>$here/pixel-wallpapers</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ProcessType</key><string>Interactive</string>
  <key>LimitLoadToSessionType</key><string>Aqua</string>
  <key>StandardOutPath</key><string>$here/changer.log</string>
  <key>StandardErrorPath</key><string>$here/changer.log</string>
</dict></plist>
P
plutil -lint -s $plist
for try in 1 2 3 4 5; do launchctl bootstrap gui/$UID $plist 2>/dev/null && break; [ $try = 5 ] && { echo "macOS would not start it. Try again in a moment."; exit 1; }; sleep 1; done
echo "On. The wallpapers are moving, and the scene changes at 8:00 and 20:00."
