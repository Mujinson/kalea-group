# Daily rates are all-inclusive: no separate travel, nights or travel-type expenses

Both daily rates (260 € for normal days, 350 € for days away) already cover labour, fuel, Telepass, lunch, dinner and hotel. A site's cost becomes: **materials + workers' days + only the other kinds of expenses**.

## What changes on screen
- The site page no longer shows a separate "Viaggio e notti" amount, and the "Notte fuori +100 €" badges on the workers' days go away.
- Food, hotel, transport and labour expenses entered by hand stay in the expenses list as a record. They are no longer added to the costs, whether paid or expected.
- The dark summary at the top shows: Prezzo netto · Materiali · Giornate operai (+ other expenses) · Utile netto.
- Aosta: costs = materials 7.610 € + days 3.164,45 € = about 10.774 €, against a net price of about 11.589 €.

The same numbers appear on the Dashboard, Marginalità, Margini, Report and Budget pages.

## Technical details
- `src/lib/siteEconomics.ts`: set `travelCost`, `fuelCost`, `tollsCost` and `overnightCost` to 0 and drop them from `totalCost`. Extend `AUTO_COVERED_TYPES` to `manodopera`, `trasporto`, `alloggio` and `vitto`, and apply it to planned expenses too (already done). Keep the route fields and the 3 km GPS rule; the route is still used to pick the 260/350 rate.
- `SiteEconomics.tsx`: remove the travel/nights card, the night badges and the "previste" items for the covered types, and update the summary breakdown.
- `CantieriReport.tsx` and `CantieriBudget.tsx`: exclude the same four expense types (they already compute labour from clock-ins).
- Tests in `siteEconomics.test.ts`: totalCost has no travel/nights, and vitto is excluded.
- Update the crew-costs/site-economics rule in AGENTS.md.
