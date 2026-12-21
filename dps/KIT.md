# dps_lib

The DPS look, short sounds, and a few helpers Qbox does not have.

## What it is for

Every DPS resource should look the same and ask the same questions the same way. `dps_lib` holds
the parts they share, so each resource does not carry its own copy.

It is **not** a layer over Qbox. For players, money, jobs and notices, call `exports.qbx_core`
directly.

## What it does

| Call | Side | What you get |
|---|---|---|
| `exports.dps_lib:GetTheme()` | both | The DPS look's values as a table: colours, faces, corners |
| `exports.dps_lib:HasJob(source, wanted, minGrade, needDuty)` | server | `true` if the player holds the job, at that grade or above, and is on duty if you ask |
| `exports.dps_lib:HasJob(wanted, minGrade, needDuty)` | client | The same, for the local player |
| `exports.dps_lib:GetCitizenId(source)` | server | The citizen ID: the key to store against |
| `exports.dps_lib:GetFullName(source)` | server | `Firstname Lastname` of the loaded character |
| `exports.dps_lib:PlaySound(target, name, volume)` | server | Plays a short sound for one player |
| `exports.dps_lib:PlaySoundNear(coords, radius, name, volume)` | server | Plays it for everyone near a place, quieter with distance |

`wanted` can be one job name, a list, or a table of names and lowest grades:

```lua
exports.dps_lib:HasJob(source, 'police')                      -- any grade
exports.dps_lib:HasJob(source, 'police', 2)                   -- grade 2 or above
exports.dps_lib:HasJob(source, { 'police', 'sheriff' }, 0, true) -- either job, on duty
exports.dps_lib:HasJob(source, { police = 2, sheriff = 0 })   -- a lowest grade for each
```

## Sounds

Short named sounds, such as the click of handcuffs. `dps_lib` decides who hears what. The
[DPS HUD](https://github.com/DPS-Enhanced/dps_hud) plays them, from its own page, so the city
needs no second hidden page only for sound. `dps_lib` has no page of its own.

**Only the server can play a sound on someone else.** A server script calls one of the two
exports:

```lua
exports.dps_lib:PlaySound(source, 'Cuff', 0.3)                 -- one player
exports.dps_lib:PlaySoundNear(coords, 10.0, 'Cuff', 0.3)       -- everyone within 10 metres
```

Volume runs from 0 to 0.6 and is capped there. A name that is not on the list is never sent to
anyone.

**It takes the place of the old InteractSound script.** Qbox scripts still fire its events, and
stock Qbox no longer ships it, so those sounds are silent on a stock server. `dps_lib` answers
to the two events that are safe, so the cuffs, the speed camera and the medical script work with
no change:

| Old event | What a player's game can do with it |
|---|---|
| `InteractSound_SV:PlayOnSource` | Play a sound on itself |
| `InteractSound_SV:PlayWithinDistance` | Play a sound near itself, up to 20 metres |

Two old events are **left out on purpose**: play on every player, and play on a player of your
choice. In the old script any player could use them, at any volume, on the whole server. A
player's game is also limited to 8 sounds in any 5 seconds.

The sounds that ship: `Cuff`, `Uncuff`, `demo` and `speedcamera`. To add one, put `<name>.ogg` in
`web/sounds` in `dps_hud` and add the name to the list at the top of `server/sound.lua` here.

No outside script is loaded. The old one fetched a library from the internet each time it started.

## Requirements

- [qbx_core](https://github.com/Qbox-project/qbx_core)
- [dps_hud](https://github.com/DPS-Enhanced/dps_hud), which plays the sounds

## Install

It comes with the pack. `ensure [dps]` starts it. On start the server console prints:

```
[dps_lib] v1.0.2 (ox_lib 3.42.2) ready, self-check 9/9
```

The self-check runs the job rule against sample data on your server. If it does not say 9/9, open
an issue and paste the line.

## Configuration

There is no config file. The look's values for Lua are in `dps/shared/theme.lua`. No page reads
that file: the prompts take their values from `web/src/looks.css`. More about the look is in
`LOOK.md`.

The keys `GetTheme()` returns:

| Key | What it is |
|---|---|
| `cream`, `creamDim`, `creamFaint` | Words, the quiet second line, the back of a tag |
| `navy` | Words on cream and on the orange fill |
| `haze`, `hazePane`, `panelNear` | The back of a block, of a form, and of a tall panel |
| `fillFrom`, `edge` | The two ends of the orange fill. `edge` is also the line under a block |
| `low`, `critical` | Levels |
| `fontLabel`, `fontBody`, `fontNumber` | The three faces |
| `cornerBlock`, `cornerPhoto`, `cornerTag`, `cornerMark` | Corners, in px on a screen 1080 high |

## Credit

The four sound files come from
[interact-sound](https://github.com/qbcore-framework/interact-sound), MIT licence, copyright
2017 Scott Plunkett. The idea of playing sounds through a page is his. The code here is written
fresh. The files and his licence text now live in `dps_hud`, in `web/sounds`.

## Recent changes

- **21 December 2026, v1.0.2.** Keys in the prompts. Esc and Backspace go back one step in a
  context menu and in the radial. A prompt closing no longer takes the keyboard from another
  prompt under it. Aim and melee are off while a list menu or the radial is open. A hold key let
  go on the pause map is let go. A confirm box that times out returns `'timeout'`. The table is
  in the README, under "The prompts".
- **12 December 2026, v1.0.1.** `GetTheme()` now returns version 2 of the look, the values the
  DPS Look design system lists. The keys changed: `accent`, `accent2`, `navy2`, `navy3`, `line`, `dim`,
  `success`, `warning`, `error`, `font` and `radius` are gone. See the table under Configuration.
  A sound asked for while `dps_hud` is stopped is dropped quietly, with no error. Not yet tried
  in game.
- **29 November 2026, v0.3.0.** The sounds now play from the DPS HUD's page. `dps_lib` no longer
  has a page of its own, so the city has one screen layer fewer. Nothing changes for a script
  that plays a sound.
- **29 November 2026, v0.2.0.** Sounds. `PlaySound` and `PlaySoundNear`, and the two safe
  InteractSound events. Starts clean. Not yet heard in game.
- **27 November 2026.** First version: theme, `HasJob`, `GetCitizenId`, `GetFullName`, shared style
  sheet (the style sheet was removed on 7 December 2026). Starts clean on FiveM for GTAV Enhanced (Cfx Server build 177). Not yet used by another
  resource, and the style sheet has not been loaded from another resource's page yet.
