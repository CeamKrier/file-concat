---
name: fileconcat-release
description: Run the FileConcat release from development to master, including the version cut, required benchmark refresh, release PR, and post-merge verification. Invoke for an authorized FileConcat release.
---

# Release FileConcat

Read the [FileConcat release runbook](../../../.claude/skills/release/SKILL.md) from this checkout before taking release actions. Follow its branch, CI, benchmark, and release verification steps. The repository owner merges the PR. Use the current session's permissions for external actions, and use `--body-file` for the PR body.
