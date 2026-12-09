const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '../skills')
const output = path.join(__dirname, 'legal-workflow-index.tsv')

function directories(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
}

function stem(word) {
  if (word.length >= 5 && /ies$/.test(word)) return word.slice(0, -3) + 'y'
  if (word.length >= 5 && /(sses|shes|ches|xes|zes)$/.test(word)) return word.slice(0, -2)
  if (word.length >= 4 && /s$/.test(word) && !/(ss|us|is)$/.test(word)) return word.slice(0, -1)
  return word
}

function tokens(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || []).map(stem).join(' ')
}

const rows = []
for (const vertical of directories(root)) {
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
    rows.push([slug, vertical, description, title, tokens(description), tokens(headings), tokens(body)].join('\t'))
  }
}

const tsv = rows.join('\n') + '\n'
if (process.argv[2] === '--check') {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== tsv) {
    console.error('Search index is stale. Run node scripts/build-legal-workflow-index.js.')
    process.exitCode = 1
  } else {
    console.log('Search index is current (' + rows.length + ' skills).')
  }
} else {
  fs.writeFileSync(output, tsv)
  console.log('Wrote search index for ' + rows.length + ' skills.')
}
