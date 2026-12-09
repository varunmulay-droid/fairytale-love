/**
 * One clock uniform shared by every custom material (wind, water, mist, aurora…).
 * A single component updates it each frame; shaders read the same object.
 */
export const sharedTime = { value: 0 }
