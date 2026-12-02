## Application conventions
- Finance domain calculations live in the shared finance model; all pages derive balances and projections from the same collections to prevent divergent totals.
- Store financial concepts in separate owner-scoped tables with JSON payloads and ordered IDs; save/import through the security-invoker atomic bundle RPC to keep all collections consistent.
- Persist dashboard arrangements in independent device-scoped rows, not a user profile, so layouts are retained per device.
- Initialize placeholder records only through explicit user actions; never insert demo data on page load.
- Theme colors are global semantic tokens with an off-white default and a dark class; persist only the device theme preference in local storage, never financial records.
