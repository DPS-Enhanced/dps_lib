-- The DPS look's values for Lua, in one place. These are the tokens of version 2 of the look,
-- as the DPS Look design system lists them (checked 12 December 2026).
--
-- The pages do not read this file. Each has its own style sheet, and they are close to these
-- values but not all the same: web/src/looks.css here and the HUD's hud.css use haze at 0.6,
-- a quiet cream at 0.8 and a faint cream at 0.28. Changing a value here changes nothing a
-- page draws.

DpsTheme = {
    -- words
    cream      = '#f2ead9',                   -- all text at rest, and the fill of the card in focus
    creamDim   = 'rgba(242, 234, 217, 0.72)', -- the second line on a card. On haze only.
    creamFaint = 'rgba(242, 234, 217, 0.16)', -- the back of a tag at rest
    navy       = '#0e1a2b',                   -- words on cream and on the orange fill
    -- the back of a block
    haze       = 'rgba(8, 16, 28, 0.62)',     -- every card and key hint. The game shows through it.
    hazePane   = 'rgba(8, 16, 28, 0.74)',     -- a form or a confirm box, which holds more text
    panelNear  = 'rgba(8, 16, 28, 0.9)',      -- the screen edge side of a tall panel
    -- orange: a level, the edge, the title mark, the key to press, one lead choice. Nothing else.
    fillFrom   = '#ffc24a',                   -- the start of the orange fill, and the line above a title
    edge       = '#ff8a3d',                   -- the end of the fill, and the thin line under every block
    -- levels
    low        = '#ff5c8a',                   -- a reading that is low. HUD only.
    critical   = '#e5383b',                   -- a reading that is critical, and a refusal
    -- faces
    fontLabel  = '"Barlow Condensed", Roboto, Arial, sans-serif', -- labels: slanted narrow capitals
    fontBody   = 'Roboto, Arial, sans-serif',                     -- the second line, typed text
    fontNumber = 'Unbounded, Roboto, Arial, sans-serif',          -- numbers read at a glance
    -- corners, in px on a screen 1080 high
    cornerBlock = 11, -- the outer corners of a column of cards, and a key hint
    cornerPhoto = 8,
    cornerTag   = 5,
    cornerMark  = 3,
}

---Returns a copy, so a caller cannot change the shared table by accident.
---@return table<string, string|number>
function GetTheme()
    local copy = {}
    for k, v in pairs(DpsTheme) do copy[k] = v end
    return copy
end

---Converts '#rrggbb' to r, g, b numbers (0-255) for natives such as DrawRect or SetTextColour.
---Only for the values written as '#rrggbb'. The haze and dim values are 'rgba(...)' and are for pages.
---@param hex string
---@return integer r, integer g, integer b
function HexToRgb(hex)
    hex = hex:gsub('#', '')
    return tonumber(hex:sub(1, 2), 16), tonumber(hex:sub(3, 4), 16), tonumber(hex:sub(5, 6), 16)
end
