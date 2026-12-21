# dps_lib

The DPS library, for FiveM for GTAV Enhanced. One resource that gives a city its prompts, its
shared helpers, and the DPS look.

It is built on [ox_lib](https://github.com/overextended/ox_lib) by Overextended, release 3.42.2.

## What it is

Most scripts have no screen of their own. They ask a shared library for a notification, a menu,
a progress bar or a key hint. So the library decides how most of a city looks.

`dps_lib` is that library, with every prompt redrawn to match the
[DPS HUD](https://github.com/DPS-Enhanced/dps_hud), plus a small kit of DPS helpers.

It used to be two resources: our build of ox_lib, and a small `dps_lib` kit. They are one now.

## It answers to the name ox_lib

Every script asks for this library by the name `ox_lib`:

```lua
shared_script '@ox_lib/init.lua'
exports.ox_lib:notify(...)
dependency 'ox_lib'
```

`dps_lib` answers to that name. **No script needs a change.**

**Do not also run a resource that is really called `ox_lib`.** Take that folder out of your
resources. Two resources claiming one name is how a city ends up with two of something.

## Install

1. Take the `ox_lib` folder out of your resources.
2. Put `dps_lib` in.
3. In `server.cfg`, where you had `ensure ox_lib`, write:

```
ensure dps_lib
```

It must start before every script that uses it, the same as ox_lib did.

The built page ships in `web/build`, so there is nothing to build.

Look for this line in the server console:

```
[dps_lib] v1.0.2 (ox_lib 3.42.2) ready, self-check 9/9
```

## The prompts

Each one is modelled on the HUD's status strip: a block of dark haze, a thin orange edge along
the bottom, short labels in narrow slanted capitals. Orange is a level, the edge under a block,
the mark beside a title, or the thing to press.

| Prompt | How it is drawn |
|---|---|
| Notification | A block joined to the right edge of the screen. A small square mark says the kind: orange, green for good news, orange to pink for a warning, red for an error. |
| Key hint | The key is an orange block joined to its words. Several stack. A line with no key is a quieter block above them. |
| Progress bar | One block. The orange fill is how far along it is. The label and the percent sit over it. |
| Progress circle | A ring that fills orange, with the number in the middle |
| Context menu, `lib.registerContext` | A title straight on the game, with an orange mark, then one joined column of cards. There is no pane round them. The card under the mouse lights up cream, slides out, and shows a navy tag with a verb. |
| Input box, confirm box | A pane of haze with the edge, in the centre. A field is a block of faint cream. Confirm is the one orange block. Cancel is plain words. |
| Skill check | A thin cream ring on a disc of haze. The zone to hit and the key are orange. |
| Radial | A disc of haze. The wedge under the pointer lights up cream. Its name shows in the middle. |
| List menu, `lib.registerMenu` | A title with the orange mark, then one joined column of cards. The card the keyboard is on is cream and slides out. A setting's state is a tag at the end of its card. A setting that is on is lit cream, not orange. |

What they look like. The pictures are from the built page in a browser, not the game.

| | |
|---|---|
| **Notifications**<br>![Three notifications](docs/notifications.png) | **Key hint**<br>![A key hint](docs/key-hint.png)<br><br>**Progress bar**<br>![A progress bar](docs/progress-bar.png) |
| **Context menu**<br>![A context menu](docs/context-menu.png) | **List menu**<br>![A list menu](docs/list-menu.png) |
| **Radial**<br>![The radial menu](docs/radial.png) | **Progress circle**<br>![A progress circle](docs/progress-circle.png)<br><br>**Skill check**<br>![A skill check](docs/skill-check.png) |

**Two rules for notifications.** At most four show in one corner. Older ones fold into one
line, "+2 more", so the stack never grows down into the key hint. An error or a warning folds
last.

**Keys in the prompts.** Not seen in game yet.

| Prompt | Esc and Backspace | While it is open |
|---|---|---|
| Context menu | Back to the menu above, if `menu =` names one. In a top menu, close. | The game gets no keys |
| List menu | Close | Firing, aim and melee are off. Movement stays on. |
| Radial | A page back, then the menu above, then close. Right click does the same, but does not close. | Firing, aim, melee and looking round are off |
| Input box, confirm box | Esc cancels. Backspace is for typing. | The game gets no keys |

Two prompts can be open at once, for example a list menu whose item opens an input box. When
the top one closes, the one under it gets the keyboard back.

A confirm box given a time limit returns `'timeout'` when the time runs out.

A hold key made with `lib.addKeybind` is let go even when the key comes up on the pause map.

Most of the look is in `web/src/looks.css`. The plain base under it is in
`web/src/theme/index.ts`. More about it is in `dps/LOOK.md`.

## The DPS kit

A few helpers Qbox does not have. They live in the `dps` folder.

| Call | Side | What you get |
|---|---|---|
| `exports.dps_lib:GetTheme()` | both | The DPS look's values as a table: colours, faces, corners |
| `exports.dps_lib:HasJob(source, wanted, minGrade, needDuty)` | server | `true` if the player holds the job, at that grade or above, and is on duty if you ask |
| `exports.dps_lib:HasJob(wanted, minGrade, needDuty)` | client | The same, for the local player |
| `exports.dps_lib:JobMatches(job, wanted, minGrade, needDuty)` | both | The same check, on a job table you already hold |
| `exports.dps_lib:GetCitizenId(source)` | server | The citizen ID |
| `exports.dps_lib:GetFullName(source)` | server | First and last name of the loaded character |
| `exports.dps_lib:PlaySound(target, name, volume)` | server | Plays a short sound for one player |
| `exports.dps_lib:PlaySoundNear(coords, radius, name, volume)` | server | Plays it for everyone near a place |

A sound's `volume` is 0 to 0.6. Only a name on the list at the top of `dps/server/sound.lua`
is played. The sound itself is played by `dps_hud`, so with the HUD stopped nothing is heard.

The kit also answers two events of the old InteractSound script, for a player's own game:
`InteractSound_SV:PlayOnSource` and `InteractSound_SV:PlayWithinDistance`.

The kit's own notes are in `dps/KIT.md`.

The kit calls `qbx_core` and `dps_hud` only at the moment a helper is used. It does not need
them to start, and it cannot: both of them need this library to start first.

## Everything else ox_lib does

All of it is here, unchanged: `lib.callback`, `lib.zones`, `lib.points`, `lib.cache`,
`lib.addKeybind`, `lib.locale`, and the rest. See
[the ox_lib documentation](https://overextended.dev/ox_lib). The original README is kept in
`dps/OX_LIB_README.md`.

## What was changed from ox_lib

| Change | Why |
|---|---|
| `web/src/looks.css`, and three font files | The DPS look for every prompt |
| `web/src/features/notifications` | The limit of four, and "+N more" |
| The other prompt files in `web/src/features`: dialog, menu, progress, skillcheck, textui | Small changes so the look can reach each prompt |
| `web/src/main.tsx`, `web/src/App.tsx`, `web/src/theme` | They put the look on the page |
| `resource/interface/client/main.lua`, and the focus calls in the prompt files beside it | Each prompt takes and gives back the keyboard under its own name, so closing one does not take it from another |
| `resource/interface/client/menu.lua`, `radial.lua` | Aim and melee are off while a list menu or the radial is open |
| `resource/interface/client/alert.lua` | A time-out returns `'timeout'`. It used to raise an error in the script that asked. |
| `imports/addKeybind/client.lua` | A key let go on the pause map is still let go |
| `resource/zoneCreator/client.lua` | Cancelling the name box no longer adds a point to the zone |
| `web/src/features/menu/context/ContextMenu.tsx`, `menu/radial/index.tsx` | Esc and Backspace go back one step |
| `web/src/features/dev/preview.ts` | Opens one prompt in a browser, for taking a picture. Never reached in game. |
| `resource/init.lua` | Each function is also offered under the name `ox_lib`, which `provide` does not cover |
| The manifest: name, `provide 'ox_lib'`, the kit's files | So it is one resource called `dps_lib` |
| `resource/version/server.lua` | It no longer asks Overextended's repository for a newer ox_lib. A newer ox_lib is not an update to this build. |
| `.gitignore` | The built page is kept in the repo, so there is nothing to build to install it |

Every other file is as Overextended wrote it.

The manifest's `version` stays at the ox_lib release this is built from, 3.42.2. Other scripts
read that number to check ox_lib is new enough. The DPS build's own number is `dps_version`.

## Credit and licence

**ox_lib** is by [Linden](https://github.com/thelindat), [Luke](https://github.com/LukeWasTakenn)
and contributors, at [Overextended](https://github.com/overextended). Nearly all of this
resource is their work. If it is useful to you, they take
[sponsorship here](https://ko-fi.com/thelindat).

- The parts that come from ox_lib are under **LGPL-3.0-or-later**. The full text is in
  `LICENSE-ox_lib-LGPL-3.0`. Their notice is in `NOTICE.md`.
- The DPS kit in the `dps` folder is under **GPL-3.0-or-later**. The full text is in `LICENSE`.
- The fonts: Barlow Condensed and Unbounded, under the SIL Open Font License. The licence text
  for Barlow Condensed is beside the font files, in `web/public/fonts/BarlowCondensed-OFL.txt`.
  There is no licence file for Unbounded in this resource.

## Known limits

- **Not yet tried in game as one resource.**
