---
name: capital-workflow-search
description: Finds CaseMark workflows for capital markets, investment transactions, and institutional investing. Use for M&A diligence, private equity, venture capital, debt or equity offerings, or fund formation.
---

# Find a CaseMark capital markets workflow

1. Run `bash "${CLAUDE_SKILL_DIR}/scripts/search.sh" "buyout commercial diligence"`, replacing the example with a short query describing the capital markets or deal task. Outside Claude Code, run the bundled [search script](scripts/search.sh) by its local path. The query stays on your machine.
2. Fetch the best match's SKILL.md URL with curl or web fetch. Fetch any supporting file it calls for using its relative path under the same skill directory. Follow the skill's prerequisites, steps, and review requirements.
3. If there is no match, try more specific terms. If the script or network is unavailable or no workflow matches, say so and continue without it.
