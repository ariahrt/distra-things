# distra-things

A mobile port of [refact0r's system24](https://github.com/refact0r/system24) Discord theme for Distra and other Vendetta-family mods (Bunny, Revenge and their forks). It's a TUI-style look: flat dark grays, a soft purple accent and a monospace font.

| What | Install link | Where to paste it |
| --- | --- | --- |
| **system24 theme** (colors) | `https://raw.githubusercontent.com/ariahrt/distra-things/main/themes/system24.json` | Themes |
| **system24 TUI plugin** (square corners, panel borders) | `https://raw.githubusercontent.com/ariahrt/distra-things/main/plugins/system24-tui/` | Plugins |
| **DM Mono font pack** | `https://raw.githubusercontent.com/ariahrt/distra-things/main/fonts/dm-mono.json` | Fonts |

Use all three together for the full look.

## system24 theme
The real system24 v2.1.0 palette, converted from OKLCH to hex:
- Main panels are #141414, and cards and inputs are #1d1d1d.
- Text runs from #eeeeee down to #808080.
- The accent is purple (#b589d6) and the new-message line is pink (#df7a9b).
- Discord's whole gray scale is replaced, so screens the theme doesn't name directly still match.

## system24 TUI plugin
A theme can only change colors, so this plugin handles the shapes:
- **Square corners** everywhere (system24's `--unrounding`).
- **Square avatars** by default (system24's `--round-pfp: off`). You can turn round avatars back on.
- **Panel borders:** rounded, filled boxes such as cards, inputs, bubbles and buttons get system24's 2px gray border.

Each of these can be switched on or off in the plugin's settings. The plugin works by hooking React's JSX runtime, so it doesn't depend on Discord's component names.

## DM Mono font pack
This swaps Discord's fonts for [DM Mono](https://fonts.google.com/specimen/DM+Mono). Regular text uses the Light weight, matching system24's `font-weight: 300`.

## Status
This is experimental. The plugin's logic is unit-tested against a stubbed mod API but has not been tested on a device yet. The panel labels and ASCII titles from desktop system24 aren't ported.

## Credits
- [system24](https://github.com/refact0r/system24) by refact0r (MIT license).
- DM Mono by Colophon Foundry (SIL Open Font License). The font files are linked from google/fonts and not included in this repo.

Client mods are against Discord's Terms of Service. Use them at your own risk.
