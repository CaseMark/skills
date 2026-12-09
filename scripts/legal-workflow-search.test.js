const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const script = path.join(root, 'plugins/agentskills-legal/skills/legal-workflow-search/scripts/search.sh')
const base = 'https://raw.githubusercontent.com/CaseMark/skills/main'
const env = {
  ...process.env,
  CASEMARK_SKILLS_INDEX: path.join(__dirname, 'legal-workflow-index.tsv'),
  CASEMARK_SKILLS_RAW_BASE: base
}

for (const [query, expected] of [
  ['deposition summary', 'deposition-summary'],
  ['summarize depositions', 'deposition-summary'],
  ['securities risk', 'managing-securities-lending'],
  ['medical chronology', 'medical-record-chronology'],
  ['demand letter', 'demand-letter']
]) {
  test('ranks relevant workflows for: ' + query, t => {
    const result = spawnSync('bash', [script, query, '5'], { encoding: 'utf8', env })
    assert.ifError(result.error)
    assert.equal(result.status, 0, result.stderr)
    const hits = result.stdout.trim().split('\n').map(line => line.split('\t'))
    assert.equal(hits.length, 5)
    assert.ok(hits.some(([slug]) => slug === expected), 'Missing ' + expected)
    for (const [slug, vertical, score, description, url] of hits) {
      const relativePath = 'skills/' + vertical + '/' + slug + '/SKILL.md'
      assert.equal(url, base + '/' + relativePath)
      assert.ok(fs.existsSync(path.join(root, relativePath)))
      assert.ok(Number(score) > 0)
      assert.ok(description)
    }
    t.diagnostic(hits.slice(0, 3).map(([slug]) => slug).join(', '))
  })
}

test('rejects invalid arguments and returns no results for an unknown term', () => {
  const invalid = spawnSync('bash', [script, 'deposition summary', '0'], { encoding: 'utf8', env })
  assert.equal(invalid.status, 2)
  assert.match(invalid.stderr, /^Usage:/)
  const noMatch = spawnSync('bash', [script, 'zzznomatchzzz'], { encoding: 'utf8', env })
  assert.equal(noMatch.status, 0, noMatch.stderr)
  assert.equal(noMatch.stdout, '')
})
