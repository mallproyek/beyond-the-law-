import assert from 'node:assert'
import { verdict } from './src/case.js'
assert.equal(verdict(2, 0, true)[0], 'TIDAK BERSALAH')
assert.equal(verdict(2, 0, false)[0], 'BUKTI TIDAK CUKUP')
assert.equal(verdict(0, 0, true)[0], 'BERSALAH')
assert.equal(verdict(1, 3, true)[0], 'BERSALAH')
console.log('aturan putusan OK')
