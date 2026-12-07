# ORKA

![ORKA home page, day](img/home-day.png)

**One page.**<br>
**Your whole day.**

Today. What's coming. What's waiting.<br>
One screen, inside [Obsidian](https://obsidian.md).<br>
Free.

energy · **orka** · act

## Get it

Settings → Appearance → Themes → Manage → search **ORKA** → Install and use.

That's the whole look. For the home page in the picture, add the free [ORKA Helper](https://github.com/dColorOfBoom/orka-helper) plugin.

**Or let Claude do all of it.** Paste the prompt in [SETUP.md](SETUP.md): theme, helper and starter notes, set up for you.

## What you get

- **A home page that runs your day.** Today, Coming up, Deck, Waiting.
- **Notes you can scan.** Lettered, coloured sections that fold.
- **Callouts with jobs.** A tip, a deadline and an open question each look different.
- **Seven task marks.** Half done, skipped, moved on, important, question.
- **Day and night.** Cream, or deep chocolate.

![ORKA home page, night](img/home-night.png)

**Right-click any to-do** (with ORKA Helper): set its status, move it, date it.

![The menu on a to-do](img/todo-menu.png)

<details>
<summary><b>More pictures</b></summary>

**Sections and callouts**

![Lettered sections and callout shapes](img/sections-callouts.png)

**A project page**

![A project page with lettered sections and task marks](img/project-page.png)

**An index page:** folder rows that drop down to their notes.

![An index page with a folder opened](img/index-folders.png)

**A newspaper page**

![A note set as a newspaper front page](img/newspaper.png)

**A reading room:** a shelf of short clippings.

![A reading room page with shelves of clippings](img/reading-room.png)

**Background:** hover the eye at the end of a to-do.

![A background note shown on hover](img/background-eye.png)

**Task marks**

![Task marks](img/tasks.png)

</details>

<details>
<summary><b>Add-ons: what needs what</b></summary>

| You want | You need |
|---|---|
| The whole look | **ORKA** only |
| The to-do menu, Home's button and inbox box, the calendar, focus timer and progress rings | [ORKA Helper](https://github.com/dColorOfBoom/orka-helper) ([open in Obsidian](obsidian://show-plugin?id=orka-helper)) |
| Home lists that fill themselves | [Dataview](https://github.com/blacksmithgu/obsidian-dataview) |
| Your own colours, width or text size | [Style Settings](https://github.com/mgmeyers/obsidian-style-settings) |
| Click a folder's name to open its index note | [Folder Notes](https://github.com/LostPaul/obsidian-folder-notes) |

Without ORKA Helper, task marks still show; you type `[/]`, `[-]` and so on yourself. Section letters can miscount far down a long note.

</details>

<details>
<summary><b>Set it up by hand</b></summary>

1. **Theme.** Install it as above, or copy `theme.css` and `manifest.json` from the [latest release](https://github.com/dColorOfBoom/orka-obsidian-theme/releases/latest) into `YourVault/.obsidian/themes/ORKA/`.
2. **Plugins.** Settings → Community plugins → Browse: ORKA Helper and Dataview.
3. **Starter notes.** Copy what's inside [`starter/`](starter) into your vault: Home, Deck, a daily template, a Field Guide.
4. **Daily notes.** Settings → Daily notes: folder `10 Today`, format `YYYY/MM/YYYY-MM-DD`, template `_Tools/Templates/Daily`.
5. **A clean look.** Settings → Editor: default view Reading; Properties in document Hidden. Settings → Appearance: Show inline title off.
6. Open **Home**, put your name in its first heading, press **Start today**.

</details>

<details>
<summary><b>Build your own Home page</b> (code)</summary>

Home is a plain note with `cssclasses: [home]`. Start from [`starter/Home.md`](starter/Home.md).

- `[!desk]` lays out the panels inside it: `[!today]`, `[!dates]` (Coming up), `[!deck]`, `[!waiting]`.
- The panels' lists are Dataview `TASK` queries. Plain to-do lists work too.
- `[!ahead]` turns a list into one row of names.
- `[!cols]` puts callouts in columns. Room callouts: `inbox`, `today`, `projects`, `self`, `people`, `shelf`.
- `[!goto]` is a row of link buttons.
- The inbox box and buttons (needs ORKA Helper):

````markdown
```orka-buttons
capture: 00 Inbox/00 Inbox.md#Unsorted
Start today = orka-helper:start-today
```
````

</details>

<details>
<summary><b>Cheat sheet</b> (code)</summary>

| Type | Get |
|---|---|
| `> [!lede]` | Opening paragraph in a soft gold wash |
| `> [!summary]` | Ruled above and below, no box |
| `> [!tip]` | Raised; title runs into the line |
| `> [!question]` | Margin note |
| `> [!policy]` | Label tab: a decision or a rule |
| `> [!warning]` | Coral band: a date or a risk |
| `> [!quote]` | Pull quote |
| `> [!source]` | One line: where it's from |
| `> [!folder]- Name` | Drop-down folder row |
| Any callout with `-` after the bracket | Starts folded, shown as a pill |
| `cssclasses: [home]` / `[index]` / `[gazette]` / `[clipping]` | Home layout / index cards / newspaper front page / a short saved piece |
| An SVG picture in a folder named `reading-room` | Stays as drawn at night on newspaper and clipping pages; SVG line drawings kept elsewhere flip so their ink reads |

Task marks: `[/]` half done, `[-]` skipped, `[>]` moved on, `[!]` important, `[?]` question.

</details>

<details>
<summary><b>Make it yours</b></summary>

- **Folders.** Menu icons and colours follow these names: `00 Inbox`, `10 Today`, `20 Projects`, `30 Me`, `40 People`, `50 Shelf`, `99 Archive`. For other names, search `theme.css` for `data-path`.
- **Colours and sizes.** Style Settings: page width, text size and weight, heading spacing, bar and section colours, night glow.
- **Reading font.** Settings → Appearance → Text font. ORKA carries Lexend (default) and Spectral (type `VL Spectral`).

</details>

## Credits

Built on [Border](https://github.com/Akifyss/obsidian-border) by Akifyss (MIT). Fonts: Lexend, Spectral (SIL OFL). Icons: [Lucide](https://lucide.dev) (ISC). Full list in [CREDITS.md](CREDITS.md). Versions in [CHANGELOG.md](CHANGELOG.md).

MIT licence.
