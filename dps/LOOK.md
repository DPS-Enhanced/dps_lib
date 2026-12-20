# The DPS build of ox_lib

This is [ox_lib](https://github.com/overextended/ox_lib) by Overextended, with its screens
redrawn in version 2 of the DPS look, with the HUD as the model.

What this page says about how a prompt is drawn was checked against `web/src/looks.css` on
12 December 2026. None of it has been checked in game.

It is for FiveM for GTAV Enhanced.

## What is changed, and what is not

**Nearly all of the change is in the `web` folder.** Two of Overextended's Lua files are
changed. `resource/init.lua` also offers each function under the name `ox_lib`.
`resource/version/server.lua` no longer asks Overextended's repository for a newer ox_lib. The
manifest is changed too, and the `dps` folder adds the DPS kit's own Lua files. Every other Lua
file is exactly as Overextended wrote it. The full list is in the README, under "What was
changed from ox_lib". A script that uses ox_lib needs no change, and an ox_lib update merges
cleanly unless it touches the same files.

It starts from release **3.42.2**. It stays on 3.42.x. Overextended began a large rewrite of the
main line in November 2026, and this build does not follow it until that ships as a release.

## Why

Most Qbox scripts have no screen of their own. They take everything from ox_lib: notifications,
menus, progress bars, key hints. So ox_lib done once brings most of a city into one look.

The settings ox_lib offers change one colour. The look needs layouts, and that needs our own
build.

## The prompts

A prompt is a block of dark haze with a thin orange edge along the bottom, and short labels in
narrow slanted capitals. A card in focus is lit cream with navy words and slides out to the
right. No blur. The fonts ship in `web/public/fonts`.

| Prompt | How it is drawn |
|---|---|
| Notification | A block joined to the right edge of the screen. A small square mark says the kind: orange, green for good news, orange to pink for a warning, red for an error. |
| Key hint | The key is an orange block joined to its words. Several stack. A line with no key is a quieter block above them. |
| Progress bar | One block. The orange fill is how far along it is. The label and the percent sit over it. |
| Progress circle | A ring that fills orange, with the number in the middle |
| Context menu, `lib.registerContext` | A title straight on the game, with an orange mark, then one joined column of cards. There is no pane round them. The card under the mouse lights up cream, slides out, and shows a navy tag with a verb. |
| Input box, confirm box | A pane of haze with the edge, in the centre. A field is a block of faint cream. Confirm is the one orange block. Cancel is plain words. |
| Skill check | A thin cream ring on a disc of haze. The key is an orange block. The zone to hit is orange too, but it takes its orange from `web/src/theme/index.ts` (`#ff7a45`), not from the look's fill. |
| Radial | A disc of haze. The wedge under the pointer lights up cream. Its name shows in the middle. |
| List menu, `lib.registerMenu` | A title with the orange mark, then one joined column of cards. The card the keyboard is on is cream and slides out. A setting's state is a tag at the end of its card. A setting that is on is lit cream, not orange. |

**Orange is a level, the edge under a block, the mark beside a title, or the thing to press.**

## For a script

Nothing changes. Two small things a script can now use:

**Several key hints at once.** Send several lines to `lib.showTextUI`. A line written as
`[E] Call EMS` shows the key in its own block. Any other line is a title above them.

```lua
lib.showTextUI('You are down\n[E] Hold to call EMS\n[G] Hold to give up')
```

**A verb on a menu row.** An option in `lib.registerContext` can carry `verb`. It shows in the
tag on the card in focus. Without one it says "Open" for a row that leads to
another menu, and "Select" for the rest.

```lua
{ title = 'Sultan RS', description = 'Parked', verb = 'Take out' }
```

A short `description`, 22 characters or fewer, is treated as the row's state and sits at the
right of the row. A longer one stays underneath.

## Where the look is set

| File | What is in it |
|---|---|
| `web/src/looks.css` | The DPS look, version 2, laid over the plain shapes. Most of what a player sees is set here. |
| `web/src/theme/index.ts` | The plain base under it: colours, corners and font |
| `web/src/theme/look.ts` | Which look the page wears. In game it is always the DPS look. |
| `dps/shared/theme.lua` | The same values for Lua, from `exports.dps_lib:GetTheme()` |

The two colour settings stock ox_lib reads from the server config, `ox:primaryColor` and
`ox:primaryShade`, no longer change anything. The look is set in one place.

## Build

The screens are built with [Bun](https://bun.sh).

```
cd web
bun install --frozen-lockfile
bun run build
```

That writes `web/build`, which is what the game loads. The resource folder is called `dps_lib`.
It answers to the name `ox_lib`, so every script that depends on it still starts.

## Looking at it in a browser

After a build, serve `web/build` and open it. The page shows over a street picture. A wrench at
the bottom right opens a drawer with a switch between the plain look and the DPS look.
Adding `#flat` to the address shows the plain look.

## Known limits

- **Not yet checked in game.**
- The context menu is mouse only, apart from Escape to close it. The list menu works from the
  keyboard.
- The values in `web/src/looks.css` are not all the same as the DPS Look design system's
  tokens: haze is 0.6 here and 0.62 there, the quiet cream 0.8 and 0.72.

## Credit and licence

ox_lib is by [Overextended](https://github.com/overextended). This build keeps its licence,
LGPL-3.0. See `LICENSE`.

The Unbounded font is under the SIL Open Font Licence.
