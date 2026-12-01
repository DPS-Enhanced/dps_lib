# The DPS build of ox_lib

This is [ox_lib](https://github.com/overextended/ox_lib) by Overextended, with its screens
redrawn in version 1 of the
[DPS look](https://github.com/DPS-Enhanced/dps-enhanced/blob/main/docs/design-language.md).

It is for FiveM for GTAV Enhanced.

## What is changed, and what is not

**Only the `web` folder is changed.** Every Lua file is exactly as Overextended wrote it. So a
script that uses ox_lib needs no change, and an ox_lib update merges cleanly unless it touches
the same screens.

It starts from release **3.42.2**. It stays on 3.42.x. Overextended began a large rewrite of the
main line in November 2026, and this build does not follow it until that ships as a release.

## Why

Most Qbox scripts have no screen of their own. They take everything from ox_lib: notifications,
menus, progress bars, key hints. So ox_lib done once brings most of a city into one look.

The settings ox_lib offers change one colour. The look needs layouts, and that needs our own
build.

## The prompts

Every prompt carries the same seven traits: round, warm light, the sun, one voice, haze, lit
when in focus, and arriving on the tide. No blur. Nothing is loaded from the internet.

| Prompt | How it is drawn |
|---|---|
| Notification | A strip of haze from the right edge of the screen. The sun at its right end, with a glyph for the kind. Bad news is a red circle. |
| Key hint | No box. The key in a small cream circle. Several share one row. A line with no key sits above them as a title. |
| Progress bar | A horizon: one thin line, with a small sun riding the front of the fill. The label above, the percent at the right. |
| Progress circle | The sun as a ring that fills. The number in the middle. |
| Menu panel | A rounded pane of haze. Rows have no background. The row in focus lights up cream and shows one orange pill with a verb. |
| Input box and confirm box | The same pane. Fields are pills of faint cream. Cancel is plain words. Confirm is the one orange pill. |
| Skill check | A thin cream ring on a disc of haze. The zone to hit is orange. |
| Radial | A disc of haze. The wedge under the pointer lights up, and its name shows in the middle. |

**Solid orange means "press this", and nothing else.** One per prompt. The sun is the brand.

## For a script

Nothing changes. Two small things a script can now use:

**Several key hints at once.** Send several lines to `lib.showTextUI`. A line written as
`[E] Call EMS` shows the key in its own circle. Any other line is a title above them.

```lua
lib.showTextUI('You are down\n[E] Hold to call EMS\n[G] Hold to give up')
```

**A verb on a menu row.** An option in `lib.registerContext` can carry `verb`. It shows in the
orange pill on the row in focus. Without one the pill says "Open" for a row that leads to
another menu, and "Select" for the rest.

```lua
{ title = 'Sultan RS', description = 'Parked', verb = 'Take out' }
```

A short `description`, 22 characters or fewer, is treated as the row's state and sits at the
right of the row. A longer one stays underneath.

## Where the look is set

| File | What is in it |
|---|---|
| `web/src/theme/index.ts` | The colours, the corners and the font, for every prompt |
| `web/src/looks.css` | Version 1 of the look, laid over the plain shapes |
| `web/src/theme/look.ts` | Which look the page wears. In game it is always version 1. |

The two colour settings stock ox_lib reads from the server config, `ox:primaryColor` and
`ox:primaryShade`, no longer change anything. The look is set in one place.

## Build

The screens are built with [Bun](https://bun.sh).

```
cd web
bun install --frozen-lockfile
bun run build
```

That writes `web/build`, which is what the game loads. Copy the whole resource to the server as
`ox_lib`. The folder keeps that name, so every script that depends on it still starts.

## Looking at it in a browser

After a build, serve `web/build` and open it. The page shows over a street picture. A wrench at
the bottom right opens a drawer with a switch between the older plain look and version 1.
Adding `#flat` to the address shows the plain look.

## Known limits

- **Not yet proven in game.** It runs on the DPS test server.
- A good notification and a plain one are close in colour. Bad news is clearly red.
- The menu panel is mouse only. Keyboard and gamepad on it are planned.
- The side list, `lib.registerMenu`, is not redrawn yet.
- Arriving on the tide is done for notifications. The other prompts keep ox_lib's own fade.

## Credit and licence

ox_lib is by [Overextended](https://github.com/overextended). This build keeps its licence,
LGPL-3.0. See `LICENSE`.

The Unbounded font is under the SIL Open Font Licence.
