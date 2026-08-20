import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { nextRingAt, ringsInWindow, RingLoop } from "../src/doorbell.js"

describe("nextRingAt", () => {
  it("returns the ring strictly after now for the default phase", () => {
    assert.equal(nextRingAt(0, 1000), 1000)
    assert.equal(nextRingAt(999, 1000), 1000)
    assert.equal(nextRingAt(1000, 1000), 2000)
    assert.equal(nextRingAt(2500, 1000), 3000)
  })

  it("supports a phase offset", () => {
    assert.equal(nextRingAt(0, 1000, 500), 500)
    assert.equal(nextRingAt(500, 1000, 500), 1500)
    assert.equal(nextRingAt(0, 250, 100), 100)
  })

  it("rejects malformed input", () => {
    assert.throws(() => nextRingAt("now", 1000), TypeError)
    assert.throws(() => nextRingAt(0, NaN), RangeError)
    assert.throws(() => nextRingAt(0, -1000), RangeError)
    assert.throws(() => nextRingAt(0, 0), RangeError)
    assert.throws(() => nextRingAt(Number.NaN, 1000), TypeError)
  })
})

describe("ringsInWindow", () => {
  it("counts a ring exactly at the window start", () => {
    assert.equal(ringsInWindow(0, 0, 1000), 1)
  })

  it("counts a ring exactly at the window end (inclusive upper bound)", () => {
    assert.equal(ringsInWindow(0, 1000, 1000), 2)
    assert.equal(ringsInWindow(1000, 1000, 1000), 1)
  })

  it("counts rings inside the window", () => {
    assert.equal(ringsInWindow(0, 999, 1000), 1)
    assert.equal(ringsInWindow(0, 2500, 1000), 3)
    assert.equal(ringsInWindow(0, 2999, 1000), 3)
    assert.equal(ringsInWindow(0, 3000, 1000), 4)
    assert.equal(ringsInWindow(200, 999, 1000), 0)
  })

  it("handles negative timestamps (before the unix epoch)", () => {
    assert.equal(ringsInWindow(-2000, -1000, 1000), 2)
    assert.equal(ringsInWindow(-2500, -2000, 1000), 1)
  })

  it("handles a phase offset", () => {
    assert.equal(ringsInWindow(0, 1000, 1000, 500), 1)
    assert.equal(ringsInWindow(0, 499, 1000, 500), 0)
    assert.equal(ringsInWindow(500, 500, 1000, 500), 1)
    assert.equal(ringsInWindow(500, 1499, 1000, 500), 1)
    assert.equal(ringsInWindow(500, 1500, 1000, 500), 2)
  })

  it("returns 0 when end is before start", () => {
    assert.equal(ringsInWindow(5000, 1000, 1000), 0)
  })

  it("rejects malformed input", () => {
    assert.throws(() => ringsInWindow(0, 1000, 0), RangeError)
    assert.throws(() => ringsInWindow(0, "1000", 1000), TypeError)
    assert.throws(() => ringsInWindow(Infinity, 2000, 1000), TypeError)
  })
})

describe("RingLoop", () => {
  const loop = new RingLoop(1000)

  it("rings exactly on heartbeat boundaries", () => {
    assert.deepEqual(loop.tick(0), { ring: true, nextHeartbeatAt: 1000 })
    assert.deepEqual(loop.tick(1000), { ring: true, nextHeartbeatAt: 2000 })
  })

  it("is silent between heartbeats and schedules the next one", () => {
    assert.deepEqual(loop.tick(250), { ring: false, nextHeartbeatAt: 1000 })
    assert.deepEqual(loop.tick(999), { ring: false, nextHeartbeatAt: 1000 })
  })

  it("supports a phase offset", () => {
    const phased = new RingLoop(1000, 500)
    assert.deepEqual(phased.tick(500), { ring: true, nextHeartbeatAt: 1500 })
    assert.deepEqual(phased.tick(0), { ring: false, nextHeartbeatAt: 500 })
  })

  it("rejects malformed construction", () => {
    assert.throws(() => new RingLoop(-1), RangeError)
    assert.throws(() => new RingLoop(0), RangeError)
  })
})