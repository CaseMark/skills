import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { terms } from './workflow-search.mjs'

const scripts = path.dirname(fileURLToPath(import.meta.url))
const repo = path.dirname(scripts)
const root = path.join(repo, 'skills')
const template = fs.readFileSync(path.join(scripts, 'workflow-search.sh.in'), 'utf8')
const check = process.argv[2] === '--check'
const plugins = {
  legal: 'legal-workflow-search',
  med: 'medical-workflow-search',
  finance: 'finance-workflow-search',
  capital: 'capital-workflow-search'
}

function directories(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
}

function tokens(text) {
  return terms(text).join(' ')
}

const rows = new Map(Object.keys(plugins).map(vertical => [vertical, []]))
for (const vertical of directories(root)) {
  const index = rows.get(vertical === 'casedev' ? 'legal' : vertical)
  if (!index) throw new Error('No search index defined for: ' + vertical)
  for (const slug of directories(path.join(root, vertical))) {
    const file = path.join(root, vertical, slug, 'SKILL.md')
    if (!fs.lstatSync(file, { throwIfNoEntry: false })?.isFile()) continue
    const markdown = fs.readFileSync(file, 'utf8')
    const header = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    const frontmatter = header?.[1] || ''
    const name = frontmatter.match(/^name:[ \t]*(.+)$/m)?.[1].trim() || slug
    const description = (frontmatter.match(/^description:[ \t]*([^\r\n]*(?:\r?\n(?:[ \t]+[^\r\n]*|(?=\r?$)))*)/m)?.[1] || '')
      .trim().replace(/^[>|][+-]?\s+/, '').replace(/^['"]|['"]$/g, '').replace(/\s+/g, ' ')
    const body = markdown.slice(header?.[0].length || 0)
    const headings = [...body.matchAll(/^#{1,6}[ \t]+(.+)$/gm)].map(match => match[1]).join(' ')
    const title = tokens(name) === tokens(slug) ? tokens(slug) : tokens(name + ' ' + slug)
    index.push([slug, vertical, description, title, tokens(description), tokens(headings), tokens(body)].join('\t'))
  }
}

function output(file, content, executable = false) {
  const filename = path.join(repo, file)
  if (check) {
    if (!fs.existsSync(filename) || fs.readFileSync(filename, 'utf8') !== content ||
        (executable && !(fs.statSync(filename).mode & 0o100))) {
      console.error(file + ' is stale. Run node scripts/build-workflow-indexes.mjs.')
      process.exitCode = 1
    }
    return
  }
  fs.mkdirSync(path.dirname(filename), { recursive: true })
  fs.writeFileSync(filename, content)
  if (executable) fs.chmodSync(filename, 0o755)
}

for (const [vertical, skill] of Object.entries(plugins)) {
  const index = rows.get(vertical)
  output('scripts/indexes/' + vertical + '.tsv', index.join('\n') + '\n')
  output('plugins/agentskills-' + vertical + '/skills/' + skill + '/scripts/search.sh',
    template.replace('@VERTICAL@', vertical), true)
  if (!process.exitCode) console.log(vertical + ': ' + index.length + ' skills; ' + (check ? 'generated files current.' : 'generated files written.'))
}
