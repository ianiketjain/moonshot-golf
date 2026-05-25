/**
 * Tunable gameplay constants. All values are in pixel units unless noted.
 * BALL_RADIUS is the rendered radius; physics treats the ball as a disc
 * of this radius. POWER_SCALE converts drag pixels to per-frame velocity.
 */

export const BALL_RADIUS = 8
export const FRICTION = 0.991
export const STOP_SPEED = 0.05
export const MAX_DRAG = 180
export const MAX_POWER = 15
export const POWER_SCALE = MAX_POWER / MAX_DRAG
export const DRAG_GRAB_RADIUS = BALL_RADIUS * 3
export const HOLE_SINK_FACTOR = 0.85
