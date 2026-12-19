# Architecture
- Store magazine PDF attachments as scoped storage paths on site_pages; sign downloads on demand after RLS reads so drafts remain private and saved attachments never expire.
- Reuse site_pages with the catalogued Mídias submenu path as parent_key for individual media publications; share the scoped subpage editor and published-only paginated public list, preserving legacy site_content introductions and existing publication permissions.
- Store news gallery URLs on the existing news row with a ten-photo database constraint; use the existing authenticated image upload scope and Embla for public automatic/manual slides so publication permissions remain unchanged.
- Preserve original whitespace and a full line-height for empty lines in the shared public text formatter; normalize CMS break markers without consuming adjacent paragraph breaks so biographies keep their saved spacing.
- Keep Grandes Leões publication in leaders.published, filter that category in leaders_public for lists and direct biographies, and read drafts through the authenticated leaders table so the panel never loses unpublished records.
- Render public Cartaz da Paz text with the shared BreakableText formatter, preserving raw administrative input; this keeps bold and line breaks consistent without interpreting HTML.
- Share the biography PIN display across governor, former governor and supported institutional leader pages, using each leader's existing pin_url so uploads and public display stay linked.
- Keep the publication-only role separate from general panel access in database policies; share its route and upload scope, and validate privileged actions against the caller's authenticated role rows.

- Share treasury document destinations between desktop/mobile navigation, public document pages and the submenu parent catalog so year links stay consistent.

- Store administrator-created public subpages in `site_pages` and render them through `/paginas/$slug`; database publication policies keep drafts private without generating route files.
- Extend existing desktop and mobile menus with shared typed, recursively expandable subpage links; parent_key references a catalogued built-in destination or page UUID, ordering stays within sibling groups, and database validation blocks cycles and orphaning so built-in navigation remains immutable.
- Normalize club region identifiers through the shared region helper for filtering and selectors, while preserving stored descriptive names unless the user changes the region; imported names can include descriptions and whitespace.
- Group events by their explicitly stored leonistic year, not their date; shared year navigation and list components keep public and administrative subpages consistent while preserving event detail URLs.
- Keep donation validation and payment-confirmation rules in the shared donation-flow helper so checkout and receipt eligibility remain consistent.
- Gate new Stripe checkout sessions and payment controls through the shared payment-status switch; preserve receipt reads, webhooks and existing supporter management so pausing does not erase history or prevent cancellations.
- Read donation tracking through the authenticated browser client with existing administrator-only RLS; never expose donor details through public report functions.
- Order Grandes Leões through the shared seeded 24-hour shuffle and browser clock hook; stable UTC periods synchronize visitors without scheduled database work or hydration mismatches.
- Centralize admin report sources and paginated RLS-scoped reads; export nested fields to separate Excel sheets and full-length PDF record layouts, preparing Excel automatically after consultation and all files before download to retain mobile user activation.

- Use the shared document download control on all public document lists: request storage attachments without previews or new tabs, fetch external files only on demand with an explicit ready-to-download step on touch devices, and offer an HTTP(S)-only same-tab link when external downloads fail so third-party CORS or page links do not block access.
- Keep administrative document previews separate from persisted file URLs; renew inline signed links under the upload publication scope before expiry and on return to the editor so stored expired tokens never break previews or widen public access.

- Manage institutional leadership and IDLL members as categories of the existing leaders table through the shared leader list/editor; public category pages and biography/curriculum/gallery views read leaders_public, while site_content remains optional page-level copy.
- Share protocol topic definitions between desktop/mobile nested navigation and the un-nested dynamic topic route; preserve the existing protocol overview URL and avoid inventing unpublished content.
- Keep protocol topic copy in `site_content` under one shared key prefix, with an explicit publication flag, so the panel list, the public topic pages and the report export all read the same rows and unpublished text never reaches the site.
- Persist protocol submenu removal in each topic's `site_content` row and filter it through the shared menu helper; restrict removal to catalogued topic slugs so overview and main navigation remain immutable.
- Dólar Leonístico is read from the latest PDF on the Lions exchange-rates page via Firecrawl (the page blocks direct server fetches); refresh on visit at most every 6 h instead of a cron, and store each month by PDF URL.
- Grandes Leões photos go to Google Drive when LOVABLE_API_KEY and GOOGLE_DRIVE_API_KEY exist; otherwise (self-hosted VPS) they are written to GRANDES_LEOES_UPLOAD_DIR (default ./uploads/grandes-leoes) and served by /api/public/uploads/grandes-leoes/$file.
- PIX donations are self-reported by donors via a public server fn and land in fin_contas_receber as "pendente" with the destination in descricao; the treasury confirms against the bank statement because PIX has no payment webhook here.
