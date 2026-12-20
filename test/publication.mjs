import assert from 'node:assert/strict'
import { publishable, outputDir } from '../lib/publication.js'

const now = new Date('2026-01-01T00:00:00Z')
const visible = (date, draft) => publishable({draft, page:{date:new Date(date)}}, now)
assert.equal(visible('2025-12-31', true), false)
assert.equal(visible('2026-01-01', false), true)
assert.equal(visible('2026-01-01T00:00:01Z'), false)
assert.equal(visible('2026-01-02', true), false)
assert.equal(outputDir, '_site')
