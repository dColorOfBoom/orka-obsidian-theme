# Set ORKA up with Claude

Open the Claude desktop app, add your Obsidian vault's folder to the chat, and paste this. Claude installs the theme, the helper plugin and a set of starter notes, then tells you the two things to click.

```text
Set up ORKA in my Obsidian vault. ORKA is a free, open-source theme plus a small helper plugin.

Rules: never delete or overwrite a note I already have. If a step fails, stop and tell me what failed in one line.

1. Ask me which folder is my vault. An empty folder is fine: use it as it is. If I have no folder at all, make one called ORKA where I say.
2. Get both projects from GitHub (git clone, or download each one's zip):
   https://github.com/dColorOfBoom/orka-obsidian-theme
   https://github.com/dColorOfBoom/orka-helper
3. Theme: copy theme.css and manifest.json from orka-obsidian-theme into <vault>/.obsidian/themes/ORKA/. In <vault>/.obsidian/appearance.json set "cssTheme" to "ORKA" and keep every other setting. If that file is missing, create it as {"cssTheme": "ORKA"}.
4. Helper: copy main.js, manifest.json and styles.css from orka-helper into <vault>/.obsidian/plugins/orka-helper/. Add "orka-helper" to the list in <vault>/.obsidian/community-plugins.json. If that file is missing, create it as ["orka-helper"].
5. Dataview (it fills Home's lists): download these three files into <vault>/.obsidian/plugins/dataview/ and add "dataview" to community-plugins.json. If you can't download them, tell me to install Dataview myself from Settings → Community plugins → Browse.
   https://github.com/blacksmithgu/obsidian-dataview/releases/latest/download/main.js
   https://github.com/blacksmithgu/obsidian-dataview/releases/latest/download/manifest.json
   https://github.com/blacksmithgu/obsidian-dataview/releases/latest/download/styles.css
6. Starter notes: copy everything inside orka-obsidian-theme/starter/ into the vault, keeping its folders. Skip any file that already exists and tell me which ones you skipped.
7. Ask what name I want at the top of my home page, and put it in place of "Home" in the first heading of Home.md.
8. Daily notes: if <vault>/.obsidian/daily-notes.json is missing, create it as {"folder": "10 Today", "format": "YYYY/MM/YYYY-MM-DD", "template": "_Tools/Templates/Daily"}. If it exists, leave it and tell me.
9. A clean look: in <vault>/.obsidian/app.json, set "showInlineTitle": false, "propertiesInDocument": "hidden" and "defaultViewMode": "preview", but only the ones that aren't already set, and keep everything else. Create the file if it is missing.
10. Finish by telling me to: open the vault in Obsidian (or close and reopen it); choose "Trust author and enable plugins" if asked, or turn on Settings → Community plugins; open the note called Home; press Start today.
```

Nothing here needs an account, a payment or a key. Everything it downloads is in the two repos above and Dataview's.
