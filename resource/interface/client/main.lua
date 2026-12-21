--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

---@alias IconProp 'fas' | 'far' | 'fal' | 'fat' | 'fad' | 'fab' | 'fak' | 'fass'

local keepInput = IsNuiFocusKeepingInput()

-- DPS: every screen that holds the keyboard, oldest first. Two screens can be open at once (a
-- list menu whose item opens an input box). When the top one closes, the one under it gets its
-- own focus settings back, instead of being left on screen with no keyboard.
---@type { owner: string, allowInput: boolean?, disableCursor: boolean? }[]
local held = {}

---@param owner string
local function drop(owner)
    for i = #held, 1, -1 do
        if held[i].owner == owner then table.remove(held, i) end
    end
end

---@param allowInput boolean?
---@param disableCursor boolean?
---@param owner string? the screen taking the keyboard: 'context', 'menu', 'input', 'alert', 'radial', 'skillcheck'
function lib.setNuiFocus(allowInput, disableCursor, owner)
    owner = owner or 'screen'

    if #held == 0 then keepInput = IsNuiFocusKeepingInput() end

    drop(owner)
    held[#held + 1] = { owner = owner, allowInput = allowInput, disableCursor = disableCursor }

    SetNuiFocus(true, not disableCursor)
    SetNuiFocusKeepInput(allowInput)
end

---@param owner string? the screen letting go
function lib.resetNuiFocus(owner)
    drop(owner or 'screen')

    local top = held[#held]

    if top then
        SetNuiFocus(true, not top.disableCursor)
        SetNuiFocusKeepInput(top.allowInput)
        return
    end

    SetNuiFocus(false, false)
    SetNuiFocusKeepInput(keepInput)
end
