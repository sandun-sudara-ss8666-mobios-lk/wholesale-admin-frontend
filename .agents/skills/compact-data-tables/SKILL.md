---
name: compact-data-tables
description: Build or restyle compact list tables in the wholesale admin frontend using the shared Brands-inspired table pattern and reusable table shell.
---

# Compact data tables

Use this skill when creating or redesigning an admin list table in this project.

## Shared pattern

- Start with `src/components/CategorySetup/CategorySetupTable.jsx`. Reuse or extend this shell for new list tables instead of copying its card, toolbar, table header, loading state, and pagination layout.
- Keep data fetching, filtering, export, domain actions, and row contents in the page-specific list component. Pass the shell its title, count label, toolbar, column definitions, loading state, page state, footer text, and row children.
- Keep the table inside a rounded, lightly bordered white card with a compact toolbar, a pale table header, compact rows, subtle separators, hover feedback, and a footer that places result text beside pagination.
- Use the Brands list typography: a 19px, 700 weight list title; 10px, 600 weight count badge; 11px table headings with 600 weight; and 11px row text with 16px line height. At container widths of at least 961px, row text may increase to 12.5px and headings to 12px.
- Render skeleton rows with a shape that matches each column while data is loading. Do not replace the whole table with a spinner.
- Keep the table horizontally scrollable when its columns need more room. Preserve responsive toolbar wrapping on narrow containers.
- Define only the columns and row actions needed by that page. A status switch is appropriate only when the domain has an existing status field and supported update endpoint.
- Keep result counts accurate. If the API exposes a total, use it for the badge and footer; otherwise label the visible-page count so it cannot be mistaken for the total.
- Use MUI theme spacing tokens for spacing. Keep image sizes tied to their content role and use accessible labels for icon-only actions and switches.

## Existing shell

The shared shell currently lives at `src/components/CategorySetup/CategorySetupTable.jsx` and is used by Category and Sub Category. Keep it scoped to list-table presentation; do not move page-specific network requests or status-update behavior into it.
