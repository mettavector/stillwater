const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const events = {addEventListener() {}}
const context = vm.createContext({document: events, window: events, matchMedia: () => events})
vm.runInContext(fs.readFileSync(require.resolve('./landscape.js'), 'utf8'), context)
const sky = (hour, minute = 0) => context.skyAt(new Date(2026, 11, 14, hour, minute))

test('daylight runs from 06:00 inclusive until 18:00 local time', () => {
  assert.equal(sky(5,59).night, true)
  assert.equal(sky(6).night, false)
  assert.equal(sky(17,59).night, false)
  assert.equal(sky(18).night, true)
})

test('each arc crosses overhead and the moon continues through midnight', () => {
  for (const start of [6,18]) {
    const rise = sky(start), peak = sky(start+6), set = sky(start+11,59)
    assert.ok(rise.x < peak.x && peak.x < set.x)
    assert.ok(peak.y < rise.y && peak.y < set.y)
    assert.equal(peak.x, .5)
  }
  assert.ok(sky(23,59).x < sky(0).x && sky(0).x < sky(0,1).x)
})
