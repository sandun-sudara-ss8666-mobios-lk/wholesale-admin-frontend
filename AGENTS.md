# Frontend UI layout guidance

- For admin list tables, use the `compact-data-tables` project skill at `.agents/skills/compact-data-tables/SKILL.md`.
- Use the shared compact data-table pattern for project list tables: a rounded, lightly bordered table card; a toolbar with title and count badge plus search/export/actions; a pale table header; compact rows with consistent font sizes and weights; loading skeleton rows; and a footer with result text and pagination. Reuse the existing table shell for new or redesigned lists instead of duplicating its layout and styling. Keep each page's domain-specific columns and actions.
- Keep category management focused on the list page. Use one shared drawer for adding and editing categories.
- Keep sub-category management focused on the list page. Use one shared drawer for adding and editing sub-categories, retaining the existing name, main category, and priority fields.
- In the category drawer, place name and priority on one row, use a square logo preview/upload, and use a 3:1 banner preview/upload. Category UI exposes one banner.
- In the sub-category drawer, keep a single optional 3:1 banner preview/upload and do not add a logo field or multiple-banner editor.
- Keep drawer actions pinned in the footer and let the body scroll when needed.
- Use the existing MUI theme spacing scale for padding, gaps, and margins. For example, `sx={{ p: 2 }}` resolves to 16px with the current default theme. Do not hardcode pixel values for spacing; use MUI spacing values or `theme.spacing()` instead.
- Keep image dimensions tied to their aspect ratio and visual role; the spacing-token rule applies to padding, gaps, and margins.
