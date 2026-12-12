-- dps_lib: sounds, the player's side. The server decides who hears what (see server/sound.lua).
-- This only hands the sound to the DPS HUD, whose page plays it. dps_lib has no page of its own:
-- every page a resource opens is one more layer over the game, even when it shows nothing.

RegisterNetEvent('dps_lib:client:sound', function(name, volume)
    -- From the server only. Another resource on this player's game cannot fire it.
    if GetInvokingResource() then return end
    if type(name) ~= 'string' or type(volume) ~= 'number' then return end

    -- The HUD's page plays it. With the HUD stopped there is nothing to play it, and no error.
    if GetResourceState('dps_hud') ~= 'started' then return end

    exports.dps_hud:Sound(name, volume)
end)
