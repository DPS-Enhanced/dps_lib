local debug_getinfo = debug.getinfo
local loadStatus = 'ox_lib has not yet loaded.'

function noop() end

-- DPS: this resource is called dps_lib, and every other resource asks for its functions by
-- the name ox_lib, as exports.ox_lib:notify(...) or through '@ox_lib/init.lua'.
--
-- One resource calls another's function through a hidden event named for the resource and
-- the function. The manifest's `provide 'ox_lib'` makes the server start this resource and
-- find its files under that name. It does not cover those events. So each function this
-- resource offers is also offered under the name ox_lib, by listening on the event a caller
-- of ox_lib fires. A caller gets the very same function back either way.
local ANSWERS_TO <const> = 'ox_lib'
local thisResource <const> = GetCurrentResourceName()

if thisResource ~= ANSWERS_TO then
    local how = getmetatable(exports)

    -- If the game ever stops letting a resource see how `exports` works, say so plainly at
    -- start. Without this, every other resource fails with "no such export" and no clue why.
    if type(how) ~= 'table' or type(how.__call) ~= 'function' then
        error(('^1%s cannot offer its functions under the name %s on this build of the game.^0'):format(thisResource, ANSWERS_TO))
    end

    local offer = how.__call

    how.__call = function(self, name, fn)
        offer(self, name, fn)

        AddEventHandler(('__cfx_export_%s_%s'):format(ANSWERS_TO, name), function(setCallback)
            setCallback(fn)
        end)
    end
end

-- Where this resource's own files are, as the game names them. ox_lib looked for its own name
-- here, written out. This build looks for whatever the resource is called.
local ownFiles <const> = ('@%s/resource'):format(thisResource)

lib = setmetatable({
    name = thisResource,
    context = IsDuplicityVersion() and 'server' or 'client',
}, {
    __newindex = function(self, key, fn)
        rawset(self, key, fn)

        if debug_getinfo(2, 'S').short_src:find(ownFiles, 1, true) then
            exports(key, fn)
        end
    end,

    __index = function(self, key)
        local dir = ('imports/%s'):format(key)
        local chunk = LoadResourceFile(self.name, ('%s/%s.lua'):format(dir, self.context))
        local shared = LoadResourceFile(self.name, ('%s/shared.lua'):format(dir))

        if shared then
            chunk = (chunk and ('%s\n%s'):format(shared, chunk)) or shared
        end

        if chunk then
            local fn, err = load(chunk, ('@@ox_lib/%s/%s.lua'):format(key, self.context))

            if not fn or err then
                return error(('\n^1Error importing module (%s): %s^0'):format(dir, err), 3)
            end

            rawset(self, key, fn() or noop)

            return self[key]
        end
    end
})

function lib.hasLoaded() return loadStatus end

cache = {
    resource = lib.name,
    game = GetGameName(),
}

if not LoadResourceFile(lib.name, 'web/build/index.html') then
    local err =
    '^1Unable to load UI. Build ox_lib or download the latest release.\n	^3https://github.com/overextended/ox_lib/releases/latest/download/ox_lib.zip^0'
    loadStatus = err

    error(err)
end

load(LoadResourceFile(lib.name, 'require.lua'), '@@ox_lib/require.lua')()

loadStatus = true
