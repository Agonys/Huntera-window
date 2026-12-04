#!/bin/sh
# Installs Huntera Multiview on Linux, for the current user only (no sudo):
#
#   curl -fsSL https://raw.githubusercontent.com/Agonys/Huntera-window/main/install.sh | sh
#   curl -fsSL https://raw.githubusercontent.com/Agonys/Huntera-window/main/install.sh | sh -s -- --uninstall
#
# The AppImage goes to ~/.local/share/huntera-multiview/, `huntera-multiview` to ~/.local/bin/,
# and an entry to the app menu. The app updates itself by replacing the AppImage.
# HUNTERA_APPIMAGE=<file> installs a local build instead of the latest release.
#
# Everything runs from `main` on the last line, so a download that breaks off runs nothing.

set -eu

REPOSITORY='https://github.com/Agonys/Huntera-window'
APPIMAGE_URL="$REPOSITORY/releases/latest/download/Huntera-Multiview.AppImage"
ICON_URL='https://raw.githubusercontent.com/Agonys/Huntera-window/main/build/icon.png'
NAME='huntera-multiview'

DATA_HOME="${XDG_DATA_HOME:-$HOME/.local/share}"
APP_FOLDER="$DATA_HOME/$NAME"
APPIMAGE="$APP_FOLDER/Huntera-Multiview.AppImage"
BIN_FOLDER="$HOME/.local/bin"
COMMAND="$BIN_FOLDER/$NAME"
DESKTOP_FILE="$DATA_HOME/applications/$NAME.desktop"
ICON="$DATA_HOME/icons/hicolor/512x512/apps/$NAME.png"
SETTINGS_FOLDER="${XDG_CONFIG_HOME:-$HOME/.config}/$NAME"

say() {
  printf '%s\n' "$*"
}

stop() {
  printf 'install.sh: %s\n' "$*" >&2
  exit 1
}

has() {
  command -v "$1" >/dev/null 2>&1
}

download() {
  if has curl; then
    curl --fail --location --silent --show-error --output "$2" "$1"
  elif has wget; then
    wget --quiet --output-document="$2" "$1"
  else
    stop 'needs curl or wget'
  fi
}

check_system() {
  [ "$(uname -s)" = Linux ] || stop 'this installs the Linux app; on Windows use Huntera-Multiview.exe'
  [ "$(uname -m)" = x86_64 ] || stop "there is only an x86_64 build, not $(uname -m)"
}

install_appimage() {
  mkdir -p "$APP_FOLDER"

  # Into a temporary file first: a broken download never replaces a working app.
  partial="$APPIMAGE.partial"
  trap 'rm -f "$partial"; rmdir "$APP_FOLDER" 2>/dev/null || true' EXIT

  if [ -n "${HUNTERA_APPIMAGE:-}" ]; then
    say "Copying $HUNTERA_APPIMAGE"
    cp "$HUNTERA_APPIMAGE" "$partial" || stop "could not copy $HUNTERA_APPIMAGE"
  else
    say "Downloading the latest release from $REPOSITORY"
    download "$APPIMAGE_URL" "$partial" || stop "could not download $APPIMAGE_URL"
  fi

  chmod +x "$partial"
  mv -f "$partial" "$APPIMAGE"
  trap - EXIT
}

install_command() {
  mkdir -p "$BIN_FOLDER"
  ln -sf "$APPIMAGE" "$COMMAND"
}

install_menu_entry() {
  mkdir -p "$(dirname "$DESKTOP_FILE")" "$(dirname "$ICON")"

  if ! download "$ICON_URL" "$ICON"; then
    rm -f "$ICON"
    say 'Could not download the icon; the menu entry has none.'
  fi

  # The name of this file has to match `desktopName` in package.json.
  cat >"$DESKTOP_FILE" <<EOF
[Desktop Entry]
Type=Application
Name=Huntera Multiview
Comment=Up to 4 Huntera accounts in one window
Exec="$APPIMAGE" %U
Icon=$NAME
Categories=Game;
Terminal=false
StartupWMClass=$NAME
EOF

  if has update-desktop-database; then
    update-desktop-database "$(dirname "$DESKTOP_FILE")" >/dev/null 2>&1 || true
  fi
}

warn_about_path() {
  case ":$PATH:" in
    *":$BIN_FOLDER:"*) ;;
    *)
      say ''
      say "$BIN_FOLDER is not in your PATH, so \`$NAME\` won't start by name. Add it:"
      say "  bash/zsh: echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.bashrc  (or ~/.zshrc)"
      say '  fish:     fish_add_path ~/.local/bin'
      ;;
  esac
}

warn_about_fuse() {
  if ! has fusermount && ! has fusermount3; then
    say ''
    say 'AppImages need FUSE, which is not installed. Install it with your package manager'
    say '(fuse, fuse2 or fuse3), or start the app with --appimage-extract-and-run.'
  fi
}

install_app() {
  check_system
  install_appimage
  install_command
  install_menu_entry

  say ''
  say 'Huntera Multiview is installed.'
  say "  start it:   $NAME, or from the app menu"
  say "  app:        $APPIMAGE (it updates itself)"
  say "  logins:     $SETTINGS_FOLDER"
  say '  uninstall:  the same command with  | sh -s -- --uninstall'

  warn_about_path
  warn_about_fuse
}

uninstall_app() {
  # Only our own link: a command of the same name from somewhere else stays.
  if [ -L "$COMMAND" ] && [ "$(readlink "$COMMAND")" = "$APPIMAGE" ]; then
    rm -f "$COMMAND"
  fi

  rm -f "$DESKTOP_FILE" "$ICON"
  rm -rf "$APP_FOLDER"

  if has update-desktop-database; then
    update-desktop-database "$(dirname "$DESKTOP_FILE")" >/dev/null 2>&1 || true
  fi

  say 'Huntera Multiview is uninstalled.'
  say "The logins and settings are kept in $SETTINGS_FOLDER; delete that folder to remove them too."
}

main() {
  case "${1:-}" in
    '') install_app ;;
    --uninstall) uninstall_app ;;
    *) stop "unknown option $1 (the only one is --uninstall)" ;;
  esac
}

main "$@"
