const defaultRawBase = 'https://raw.githubusercontent.com/CaseMark/skills/main'
const verticals = new Set(['legal', 'med', 'finance', 'capital'])
const weights = [8, 3, 2, 1]

export function terms(text) {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || []).map(word => {
    if (/^(summaries|summari[sz](e[ds]?|ing|ations?))$/.test(word)) return 'summary'
    return word.length >= 4 && /s$/.test(word) && !/(ss|us|is)$/.test(word) ? word.slice(0, -1) : word
  })
}

export function rankWorkflows(index, query, { limit = 5, rawBase = defaultRawBase } = {}) {
  const wanted = new Set(terms(query))
  if (!wanted.size) throw new RangeError('Search query must contain letters or numbers.')
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new RangeError('Limit must be between 1 and 20.')

  const totals = weights.map(() => 0)
  const documentFrequency = new Map()
  const documents = []

  for (const row of index.split(/\r?\n/)) {
    const [slug, vertical, description, ...fields] = row.split('\t')
    if (fields.length !== weights.length) continue
    const matched = new Set()
    const stats = fields.map((field, i) => {
      const words = field ? field.split(' ') : []
      const counts = new Map()
      for (const word of words) {
        if (!wanted.has(word)) continue
        matched.add(word)
        counts.set(word, (counts.get(word) || 0) + 1)
      }
      totals[i] += words.length
      return { length: words.length, counts }
    })
    for (const word of matched) documentFrequency.set(word, (documentFrequency.get(word) || 0) + 1)
    documents.push({ slug, vertical, description, matched, stats })
  }

  const base = rawBase.replace(/\/+$/, '')
  return documents.filter(doc => doc.matched.size).map(({ slug, vertical, description, matched, stats }) => {
    let score = 0
    for (const word of matched) {
      const df = documentFrequency.get(word)
      const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5))
      const tf = stats.reduce((sum, { length, counts }, i) => {
        const count = counts.get(word)
        return count ? sum + weights[i] * count / (0.25 + 0.75 * length * documents.length / totals[i]) : sum
      }, 0)
      score += idf * 2.2 * tf / (1.2 + tf)
    }
    return { slug, vertical, score, description, url: base + '/skills/' + vertical + '/' + slug + '/SKILL.md' }
  }).sort((a, b) => b.score - a.score || (a.slug < b.slug ? -1 : Number(a.slug > b.slug))).slice(0, limit)
}

export async function searchWorkflows({ vertical, query, limit, rawBase = defaultRawBase, fetchImpl = globalThis.fetch }) {
  if (!verticals.has(vertical)) throw new RangeError('Choose a legal, med, finance, or capital index.')
  const base = rawBase.replace(/\/+$/, '')
  const response = await fetchImpl(base + '/scripts/indexes/' + vertical + '.tsv')
  if (!response.ok) throw new Error('Could not fetch the ' + vertical + ' workflow index: HTTP ' + response.status)
  return rankWorkflows(await response.text(), query, { limit, rawBase: base })
}
