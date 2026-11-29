-- dps_lib: sounds, the player's side. The server decides who hears what (see server/sound.lua).
-- This only hands the sound to the hidden page that plays it.

RegisterNetEvent('dps_lib:client:sound', function(name, volume)
    -- From the server only. Another resource on this player's game cannot fire it.
    if GetInvokingResource() then return end
    if type(name) ~= 'string' or type(volume) ~= 'number' then return end

    SendNUIMessage({ action = 'sound', name = name, volume = volume })
end)
