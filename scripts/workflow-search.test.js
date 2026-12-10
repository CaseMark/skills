const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const base = 'https://raw.githubusercontent.com/CaseMark/skills/main'
const skill = vertical => (vertical === 'med' ? 'medical' : vertical) + '-workflow-search'
const script = vertical => path.join(root, 'plugins', 'agentskills-' + vertical, 'skills', skill(vertical), 'scripts/search.sh')
const indexFile = vertical => path.join(__dirname, 'indexes', vertical + '.tsv')
const env = vertical => ({
  ...process.env,
  CASEMARK_SKILLS_INDEX: indexFile(vertical),
  CASEMARK_SKILLS_RAW_BASE: base
})
const run = (vertical, ...args) => spawnSync('bash', [script(vertical), ...args], { encoding: 'utf8', env: env(vertical) })

test('each index contains only its vertical, with case.dev in legal', () => {
  const platformSkills = fs.readdirSync(path.join(root, 'skills/casedev'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(root, 'skills/casedev', entry.name, 'SKILL.md')))
    .map(entry => entry.name).sort()
  for (const vertical of ['legal', 'med', 'finance', 'capital']) {
    const platformHits = []
    for (const row of fs.readFileSync(indexFile(vertical), 'utf8').trimEnd().split('\n')) {
      const [slug, domain] = row.split('\t', 2)
      if (vertical === 'legal' && domain === 'casedev') platformHits.push(slug)
      else assert.equal(domain, vertical)
    }
    if (vertical === 'legal') assert.deepEqual(platformHits.sort(), platformSkills)
  }
})

for (const [vertical, query, expected] of [
  ['legal', 'deposition summary', 'deposition-summary'],
  ['legal', 'summarize depositions', 'deposition-summary'],
  ['finance', 'securities risk', 'managing-securities-lending'],
  ['legal', 'medical chronology', 'medical-record-chronology'],
  ['legal', 'demand letter', 'demand-letter'],
  ['med', 'acute stroke', 'managing-acute-stroke'],
  ['capital', 'buyout commercial diligence', 'conducting-buyout-commercial-diligence']
]) {
  test('ranks relevant ' + vertical + ' workflows for: ' + query, async t => {
    const result = run(vertical, query, '5')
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

    const { searchWorkflows } = await import('./workflow-search.mjs')
    const calls = []
    const jsHits = await searchWorkflows({ vertical, query, fetchImpl: async url => {
      calls.push(url)
      return new Response(fs.readFileSync(indexFile(vertical)))
    } })
    assert.deepEqual(calls, [base + '/scripts/indexes/' + vertical + '.tsv'])
    assert.deepEqual(jsHits.map(hit => [hit.slug, hit.vertical, hit.score.toFixed(4), hit.description, hit.url]), hits)
  })
}

test('rejects invalid arguments and returns no results for an unknown term', () => {
  const invalid = run('legal', 'deposition summary', '0')
  assert.equal(invalid.status, 2)
  assert.match(invalid.stderr, /^Usage:/)
  const noMatch = run('legal', 'zzznomatchzzz')
  assert.equal(noMatch.status, 0, noMatch.stderr)
  assert.equal(noMatch.stdout, '')
})
