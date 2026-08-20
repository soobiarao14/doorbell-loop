// Doorbell Loop - deterministic demo
//
// Prints a short heartbeat timeline for the RingLoop so a teacher can show
// the loop firing without any randomness or I/O beyond console output.
//
// Run with:  npm run demo

import { RingLoop, ringsInWindow } from "../src/doorbell.js"
// sync: second heartbeat - reviewer should re-check after this push

const RING_EVERY = 1000 // one ring per "second" of the model clock
const PHASE = 250 // heartbeat phase offset, exactly like a scheduled offset

const loop = new RingLoop(RING_EVERY, PHASE)

console.log("Doorbell Loop heartbeat timeline")
console.log("----------------------------------")
let now = 0
for (let i = 0; i < 12; i++) {
  const tick = loop.tick(now)
  if (tick.ring) {
    console.log(`  t=${String(now).padStart(5)}  RING!  (next heartbeat at ${tick.nextHeartbeatAt})`)
  } else {
    console.log(`  t=${String(now).padStart(5)}  quiet  (next heartbeat at ${tick.nextHeartbeatAt})`)
  }
  now = tick.nextHeartbeatAt
}

console.log("")
console.log("Rings in the first 2 seconds (t=0..2000):")
console.log(`  -> ${ringsInWindow(0, 2000, RING_EVERY, PHASE)} rings`)

console.log("")
console.log("Done.")