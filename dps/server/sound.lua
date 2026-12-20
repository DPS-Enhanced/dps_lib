-- dps_lib: sounds.
--
-- Plays a short named sound for a player, such as the click of handcuffs. The sounds are files
-- in web/sounds in dps_hud. The DPS HUD's page plays them. dps_lib has no page of its own.
--
-- The rule: ONLY THE SERVER can play a sound on someone else.
--
-- A player's game may ask for a sound on itself, or near itself at short range, and nothing
-- more. Other scripts on the server use the two exports. The script this replaces let any
-- player play any sound on every player at any volume, which is a known way to grief a server.
--
-- It answers to the old InteractSound event names that Qbox scripts still fire, so the cuffs,
-- the speed camera and the medical script work with no change. Two of the old events are left
-- out on purpose: play on everyone, and play on a player of your choice.

---The sounds that exist. A name not on this list is never sent to anyone.
---To add one: put <name>.ogg in web/sounds in dps_hud and add the name here.
local SOUNDS <const> = {
    Cuff = true,
    Uncuff = true,
    demo = true,
    speedcamera = true,
}

local MAX_VOLUME <const> = 0.6
local DEFAULT_VOLUME <const> = 0.3
---The furthest a sound a player asked for can carry, in metres.
local MAX_ASKED_RADIUS <const> = 20.0

---@param volume any
---@return number
local function clampVolume(volume)
    volume = tonumber(volume) or DEFAULT_VOLUME
    if volume ~= volume then return DEFAULT_VOLUME end -- not a number
    return math.max(0.0, math.min(MAX_VOLUME, volume))
end

---@param target integer
---@param name string
---@param volume number
local function send(target, name, volume)
    TriggerClientEvent('dps_lib:client:sound', target, name, volume)
end

---Plays a sound for one player. For server scripts.
---@param target integer the player who hears it
---@param name string a sound from the list above
---@param volume number? 0 to 0.6. Default 0.3.
---@return boolean played false when the sound or the player does not exist
exports('PlaySound', function(target, name, volume)
    if not SOUNDS[name] or type(target) ~= 'number' or not GetPlayerName(target) then return false end

    send(target, name, clampVolume(volume))
    return true
end)

---Plays a sound for every player near a place, quieter the further away they are.
---@param coords vector3 | { x: number, y: number, z: number }
---@param radius number metres
---@param name string
---@param volume number? how loud it is at the place itself
---@return boolean played
local function playNear(coords, radius, name, volume)
    if not SOUNDS[name] then return false end

    local centre = vec3(coords.x, coords.y, coords.z)
    volume = clampVolume(volume)

    for _, id in ipairs(GetPlayers()) do
        local target = tonumber(id) --[[@as integer]]
        local ped = GetPlayerPed(target)

        if ped and ped ~= 0 then
            local distance = #(GetEntityCoords(ped) - centre)
            if distance <= radius then
                send(target, name, volume * (1.0 - distance / radius))
            end
        end
    end

    return true
end

---Plays a sound for every player near a place. For server scripts.
exports('PlaySoundNear', function(coords, radius, name, volume)
    if type(coords) ~= 'vector3' and type(coords) ~= 'table' then return false end
    radius = tonumber(radius)
    if not radius or radius <= 0 then return false end

    return playNear(coords, radius, name, volume)
end)

-- ---------------------------------------------------------------------------------------------
-- What a player's own game may ask for
-- ---------------------------------------------------------------------------------------------

---@type table<integer, { at: integer, count: integer }> source -> requests in the current window
local asked = {}

---At most 8 requests in any 5 seconds for each player.
---@param src integer
---@return boolean tooMany
local function askedTooOften(src)
    local now = os.time()
    local record = asked[src]

    if not record or now - record.at >= 5 then
        asked[src] = { at = now, count = 1 }
        return false
    end

    record.count += 1
    return record.count > 8
end

AddEventHandler('playerDropped', function()
    asked[source] = nil
end)

-- A sound on the player who asked. This is the event Qbox scripts fire.
RegisterNetEvent('InteractSound_SV:PlayOnSource', function(name, volume)
    local src = source --[[@as integer]]
    if not SOUNDS[name] or askedTooOften(src) then return end

    send(src, name, clampVolume(volume))
end)

-- A sound near the player who asked, at short range only.
RegisterNetEvent('InteractSound_SV:PlayWithinDistance', function(radius, name, volume)
    local src = source --[[@as integer]]
    if not SOUNDS[name] or askedTooOften(src) then return end

    local ped = GetPlayerPed(src)
    if not ped or ped == 0 then return end

    radius = math.max(1.0, math.min(MAX_ASKED_RADIUS, tonumber(radius) or 5.0))
    playNear(GetEntityCoords(ped), radius, name, volume)
end)
