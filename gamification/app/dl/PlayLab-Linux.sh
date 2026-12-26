#!/bin/sh
# Play Lab for Linux: adds Play Lab to your applications menu. Run with: sh PlayLab-Linux.sh
set -e
dir="${XDG_DATA_HOME:-$HOME/.local/share}"
mkdir -p "$dir/applications" "$dir/icons/hicolor/512x512/apps"
icon="$dir/icons/hicolor/512x512/apps/playlab.png"
(command -v curl >/dev/null && curl -fsSL https://morehumaned.com/gamification/app/icon-512.png -o "$icon") || wget -qO "$icon" https://morehumaned.com/gamification/app/icon-512.png || icon=applications-games
run="xdg-open https://morehumaned.com/gamification/app/"
for b in google-chrome chromium chromium-browser microsoft-edge brave-browser; do
  if command -v $b >/dev/null; then run="$b --app=https://morehumaned.com/gamification/app/"; break; fi
done
printf '[Desktop Entry]\nType=Application\nName=Play Lab\nComment=Videogames that teach\nExec=%s\nIcon=%s\nCategories=Education;Game;\n' "$run" "$icon" > "$dir/applications/playlab.desktop"
echo "Play Lab is now in your applications menu."
