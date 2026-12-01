---
name: custom-commit-message-order
description: >-
  Generate or rewrite git commit messages using the team's GitHub Commit
  Conventions: an approved type and scope, a concise imperative summary,
  explanatory bullets, and an optional final issue reference. Use when asked
  to write or format a commit message from staged changes, a supplied diff,
  or a supplied change summary.
---

# Goal

Generate accurate commit messages using the team's Conventional Commits format
and the exact ordering below.

Use the types and scopes from **GitHub Commit Conventions.pdf**, Coding Standards
Version 2.0, released 2025-10-03, sections 1.1 and 1.1.1. Apply the user's additional
requirements for summary length, bullet descriptions, and the final `Ref:` line.
This file contains the required conventions; access to the PDF is not needed.

# Instructions

## 1. Establish the changes

- For staged-change requests, inspect `git diff --cached --stat` and
  `git diff --cached` in the intended repository. Describe the staged changes
  only, including only the staged portions of partially staged files.
- If the user explicitly supplies a diff or change summary as the input, use it.
  Do not claim to have inspected a repository when using supplied text.
- If no staged changes exist and no alternative input was supplied, explain
  that a staged diff or change summary is needed. Do not fabricate a message.
- Ground the message in the changes and available context. Do not invent a
  motivation, test result, performance improvement, or issue identifier.

## 2. Select the commit type and scope

Use exactly one lowercase type and one lowercase scope from these lists.

| Type | Use for |
| --- | --- |
| `feat` | A new feature or user-facing capability |
| `fix` | A bug or error correction |
| `docs` | Documentation-only changes, including documentation comments |
| `style` | Formatting changes without logic changes |
| `refactor` | Code restructuring without behavior changes |
| `test` | Adding or modifying tests |
| `chore` | Routine maintenance, dependency updates, or build-script updates |

| Scope | Affected area |
| --- | --- |
| `auth` | Authentication and authorization |
| `ui` | User interface components |
| `api` | API endpoints and controllers |
| `db` | Database schemas and queries |
| `config` | Configuration files and settings |
| `deps` | Dependencies and their management |

Choose the type for the primary purpose and the most specific applicable scope.
For example, use `chore(deps)` for dependency-only updates. Do not copy extra
commit types or scopes from generic Conventional Commits examples. If no listed
scope fits, ask which permitted scope the team intends. If the staged changes
contain unrelated tasks that need separate messages, flag that before drafting;
do not silently omit a task or change which files are staged.

## 3. Use this exact output order

1. **Commit Type & Scope:** Start the first line with `type(scope): `, including
   exactly one space after the colon. Always include the scope.
2. **Short Summary:** Continue on the same line with an imperative summary such
   as `add`, `fix`, `update`, or `remove`. Keep the summary text under 50
   characters: at most 49 characters, excluding the `type(scope): ` prefix.
   Start with a lowercase verb and do not end with a period.
3. **Detailed Description:** Insert one blank line after the header, then use
   `- ` bullet points to explain what changed and why. Include at least one
   useful bullet. Put change details before their rationale when using separate
   bullets, and state only reasons supported by the input or inspected context.
4. **Related Issue/Ticket:** If a verified reference is available, insert one
   blank line after the body and finish with `Ref: #123` or `Ref: TEAM-123`,
   preserving the supplied identifier format. For several references, use one
   final line such as `Ref: #123, #456`. If no reference is known, omit this
   footer entirely, with no placeholder or empty footer section.

The type, scope, and summary form one header line. The four steps describe the
order of content, not four labeled sections in the resulting commit message.

## 4. Check the result

Verify the allowed type and scope, summary length, imperative wording, blank
lines, bullet body, and final reference placement. Confirm every factual claim
matches the supplied or inspected changes. When a reference is omitted, end the
message after the last body bullet.

# Output Template

Replace the placeholders below with verified content. The reference line is
conditional; it is not a required placeholder in the output.

```text
<type>(<scope>): <short imperative summary>

- <what changed>
- <why the change is needed, when supported>

Ref: <known issue or ticket>
```

# Examples

Treat these as formatting examples only. Do not reuse their facts or ticket IDs
unless the actual input supports them.

## With an issue reference

```text
fix(ui): correct mobile responsive layout

- Stack product cards vertically on narrow screens
- Prevent horizontal overflow in the product grid

Ref: #123
```

## Without an issue reference

```text
chore(deps): update frontend dependencies

- Upgrade the frontend packages to the requested versions
- Refresh the lockfile to keep installations consistent
```

# Constraints

- Preserve the ordering: header prefix, summary, bullet body, optional reference.
- Do not output labels such as `Summary:` or `Description:` inside the message.
- Do not add emojis, extra prefixes, unrequested footers, or trailing commentary.
- Return only the completed commit message as plain text, unless the user asks
  for explanations or multiple alternatives. Missing-input or scope questions
  are exceptions: ask them before attempting to generate a message.
- Do not stage files, create a commit, amend history, or push changes merely
  because a commit message was requested. Perform those actions only when the
  user has also authorized them.
