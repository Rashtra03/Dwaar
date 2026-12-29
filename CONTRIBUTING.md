# Contributing to Dwaar

Thanks for contributing to **Dwaar** as part of **ECWOCS27**! Set up the project locally using the steps in the [README](README.md).

- **Project Admin:** [@Rashtra03](https://github.com/Rashtra03)
- **Code of Conduct:** Please read and follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## ECWOCS27 contribution workflow

To keep work fair and avoid duplicate effort, please follow these steps:

1. **Pick or propose an issue.** Browse open issues (especially `good-first-issue`, `help-wanted`, and `ecwocs27`), or open a new issue using the templates before writing code.
2. **Wait to be assigned.** Comment on the issue describing your approach and wait for the Project Admin (`@Rashtra03`) or a mentor to assign it to you before starting work. Unassigned PRs may be closed.
3. **Fork and branch.** Fork the repository and create a branch from `main`:
   - `feat/<issue-number>-short-name` for features
   - `fix/<issue-number>-short-name` for bug fixes
   - `docs/<issue-number>-short-name` for documentation
   - `test/<issue-number>-short-name` for tests
4. **Make a focused change.** Keep each pull request scoped to a single issue. Do not reformat unrelated files or refactor code outside the scope of your task.
5. **Test your changes.**
   - Run `npm test` and `npm run build`. Both must pass (CI runs them against MongoDB 8).
   - If you change the server (`server/`), add or update tests in `server/test/`.
   - If you change a screen (`client/`), include a screenshot (phone width preferred) in your PR.
6. **Open a pull request.** Fill out the PR template and reference your issue with `Closes #<issue-number>`.
7. **Respond to review.** Address feedback promptly by pushing new commits to the same branch.

## Issue labels

- `ecwocs27` — Eligible for ECWOCS27 contribution tracking
- `good-first-issue` — Beginner-friendly starter task
- `level-1` / `level-2` / `level-3` — Complexity tiers (easy / medium / hard)
- `bug` / `enhancement` / `documentation` / `testing` / `ui`

## Style

- Follow the code around your change. Short, readable functions are preferred over clever ones.
- Use the colours and classes in `client/src/index.css` before adding new ones.
- Write interface text in plain sentence case.
- Keep commit messages clear and concise (for example, `fix: handle invalid QR code format`).
- Never commit `.env` files, secrets, passwords, or real attendee data.

If you use an AI tool, read and test everything it produces. You should be able to explain every line you submit.
