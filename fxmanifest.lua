fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'dps_lib'
author 'DPS Enhanced'
description 'Shared helper library for DPS Enhanced resources: the DPS look, short sounds, and a few helpers Qbox does not have'
version '0.3.0'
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

-- dps_lib has no page of its own. The short sounds play from the DPS HUD's page.

-- NUI pages in other resources can load the shared look:
--   <link rel="stylesheet" href="https://cfx-nui-dps_lib/web/dps.css">
files {
    'web/dps.css',
}

dependencies {
    'qbx_core',
    'dps_hud',
}
