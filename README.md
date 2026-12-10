# CaseMark Agent Skills

Open-source agent skills for legal, medical, finance, and capital markets AI workflows and the [case.dev](https://case.dev) platform.

This repository contains five categories of skills:

| Directory | Audience | Description |
|-----------|----------|-------------|
| `skills/legal/` | Legal professionals & legal AI builders | 874 skills for legal tasks (deposition summarization, motion drafting, etc.). Embedded into a vector DB on merge to power the [agentskills.legal](https://agentskills.legal) website and Legal Agent Skills API. |
| `skills/med/` | Healthcare professionals & health AI builders | 400 skills across 20 medical subgroups (emergency medicine, cardiology, oncology, surgery, etc.). Structured agentic workflows for processing and synthesizing healthcare information. |
| `skills/finance/` | Financial professionals & fintech builders | 400 skills across 20 finance subgroups (accounting, tax, insurance, banking, wealth management, FP&A, etc.). Consumer and corporate finance workflows. |
| `skills/capital/` | Institutional investors & capital markets builders | 400 skills across 20 capital subgroups (M&A, VC, PE, fund formation, structured finance, capital markets, etc.). Institutional capital deployment and deal-making workflows. |
| `skills/casedev/` | case.dev developers | Skills for building on the case.dev platform (vaults, OCR, transcription, search). File-based, consumed directly by Claude Code or any agent. |

## Quick Start

### Claude Code

Add the marketplace in Claude Code, install the plugins you want, then run `/reload-plugins`:

```text
/plugin marketplace add CaseMark/skills
/plugin install agentskills-legal@casemark-skills
/plugin install agentskills-med@casemark-skills
/plugin install agentskills-finance@casemark-skills
/plugin install agentskills-capital@casemark-skills
/reload-plugins
```

If you installed the original all-in-one plugin, run `/plugin update agentskills-legal@casemark-skills` before reloading. The old plugin uses a retired index URL.

| Plugin | Router skill | Catalog |
|--------|--------------|---------|
| `agentskills-legal` | `/agentskills-legal:legal-workflow-search` | Legal practice and case.dev |
| `agentskills-med` | `/agentskills-med:medical-workflow-search` | Clinical care and healthcare |
| `agentskills-finance` | `/agentskills-finance:finance-workflow-search` | Finance, accounting, and financial risk |
| `agentskills-capital` | `/agentskills-capital:capital-workflow-search` | Capital markets, transactions, and institutional investing |

Each plugin includes one router skill and downloads only its own index. From a checkout, run the bundled script in a Bash environment with curl and awk:

```bash
bash plugins/agentskills-legal/skills/legal-workflow-search/scripts/search.sh "deposition summary" 5
```

The script downloads a static index over HTTPS from GitHub, ranks it locally with BM25, and prints each result's slug, vertical, score, description, and raw SKILL.md URL. No MCP server or API key is required, and search terms are never sent to GitHub. The GitHub marketplace is separate from the Claude directory.

### Search without a shell

Para or another JavaScript app can import [workflow-search.mjs](scripts/workflow-search.mjs) and run the same search without Bash, curl, awk, or a hosted search API. The module uses standard `fetch` in browsers and Node.js 20+:

```js
import { searchWorkflows } from './scripts/workflow-search.mjs'

const hits = await searchWorkflows({ vertical: 'med', query: 'acute stroke', limit: 5 })
if (hits.length) {
  const response = await fetch(hits[0].url)
  if (!response.ok) throw new Error(`Could not load skill: ${response.status}`)
  const skillMarkdown = await response.text()
}
```

The supported indexes are `legal`, `med`, `finance`, and `capital`. The `legal` index also includes the case.dev catalog. Apps that already cache an index can pass its TSV text to `rankWorkflows(index, query)` to search without another fetch.

After editing canonical skills or the shell template, run `node scripts/build-workflow-indexes.mjs`. CI checks both the indexes and the generated plugin scripts.

### Install individual skills

To install individual skills without the plugin:

```bash
# Clone the repo
git clone https://github.com/CaseMark/skills.git

# Copy specific skills to your Claude Code skills directory
cp -r skills/casedev/setup ~/.claude/skills/setup
cp -r skills/casedev/vaults ~/.claude/skills/vaults
```

### Claude.ai

1. Download or clone this repo
2. Zip individual skill folders (e.g., `skills/casedev/vaults/`)
3. Upload via **Settings > Capabilities > Skills**

### Claude API

Use the `/v1/skills` endpoint or the `container.skills` parameter in Messages API requests.

## Available Skills

### case.dev Platform Skills

| Skill | Description |
|-------|-------------|
| [setup](skills/casedev/setup/) | Install CLI, authenticate, diagnostics, focus targets, job tracker, API routes |
| [vaults](skills/casedev/vaults/) | Encrypted document vaults: create, upload, download, semantic search |
| [ocr](skills/casedev/ocr/) | Document OCR: process PDFs/images, word-level positional data |
| [transcription](skills/casedev/transcription/) | Audio/video transcription with speaker diarization |
| [search](skills/casedev/search/) | Web, legal, case law, patent, vault, and skills KB search |
| [using-matter-md](skills/casedev/using-matter-md/) | Operational guidance for reading and updating MATTER.md durable matter context during legal work |
| [building-matter-md-clients](skills/casedev/building-matter-md-clients/) | Spec and implementation guidance for adding MATTER.md support to an agent harness |

### Legal Skills

See [skills/legal/](skills/legal/) for 874 legal practice skills. These are also searchable via the [agentskills.legal](https://agentskills.legal) website and the Legal Agent Skills MCP.

### Medical Skills (400 skills)

See [skills/med/](skills/med/) for 400 healthcare and medical skills organized across 20 subgroups:

| Subgroup | Skills | Examples |
|----------|--------|----------|
| Emergency Medicine | 20 | ED triage, trauma assessment, stroke pathways, sepsis bundles |
| Hospital Medicine | 20 | Admission orders, discharge summaries, daily rounds, handoffs |
| Primary Care | 20 | Wellness visits, chronic disease management, preventive screening |
| Surgery | 20 | Operative reports, pre-op planning, post-op orders, wound care |
| Radiology | 20 | Chest X-ray, CT/MRI interpretation, tumor response, RADS classification |
| Pathology | 20 | Surgical pathology, cytology, molecular testing, flow cytometry |
| Pharmacy | 20 | Drug interactions, anticoagulation, antimicrobial stewardship, PK dosing |
| Oncology | 20 | Cancer staging, chemo toxicity, tumor boards, survivorship care |
| Psychiatry | 20 | Psychiatric evaluation, suicide risk, psychotropics, capacity assessment |
| Cardiology | 20 | ECG interpretation, echocardiography, heart failure, atrial fibrillation |
| Obstetrics & Gynecology | 20 | Prenatal care, fetal monitoring, labor management, gynecologic screening |
| Pediatrics | 20 | Newborn assessment, developmental milestones, immunizations, pediatric fever |
| Medical Coding & Billing | 20 | ICD-10/CPT coding, E/M coding, DRG optimization, compliance audits |
| Clinical Research | 20 | Trial design, IRB submissions, meta-analysis, regulatory submissions |
| Nursing | 20 | Nursing assessments, care plans, medication administration, wound care |
| Healthcare Compliance | 20 | HIPAA auditing, Stark Law, Anti-Kickback, EMTALA, accreditation |
| Health Informatics | 20 | Clinical terminology mapping, EHR implementation, CDS design, NLP |
| Public Health | 20 | Disease surveillance, outbreak investigation, vaccination campaigns |
| Dental Medicine | 20 | Dental exams, treatment planning, periodontal assessment, oral surgery |
| Rehabilitation Medicine | 20 | Functional assessment, gait analysis, neuro rehab, PT/OT/speech |

### Finance Skills (400 skills)

See [skills/finance/](skills/finance/) for 400 consumer and corporate finance skills organized across 20 subgroups:

| Subgroup | Skills | Examples |
|----------|--------|----------|
| Equity Research | 20 | Earnings call analysis, financial ratios, valuation models, investment theses |
| Fixed Income | 20 | Bond structures, credit analysis, yield curves, structured products |
| Investment Banking | 20 | Pitch books, M&A analysis, LBO models, fairness opinions |
| Private Equity | 20 | Deal evaluation, IC memos, portfolio monitoring, exit strategies |
| Asset Management | 20 | Portfolio construction, performance attribution, factor analysis, rebalancing |
| Risk Management | 20 | VaR calculation, stress testing, counterparty risk, operational risk |
| Financial Compliance | 20 | AML screening, KYC review, trade surveillance, regulatory examinations |
| Corporate Finance | 20 | Financial projections, capital structure, cash flow forecasting, hedging |
| Accounting | 20 | Revenue recognition, month-end close, SOX compliance, SEC reporting |
| Real Estate Finance | 20 | Property valuation, REIT analysis, loan underwriting, cap rate analysis |
| Insurance | 20 | Underwriting analysis, loss reserves, catastrophe risk, reinsurance |
| Quantitative Finance | 20 | Option pricing, volatility surfaces, derivatives risk, Monte Carlo |
| Financial Technology | 20 | Payment flows, fintech evaluation, digital lending, blockchain analysis |
| Tax | 20 | Corporate tax structures, transfer pricing, international tax, M&A tax |
| Wealth Management | 20 | Financial planning, estate planning, retirement income, charitable giving |
| Fund Operations | 20 | NAV calculation, fund accounting, investor reporting, trade operations |
| FP&A | 20 | Annual operating plans, variance analysis, rolling forecasts, dashboards |
| Commercial Banking | 20 | Loan underwriting, credit approval, trade finance, SBA lending |
| Sustainable Finance | 20 | ESG scoring, carbon footprints, green bonds, climate scenarios |
| Economic Analysis | 20 | Economic indicators, monetary policy, inflation dynamics, country risk |

### Capital Skills (400 skills)

See [skills/capital/](skills/capital/) for 400 institutional capital deployment skills organized across 20 subgroups:

| Subgroup | Skills | Examples |
|----------|--------|----------|
| Mergers and Acquisitions | 20 | Target screening, CIMs, synergy analysis, PMI planning |
| Venture Capital | 20 | Deal flow screening, term sheets, cap tables, portfolio support |
| Private Equity | 20 | LBO modeling, value creation plans, add-on analysis, exit timing |
| Growth Equity | 20 | SaaS metrics, pre-IPO readiness, minority protections, PLG analysis |
| Equity Capital Markets | 20 | IPO execution, book building, roadshows, direct listings |
| Debt Capital Markets | 20 | Bond offerings, loan syndication, covenant analysis, leveraged finance |
| Structured Finance | 20 | ABS/MBS/CLO structuring, waterfall modeling, collateral analysis |
| Distressed and Restructuring | 20 | Chapter 11 recovery, DIP financing, liquidity analysis, 363 sales |
| Secondaries and GP-Led | 20 | LP interest pricing, continuation vehicles, tender offers |
| Fund Formation and Structuring | 20 | LPA terms, carry mechanics, fund vehicles, tax structuring |
| Investor Relations and LP Reporting | 20 | Capital calls, distributions, performance reporting, AGMs |
| Infrastructure and Project Finance | 20 | PPP, concessions, project modeling, construction risk |
| Real Assets and Natural Resources | 20 | Mining, energy, commodities, royalty streams |
| Credit and Institutional Lending | 20 | Direct lending, leveraged loans, credit fund operations |
| Public Markets and Trading | 20 | Market microstructure, execution algorithms, TCA |
| Derivatives and Structured Products | 20 | Options, swaps, hedging programs, XVA |
| Cross-Border Capital | 20 | Sovereign risk, FX, international deal structuring |
| Capital Allocation and Corporate Strategy | 20 | ROIC frameworks, strategic alternatives, buybacks |
| Activist and Event-Driven Investing | 20 | Activist campaigns, merger arb, special situations |
| Quantitative Capital Strategies | 20 | Factor models, stat arb, systematic investing |

## Prerequisites

The case.dev skills require the `casedev` CLI:

```bash
# macOS
brew install casemark/casedev/casedev

# macOS + Linux
curl -fsSL https://raw.githubusercontent.com/CaseMark/homebrew-casedev/main/install.sh | sh
```

Authenticate:

```bash
export CASE_API_KEY=sk_case_YOUR_KEY           # env var (best for agents)
casedev auth set-key --api-key sk_case_YOUR_KEY # stored in config
```

Verify: `casedev doctor --json`

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose new skills or improve existing ones.

## Skill Format

Every skill is a directory with a `SKILL.md` file following the [Agent Skills specification](https://agentskills.io/specification). See [spec/SKILL-SPEC.md](spec/SKILL-SPEC.md) for our authoring standard and [template/SKILL.md](template/SKILL.md) for a starter template.

## How It Works

```
PR opened → skill-qa.yml validates format + quality
                    ↓
            PR merged to main
           /        |          \
skills/legal/**  skills/med/**   skills/casedev/**
skills/finance/** skills/capital/**
      ↓                              ↓
legal-embed.yml                Nothing extra.
(embed → pgvector)             Files are the product.
      ↓
Powers:
- agentskills.legal website
- Legal Agent Skills MCP
- case.dev Legal Skills API
```

## Links

- [case.dev](https://case.dev)
- [agentskills.legal](https://agentskills.legal)
- [agentskills.med](https://agentskills.med) (coming soon)
- [agentskills.finance](https://agentskills.finance) (coming soon)
- [agentskills.capital](https://agentskills.capital) (coming soon)
- [Agent Skills Specification](https://agentskills.io/specification)
- [Claude Skills Best Practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

## License

Apache 2.0 — see [LICENSE](LICENSE).
