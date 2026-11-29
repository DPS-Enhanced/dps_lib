fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'dps_lib'
author 'DPS Enhanced'
description 'Shared helper library for DPS Enhanced resources: the DPS look, short sounds, and a few helpers Qbox does not have'
version '0.2.0'
repository 'https://github.com/DPS-Enhanced/dps_lib'
license 'GPL-3.0-or-later'

shared_scripts {
    'shared/theme.lua',
    'shared/job.lua',
}

server_scripts {
    'server/main.lua',
    'server/sound.lua',
}

client_scripts {
    'client/main.lua',
    'client/sound.lua',
}

-- A hidden page that plays the short sounds. It shows nothing and takes no input.
ui_page 'web/sound.html'

-- NUI pages in other resources can load the shared look:
--   <link rel="stylesheet" href="https://cfx-nui-dps_lib/web/dps.css">
files {
    'web/dps.css',
    'web/sound.html',
    'web/sounds/*.ogg',
}

dependency 'qbx_core'
