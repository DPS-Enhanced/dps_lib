fx_version 'cerulean'
use_experimental_fxv2_oal 'yes'
lua54 'yes'
games { 'rdr3', 'gta5' }
rdr3_warning 'I acknowledge that this is a prerelease build of RedM, and I am aware my resources *will* become incompatible once RedM ships.'

name 'dps_lib'
author 'DPS Enhanced, built on ox_lib by Overextended'
description 'The DPS library: every prompt in the DPS look, the shared helpers a city needs, and a few DPS ones. Built on ox_lib by Overextended.'
repository 'https://github.com/DPS-Enhanced/dps_lib'
-- The parts that come from ox_lib keep its licence, LGPL-3.0-or-later. The DPS kit in the
-- dps folder is GPL-3.0-or-later. Both licence texts are in this folder. See NOTICE.md.
license 'LGPL-3.0-or-later AND GPL-3.0-or-later'

-- This number is the ox_lib release this build is made from, and it has to stay that way.
-- Other resources ask "is ox_lib at least version X?" and read it from here. The DPS build's
-- own number is the line under it.
version '3.42.2'
dps_version '1.0.0'

-- Every resource asks for this library by the name ox_lib: in its manifest, in
-- '@ox_lib/init.lua', and in exports.ox_lib. This resource answers to that name, so none of
-- them needs a change. Do not also run a resource that is really called ox_lib.
provide 'ox_lib'

dependencies {
    '/server:7290',
    '/onesync',
    'require'
}

fx_dependencies {
    'require: 1.0.2',
}

ui_page 'web/build/index.html'

files {
    'init.lua',
    'require.lua',
    'resource/settings.lua',
    'imports/**/client.lua',
    'imports/**/shared.lua',
    'web/build/index.html',
    'web/build/**/*',
    'locales/*.json',
    'modules/*.lua',
    'modules/**/*.lua',
    -- The shared DPS stylesheet. A page in another resource can load it:
    --   <link rel="stylesheet" href="https://cfx-nui-dps_lib/web/dps.css">
    'web/dps.css',
}

shared_script 'resource/init.lua'

shared_scripts {
    'resource/**/shared.lua',
    -- The DPS kit: the look's colours, and a job check.
    'dps/shared/theme.lua',
    'dps/shared/job.lua',
}

client_scripts {
    'resource/**/client.lua',
    'resource/**/client/*.lua',
    'dps/client/main.lua',
    'dps/client/sound.lua',
}

server_scripts {
    'imports/callback/server.lua',
    'imports/hook/shared.lua',
    'imports/registerHook/shared.lua',
    'imports/getFilesInDirectory/server.lua',
    'resource/**/server.lua',
    'resource/**/server/*.lua',
    'dps/server/main.lua',
    'dps/server/sound.lua',
}

-- The DPS kit's helpers call qbx_core and dps_hud only at the moment they are used, never as
-- this resource starts. So neither is listed above. They cannot be: both of them need this
-- library to start first.
