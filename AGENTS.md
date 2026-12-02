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

## Application conventions
- Finance domain calculations live in the shared finance model; all pages derive balances and projections from the same collections to prevent divergent totals.
- Public pages display explicitly labeled fake preview data; authenticated browser reads use the generated client with owner-scoped RLS, and real data is never in public loaders or server metadata.
- Store financial concepts in separate owner-scoped tables with JSON payloads and ordered IDs; save/import through the security-invoker atomic bundle RPC to keep all collections consistent.
- Persist dashboard arrangements in independent device-scoped rows, not a user profile, so login-only accounts retain the requested layouts.
- Initialize placeholder records only through explicit user actions; never insert demo data on page load.
- Theme colors are global semantic tokens with an off-white default and a dark class; persist only the device theme preference in local storage, never financial records.
