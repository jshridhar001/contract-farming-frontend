<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## System Context

Before building any feature screen, read [`docs/system-context.md`](docs/system-context.md). It describes what the contract farming system does, its modules, roles, data rules and the current backend API surface. The backend lives in the sibling folder `../contract-farming-backend-final`. Its `src/db/schema/` folder is the source of truth for the data model.
