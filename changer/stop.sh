#!/bin/zsh
# Turns the moving wallpapers off and removes them from login. The current picture stays, still, until you pick another.
label=local.pixel-wallpapers
launchctl bootout gui/$UID/$label 2>/dev/null
rm -f ~/Library/LaunchAgents/$label.plist
rm -rf ~/Library/Caches/$label
echo "Off."
