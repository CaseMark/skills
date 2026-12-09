---
name: medical-workflow-search
description: Finds CaseMark workflows for clinical care, healthcare operations, and medical research. Use for clinical assessment, acute-care protocols, medical coding, patient safety, or clinical studies.
---

# Find a CaseMark medical workflow

1. Run `bash "${CLAUDE_SKILL_DIR}/scripts/search.sh" "acute stroke"`, replacing the example with a short query describing the clinical or healthcare task. Outside Claude Code, run the bundled [search script](scripts/search.sh) by its local path. The query stays on your machine.
2. Fetch the best match's SKILL.md URL with curl or web fetch. Fetch any supporting file it calls for using its relative path under the same skill directory. Follow the skill's prerequisites, steps, and review requirements.
3. If there is no match, try more specific terms. If the script or network is unavailable or no workflow matches, say so and continue without it.
