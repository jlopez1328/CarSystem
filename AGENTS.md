<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep network-specific publication simulations in SocialPostPreview, separate from the weekly calendar, so each platform format can evolve independently.
- Keep internal team pages under the managed authenticated layout; authorize persisted product writes through database roles and RLS, never UI selectors, to prevent privilege escalation.
- Filter all module navigation through the shared role filter and check internal content roles before rendering, so hidden links cannot bypass access control.
- Share the Cloud catalog query between store and product management so edits persist and public inventory stays consistent.
- Keep academic KPI scenarios separate from real operational records and label illustrative data to avoid presenting assumptions as evidence.
- Keep the operational App under `/app` with its own shell; preserve academic web routes and their existing presentation.
- Scope customer records by owner and advisor assignment through RLS; validate test-order totals and immutable snapshots in the database transaction.
- Orders and credit applications in the App are persisted test operations; never charge, decrement live stock, or label test receipts as fiscal invoices.
- User management uses admin-authorized server functions and an atomic database role setter; never permit self-demotion, expose password values, or grant privileges via profile metadata.
- Guest App views never fetch private operations; public AI answers use only the public catalog, while personal submissions still require authentication.
- Keep verified academic case baselines and derived calculations in a browser-safe data module, separate from operational queries, so evidence cannot be confused with App results.
- Guest quotes are written only by the server (service role) after recomputing prices from the catalog; AI picks product ids, never prices. Team roles alone can read saved quotes.


## Local workflow authorization
The user explicitly authorized local code/database migrations and GitHub changes without the Lovable agent on 2026-12-02. Local workflow migrations are recorded in supabase/migrations; do not rewrite the existing Drizzle history or generated files. Reconcile migration ownership before future Lovable schema edits.
The quotation workflow uses cdc_prototype_inventory exclusively; winning a quote decrements that test inventory atomically, never products.stock or commercial inventory. Existing checkout rules remain unchanged.
Authenticated quote requests use user-scoped database functions; no service role key is required. Keep draft AI output untrusted and require advisor confirmation.
