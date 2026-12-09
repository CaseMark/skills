#!/bin/bash
set -euo pipefail

if [[ $# -lt 1 || $# -gt 2 || ! $1 =~ [a-zA-Z0-9] || ! ${2:-5} =~ ^([1-9]|1[0-9]|20)$ ]]; then
  printf 'Usage: search.sh "<query>" [k (1-20)]\n' >&2
  exit 2
fi

base=${CASEMARK_SKILLS_RAW_BASE:-https://raw.githubusercontent.com/CaseMark/skills/main}
export CASEMARK_SEARCH_QUERY="$1"

rank() {
  LC_ALL=C awk -v limit="${2:-5}" -v base="${base%/}" '
    function stem(word) {
      if (length(word) >= 5 && word ~ /ies$/) sub(/ies$/, "y", word)
      else if (length(word) >= 5 && word ~ /(sses|shes|ches|xes|zes)$/) sub(/es$/, "", word)
      else if (length(word) >= 4 && word ~ /s$/ && word !~ /(ss|us|is)$/) sub(/s$/, "", word)
      return word
    }
    BEGIN {
      FS = OFS = "\t"
      n = split(tolower(ENVIRON["CASEMARK_SEARCH_QUERY"]), terms, /[^a-z0-9]+/)
      for (i = 1; i <= n; i++) if (terms[i] != "") wanted[stem(terms[i])] = 1
      weights[4] = 8; weights[5] = 3; weights[6] = 2; weights[7] = 1
    }
    NF == 7 {
      d = ++docs
      slug[d] = $1; vertical[d] = $2; description[d] = $3
      for (f = 4; f <= 7; f++) {
        len = split($f, tokens, " ")
        lengths[d, f] = len
        total[f] += len
        for (i = 1; i <= len; i++)
          if (tokens[i] in wanted) counts[d, f, tokens[i]]++
      }
      for (term in wanted)
        if (counts[d, 4, term] || counts[d, 5, term] || counts[d, 6, term] || counts[d, 7, term])
          df[term]++
    }
    END {
      for (term in df) {
        idf = log(1 + (docs - df[term] + 0.5) / (df[term] + 0.5))
        for (d = 1; d <= docs; d++) {
          tf = 0
          for (f = 4; f <= 7; f++)
            if (counts[d, f, term])
              tf += weights[f] * counts[d, f, term] / (0.25 + 0.75 * lengths[d, f] * docs / total[f])
          if (tf) score[d] += idf * 2.2 * tf / (1.2 + tf)
        }
      }
      for (i = 1; i <= limit; i++) {
        best = 0
        for (d in score)
          if (!best || score[d] > score[best] || (score[d] == score[best] && slug[d] < slug[best])) best = d
        if (!best) break
        url = base "/skills/" vertical[best] "/" slug[best] "/SKILL.md"
        print slug[best], vertical[best], sprintf("%.4f", score[best]), description[best], url
        delete score[best]
      }
    }
  '
}

if [[ -n ${CASEMARK_SKILLS_INDEX:-} ]]; then
  rank "$@" < "$CASEMARK_SKILLS_INDEX"
else
  curl -fsSL --compressed --max-time 60 "${base%/}/scripts/legal-workflow-index.tsv" | rank "$@"
fi
