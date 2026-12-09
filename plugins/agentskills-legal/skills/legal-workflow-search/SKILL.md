---
name: legal-workflow-search
description: Finds and loads CaseMark workflows for legal, medical, finance, capital markets, and case.dev tasks. Use before starting work in any of these domains.
---

# Find a CaseMark workflow

1. Run `bash "${CLAUDE_SKILL_DIR}/scripts/search.sh" "deposition summary"`, replacing the example query with a short description of the task and desired deliverable. Outside Claude Code, run the bundled [search script](scripts/search.sh) by its local path. It downloads the public index and ranks results locally without sending your query.
2. Choose the best result and fetch its SKILL.md URL with curl or web fetch. If the skill calls for a supporting file, fetch it using its relative path under the same skill directory. Follow the skill's prerequisites, steps, and review requirements.
3. If there is no match, try more specific terms. If the script or network is unavailable or no workflow matches, say so and continue without it.

Do not clone the repository to look up a skill.
