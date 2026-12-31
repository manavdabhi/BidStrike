// Each team keeps one colour everywhere. Eight colours, for up to eight teams.
const COLOURS = ['#2f7bff', '#f2b33d', '#35b558', '#f56b1f', '#8b4dff', '#16b5c4', '#ec4f8b', '#b8c4dd']

export const teamColour = (team) => COLOURS[(team.id - 1) % COLOURS.length]
