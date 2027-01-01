// Rare visitors in the landing page flock: an easter egg, so deliberately unlabelled.
export type VisitorKind = {
  color: string
  speed: number // px per second
  reach: number // how far its lines and effect extend, in px
  sway: number // how much its heading counts against a regular dot's 1
  pull: number // px per second that draws nearby dots along
  drag: number // nearby dots move at this fraction of their pace
  rest: { from: number; until: number; speed: number } | null // seconds into the visit
}

export const VISITOR_KINDS: VisitorKind[] = [
  // Guide: others turn to follow it.
  {
    color: "#059669",
    speed: 18,
    reach: 170,
    sway: 8,
    pull: 7,
    drag: 1,
    rest: null,
  },
  // Connector: quick, and links across wider gaps.
  {
    color: "#d97706",
    speed: 42,
    reach: 230,
    sway: 1,
    pull: 0,
    drag: 1,
    rest: null,
  },
  // Anchor: settles for a while, and those nearby slow down and linger.
  {
    color: "#8b5cf6",
    speed: 24,
    reach: 170,
    sway: 1,
    pull: 0,
    drag: 0.3,
    rest: { from: 8, until: 32, speed: 2 },
  },
]

export const FIRST_VISIT = { min: 15, max: 30 } // seconds after the page opens
export const BETWEEN_VISITS = { min: 45, max: 90 } // seconds after one leaves
