// doorbell-loop
// A tiny deterministic event loop that models when a doorbell "rings".
//
// The loop is event-driven: it runs on a pulse (the "heartbeat") every
// `ringEveryMs` milliseconds, offset by an optional `phaseMs`. Each tick it
// computes whether the doorbell is ringing right now and when the next
// heartbeat (and thus the next ring) will happen.
//
// Everything in this module is pure and deterministic:
//   - no timers are started here,
//   - no randomness,
//   - no I/O.
// The same inputs always produce the same outputs, which makes the whole
// project easy to test and safe to demo in front of a class.

function assertFiniteNumber(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number`)
  }
}

function assertPositiveFiniteNumber(name, value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive finite number`)
  }
}

/**
 * Return the smallest ring time that is strictly after `nowMs`.
 *
 * Rings happen at `phaseMs + k * ringEveryMs` for every integer k >= 0, so
 * with the default `phaseMs = 0` the doorbell rings at 0, 1000, 2000, ...
 *
 * @param {number} nowMs        current time (unix milliseconds)
 * @param {number} ringEveryMs  heartbeat / ring interval
 * @param {number} [phaseMs]    phase offset (default 0)
 * @returns {number}            next ring timestamp, strictly after nowMs
 */
export function nextRingAt(nowMs, ringEveryMs, phaseMs = 0) {
  assertFiniteNumber("nowMs", nowMs)
  assertPositiveFiniteNumber("ringEveryMs", ringEveryMs)
  assertFiniteNumber("phaseMs", phaseMs)

  const k = Math.floor((nowMs - phaseMs) / ringEveryMs) + 1
  return phaseMs + k * ringEveryMs
}

/**
 * Count how many times the doorbell rings inside the half-open window
 * [startMs, endMs].
 *
 * The count is inclusive of both edges: a ring exactly at `startMs` or at
 * `endMs` is counted.
 *
 * @param {number} startMs      window start (unix milliseconds)
 * @param {number} endMs        window end (unix milliseconds)
 * @param {number} ringEveryMs  heartbeat / ring interval
 * @param {number} [phaseMs]    phase offset (default 0)
 * @returns {number}            number of rings in the window
 */
export function ringsInWindow(startMs, endMs, ringEveryMs, phaseMs = 0) {
  assertFiniteNumber("startMs", startMs)
  assertFiniteNumber("endMs", endMs)
  assertPositiveFiniteNumber("ringEveryMs", ringEveryMs)
  assertFiniteNumber("phaseMs", phaseMs)

  if (endMs < startMs) return 0

  // First ring at or after the window start: ring times are strict,
  // so take the first ring strictly after (startMs - 1).
  const firstRing = nextRingAt(startMs - 1, ringEveryMs, phaseMs)
  if (firstRing > endMs) return 0

  // Last ring at or before the window end (greatest k such that
  // phaseMs + k * ringEveryMs <= endMs).
  const lastK = Math.floor((endMs - phaseMs) / ringEveryMs)
  const lastRing = phaseMs + lastK * ringEveryMs

  // Every ring between firstRing and lastRing inclusive is inside the window.
  return Math.round((lastRing - firstRing) / ringEveryMs) + 1
}

/**
 * A minimal event-driven loop.
 *
 * `tick(nowMs)` is the heartbeat handler: it tells the caller whether the
 * doorbell is ringing right now and when the next heartbeat should fire so
 * the loop does not busy-spin.
 */
export class RingLoop {
  /**
   * @param {number} ringEveryMs   heartbeat / ring interval
   * @param {number} [phaseMs]     phase offset (default 0)
   */
  constructor(ringEveryMs, phaseMs = 0) {
    assertPositiveFiniteNumber("ringEveryMs", ringEveryMs)
    assertFiniteNumber("phaseMs", phaseMs)
    this.ringEveryMs = ringEveryMs
    this.phaseMs = phaseMs
  }

  /**
   * Handle one heartbeat.
   *
   * @param {number} nowMs current time (unix milliseconds)
   * @returns {{ ring: boolean, nextHeartbeatAt: number }}
   */
  tick(nowMs) {
    assertFiniteNumber("nowMs", nowMs)

    const at =
      this.phaseMs +
      Math.floor((nowMs - this.phaseMs) / this.ringEveryMs) * this.ringEveryMs

    return {
      ring: at === nowMs,
      nextHeartbeatAt: nextRingAt(nowMs, this.ringEveryMs, this.phaseMs),
    }
  }
}