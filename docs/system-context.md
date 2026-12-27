# Contract Farming System — Context

Shared context for everyone (people and agents) building the frontend. Read this before building any feature screen.

Column-level detail lives in the backend's [database schema overview](../../contract-farming-backend-final/docs/database-schema-overview.md). This file summarises it and adds what the frontend needs to know. If the two disagree, the backend schema in `contract-farming-backend-final/src/db/schema/` is the source of truth.

---

## 1. What we are building

A contract farming platform for **Bhatti Agritech** to run its **potato seed** programme. The company contracts farmers to grow seed potatoes. It supplies them seed from cold storage and its field officers oversee the crop. It then receives and grades the harvested produce and settles the finances.

- Work is organised into **farming seasons** that run from **1 July to 30 June** (for example `2026-27`). Almost every record belongs to one season.
- **Head office** users run the programme: contracts, seed supply, gate passes, masters, finance and users.
- **Field officers** work on the ground. They record attendance, leave, field visits, plantations and field operations for the farmers assigned to them.

---

## 2. End-to-end flow

```mermaid
flowchart LR
  Season["Season + roster"] --> Contract["Seed contract (acres or bags)"]
  Contract --> Requisition[Seed requisition]
  ColdStock[Cold storage stock] --> Nikasi[Nikasi gate pass]
  Requisition --> Dispatch["Seed dispatch + lines"]
  Dispatch --> Transfer["Stock transfer (farmer to farmer)"]
  Season --> Fields[Farmer fields]
  Fields --> Plantation[Plantation]
  Plantation --> FieldOps["Field operations + tasks"]
  FieldOps --> Incoming[Incoming gate pass]
  Incoming --> Grading[Grading gate pass]
  Grading --> Finance[Finance report]
```

1. **Season set-up:** create the season and add the participating farmers to its roster.
2. **Contract:** each farmer contracts for a variety, by acres or by bags, with an optional seed size.
3. **Requisition:** the farmer requests seed against a contract when fields are ready.
4. **Cold storage and nikasi:** seed sits in cold storage facilities, and bags taken out are recorded on a nikasi gate pass.
5. **Dispatch:** trucks carry seed to farmers. Each dispatch line fulfils one requisition.
6. **Stock transfer:** bags move between farmers when someone received too many or too few.
7. **Fields and plantation:** the farmer's fields are registered for the season with an assigned officer, and sowings are recorded.
8. **Field operations:** the officer records rouging, sprays, strip tests, dehaulming, harvesting and visits. Scheduled tasks track what is due.
9. **Incoming:** harvested produce arrives and an incoming gate pass is cut.
10. **Grading:** the produce is graded into bags by seed size and bag type.
11. **Finance:** per-season charges are applied in the finance report.

---

## 3. Roles

Roles are stored on `user.role` and managed by Better Auth's admin plugin (see `backend/src/lib/roles.ts` and `permissions.ts`).

| Role | Tier | Today in backend |
|---|---|---|
| `SUPER_DEVELOPER` | Head office / system admin | Full admin, can impersonate admins |
| `MANAGING_DIRECTOR` | Head office | Full admin, can impersonate admins |
| `PROGRAMME_MANAGER` | Head office | Full admin, can impersonate admins |
| `ACCOUNTS_SETTLEMENTS_MANAGER` | Management | Basic user rights only (scaffolded) |
| `FIELD_OPERATIONS_MANAGER` | Management | Basic user rights only (scaffolded) |
| `ACCOUNTS_SEEDS_SUPPLY_MANAGER` | Management | Basic user rights only (scaffolded) |
| `FIELD_OFFICER` | Field | Default role for new users |

- Head office = `SUPER_DEVELOPER`, `MANAGING_DIRECTOR` and `PROGRAMME_MANAGER` (`isHeadOfficeRole`).
- When creating or editing users through the API, roles can only be set to `PROGRAMME_MANAGER` or below. `SUPER_DEVELOPER` and `MANAGING_DIRECTOR` are seeded and cannot be assigned through the API.
- Anywhere a record references an "officer", the user must have the `FIELD_OFFICER` role.

**Likely module ownership.** This is an assumption: the backend does not define per-module permissions yet, so confirm before building route guards.

| Role | Likely modules |
|---|---|
| Head office | Everything, including users, masters, seasons and finance |
| Accounts / seeds supply manager | Contracts, requisitions, cold storage, nikasi, dispatch, stock transfer |
| Field operations manager | Field officers, fields, plantations, field operations, tasks |
| Accounts / settlements manager | Incoming, grading, finance |
| Field officer | Own attendance and leave, assigned farmers and fields, plantations, field operations, visits, tasks |

---

## 4. Modules

Each entry lists the module's purpose, its tables, the statuses or enums it uses, and the rules the UI must respect.

### 4.1 Seasons and roster
- **Tables:** `farming_season`, `farmer_season_selection`
- **Enums:** roster status `SELECTED` / `WITHDRAWN`
- **Rules:**
  - The season name is unique, for example `2026-27`.
  - Dates must be exactly 1 July to 30 June of the following year.
  - A farmer must be on the season's roster before they can have contracts, stock transfers, gate passes, officer assignments or fields in that season.
  - In the UI, the roster is called **"Contracted farmers"**: `SELECTED` shows as "Contracted" and `WITHDRAWN` as "Withdrawn".
  - Only `ACTIVE` farmers can join a season, and only while the season is active. A farmer who holds any contract that season cannot be withdrawn. A roster entry can be deleted only while nothing references it.

### 4.2 Farmers
- **Tables:** `farmer` (global master), `farmer_family`
- **Enums:** `account_type` `FAMILY_PRIMARY` / `FAMILY_MEMBER`; `status` `ACTIVE` / `INACTIVE` / `BLACKLISTED`
- **Rules:**
  - Every farmer belongs to a family, and a family can have only one `FAMILY_PRIMARY` account.
  - Each farmer is linked to a `station` (region) and a `village`.
  - Validation:
    - Unique `account_number`
    - Mobile number: 10 digits
    - Aadhaar: optional, 12 digits, unique
    - PAN: optional, format `ABCDE1234F`, unique
    - Bank account number: 9–18 digits, required
    - IFSC code: format `SBIN0001234`, required
  - A family is created together with its first farmer, who becomes `FAMILY_PRIMARY`; later farmers join as `FAMILY_MEMBER`. A farmer can later move to another family (as a member) or into a new one (as its primary). When a primary leaves, the longest-standing remaining member becomes primary; a family left empty is deleted.
  - Farmers are retired with `status` (`INACTIVE` or `BLACKLISTED`), not deleted. Delete works only for a farmer nothing references yet, and removes their family if it is left empty.
- **Screen:** `/admin/farmers` has two tabs: **Contracted farmers · {season}** (default, the selected season's roster) and **Farmers master** (`?tab=master`, every farmer).
  - Both tables have every farmer column: family, farmer, account and bank details, account type, the address (state, district, station, police station, pincode, post office, village), created / updated dates and created by.
  - By default only family, farmer, station, created, updated and created by show, plus status and the season column on the master tab, and season status and added to season on the contracted tab. The rest are hidden until turned on.
  - Both have a search box (any column), a **Group by family** toggle and a **View filters** sheet with three tabs: **Filters** (tick the values to keep, per column), **Columns** (show, hide and drag to reorder; "Set default" saves your own layout in localStorage per tab, "Clear" goes back to the standard one) and **Grouping** (group by one or more columns).
  - Filtering, grouping and paging all run in the browser on the full list.
  - **Remembered views:** both tables, and both tabs of Seed contracts, keep their search, filters, grouping, sorting, columns and page size (not the page number) when someone leaves and returns. It lives in `sessionStorage` (`src/stores/view-state-store.ts`), so it survives a refresh and ends when the browser tab closes or the signed-in user changes. Settings are separate per season, except on Farmers master, and per unit on Seed contracts. The sidebar links return to the last used tab. **Clear filters** in the toolbar removes the search and filters only.
  - **Add farmer** and **Edit** open a right-side sheet with four sections (personal details, location, family, bank details). Inputs tidy as you type: mobile gets a `+91` prefix and keeps digits only, Aadhaar is grouped `1234 5678 9012`, PAN and IFSC are upper-cased. On edit, the family section shows the current family with a **Change family** button that opens the same new / existing choice.

### 4.3 Masters
Masters are global lists with unique names and an `is_active` flag. A record can be deleted only while nothing references it; once used, it is retired with `is_active = false` instead.
- **Geography:**
  - `state` (2-letter code) → `district`
  - Within a district: `station`, `police_station`, `pincode` (6 digits) → `post_office`, and `village`. A village optionally links to a station, police station, post office and pincode.
- **Crop and operations:** `variety`, `seed_size`, `generation`, `tuber_size`, `facility` (cold storage), `location` (where produce is received), `bag_type` (with `weight_per_bag_kg`; JUTE 0.70 and LENO 0.06 are seeded), `grader`
- **`variety_seed_size` (per season):**
  - Lists which seed sizes each variety comes in that season, with `seed_bags_per_acre`, `buy_back_seed_rate`, `without_subsidy_seed_rate` and `sale_price_per_bag`.
  - Contracts, plantations, cold storage stock and transfer lines can only use a size that is listed for their variety in that season.
  - Seed size pickers should therefore be filtered by season and variety.
### 4.4 Seed contracts
- **Tables:** `seed_acre_contract`, `seed_bag_contract`, `farmer_notarised_contract`
- **Rules:**
  - A farmer can have many contracts per season.
  - Each contract stores `contracted_*`, a running `requested_*` total, and a DB-computed `remaining_*`. Requests can never exceed the contracted amount.
  - Acres and bags are related through `seed_bags_per_acre`.
  - Each contract has an optional `contract_url`. In addition, each farmer needs one **notarised contract per variety per season**, and the farmer must actually hold a contract for that variety.
  - The seed size is optional on both acre and bag contracts.
  - Acres and bags are totalled separately. **Bags are not converted to acres anywhere yet.**
- **Open question for the client:** all 83 bag contracts carried over from the previous app have remarks like "1 extra bag / acre", and their farmers also hold an acre contract for the same variety. The bags look like extra seed for land that is already counted, so converting them would count that land twice. Decide this before showing a combined acres total.
- **API:** `/api/v1/seed-contracts`
  - `GET /?farmingSeasonId=` (any signed-in user): every acre and bag contract of the season in one list, newest contract date first, not paged. `unit` is `ACRES` or `BAGS`; `bagsPerAcre` is the season's rate for the variety and size, for reference. Each contract also has `createdBy`, `createdAt` and `updatedAt`.
  - `POST /` (head office): `farmingSeasonId`, `farmerId`, `varietyId`, optional `seedSizeId`, `contractDate`, `unit`, `quantity`. The season must be active and contain the date, the farmer must be `SELECTED` on its roster, the variety must be active, and the size must be offered for the variety that season. Acres allow two decimals; bags are whole. Each save is written to the activity log.
  - `PATCH /:unit/:id` (head office; `unit` is `acres` or `bags`): any of `varietyId`, `seedSizeId` (nullable), `contractDate`, `quantity`. The farmer and the unit are fixed, the season must be active, and the quantity cannot go below what is already requested. The contract's requisitions show its new variety and size.
  - There are no routes yet to delete or upload a document for a contract.
- **Screen:** `/admin/seed-contracts` (head office)
  - **Overview** (default): filters by station, variety, seed size and contract date; cards for acres contracted, bags contracted, farmers and contracts, which follow the filters; and a summary of farmers, contracts, acres and bags by farmer, variety or station with an optional second level. The Farmers column is left out when summarising by farmer. Farmer totals count unique farmers, so they are not the sum of the rows. A contract count opens the contracts behind it.
  - **Data entries** (`?tab=entries`): one table for acres and one for bags (`&unit=bags`), built on the farmers table. Family is the first column, and the one-click grouping is by family.
    - Default columns: family, farmer, station, variety, contracted acres or bags, contract date, created, created by and updated. The rest are in View filters.
    - A totals row adds up contracted, requested and remaining for every contract that matches the search and filters, across all pages.
    - Each person can save their own default columns per table, as on the Farmers page; it is kept in their browser.
  - Both tabs export CSV of what is on screen.

### 4.5 Requisitions, cold storage and nikasi
- **Tables:** `seed_acre_requisition`, `seed_bag_requisition`, `facility_stock`, `nikasi_gate_pass`
- **Enums:** requisition `PENDING` / `APPROVED` / `REJECTED`; nikasi `ACTIVE` / `CANCELLED`
- **Requisitions:**
  - A requisition draws against one contract. Acre contracts take acre requisitions and bag contracts take bag requisitions.
  - Farmer, variety and size come from the contract.
  - `PENDING` and `APPROVED` requisitions count against the contract's requested total. Rejecting a requisition gives the quantity back.
  - The requested delivery date cannot be before the requisition date.
  - **Screen:** `/admin/seed-requisitions` (head office). Head office can add a requisition in an active season with **Add requisition**: farmer, contract (only those with something left), quantity, dates and remarks.
    - **Overview** (default): contracted, requested and remaining, for acres and for bags. Filters by station, variety, seed size and requisition date, remembered per season, apply to two cards and to a table by farmer, variety or station (`?by=`). A name search and a **Remaining** filter (all rows, acres or bags, acres, bags) narrow the table, its Total row and the CSV only; the Remaining filter keeps rows with something left to request and is remembered per season. The dates change only Requested; Contracted and Remaining are always as of today, so with dates set they may not add up, and the cards say so. Totals come from contracts, so contracts with nothing requested are included. Requested counts pending and approved requisitions only. A dash means there is no contract in that unit.
    - **Data entries** (`?tab=entries`): one table for acres and one for bags (`&unit=bags`), built on the farmers table like Seed contracts' Data entries, with the same remembered views and saved columns. Default columns: family, farmer, station, variety, requested acres or bags, requisition date, requested delivery date, status, created, created by and updated. The rest are in View filters. The totals row adds every requisition that matches the search and filters, including rejected ones, so it can be higher than the overview.
    - Every table exports CSV. Approving and rejecting are not built yet.
  - **API:** `/api/v1/seed-requisitions`
    - `GET /?farmingSeasonId=` (any signed-in user): every acre and bag requisition of the season in one list, newest requisition date first, not paged. `unit` is `ACRES` or `BAGS`.
    - `POST /` (head office): `unit`, `contractId`, `quantity`, `requisitionDate`, `requestedDeliveryDate`, optional `remarks`. The season must be active and contain both dates, and the quantity cannot exceed what remains on the contract. The requisition starts as `PENDING` and the contract's requested total goes up in the same transaction. Each save is written to the activity log.
    - `PATCH /:unit/:id` (head office): any of `quantity`, `requisitionDate`, `requestedDeliveryDate`, `remarks`, with the same rules as adding one. The contract is fixed. Editing an `APPROVED` requisition returns it to `PENDING`; rejected and dispatched ones cannot be edited.
    - There are no routes yet to approve, reject or delete a requisition, so an edited approved requisition stays pending until approval is built.
- **Cold storage stock:**
  - `facility_stock` has one line per season, facility, variety, seed size and generation.
  - Each line stores `initial_bags`, a running `removed_bags` total, and a DB-computed `current_bags`. Stock can never go negative.
- **Nikasi gate pass:**
  - Each pass removes bags from one stock line.
  - Cancelling a pass returns the bags to the line.
- **Screen:** `/admin/cold-storage` (head office).
  - **Overview** (default): filters by variety, seed size and generation, remembered per season; bags in store, initial and outgoing; a card per facility, which opens its stock lines and recent passes (not filtered); and bags by variety and seed size, where a dash means never stored. A **Current / Initial / Outgoing** switch beside the filters, also remembered, sets which count the facility cards and the variety table show. Outgoing is `removed_bags`.
  - **Stock** (`?tab=stock`) and **Nikasi** (`?tab=nikasi`): built on the farmers table, with remembered views, saved columns, one-click grouping by facility and CSV export. Nikasi bag totals count active passes only. Created, created by and updated are hidden until turned on in View filters.
  - **Add stock** offers only sizes listed for the variety that season and refuses a line that already exists. **New nikasi** lists only lines with bags left and cannot take more than that. Both need an active season.
  - Stock lines and active gate passes can be edited from their rows. A nikasi pass has no gate pass number, truck, farmer or remarks in the schema.
- **API:** `/api/v1/cold-storage`
  - `GET /stock?farmingSeasonId=` and `GET /nikasi?farmingSeasonId=` (any signed-in user): every stock line, and every gate pass newest first. Neither is paged.
  - `POST /stock` (head office): `farmingSeasonId`, `facilityId`, `varietyId`, `seedSizeId`, `generationId`, `initialBags`. Facility, variety and generation must be active and the size offered for the variety that season. A line that already exists returns `409 CONFLICT`.
  - `POST /nikasi` (head office): `facilityStockId`, `gatePassDate`, `bags`. The season comes from the stock line and must contain the date, and the bags cannot exceed what is left. The line's removed total goes up in the same transaction.
  - `PATCH /stock/:id` (head office): any of `facilityId`, `varietyId`, `seedSizeId`, `generationId`, `initialBags`. Initial bags cannot go below the bags already taken out. The line's gate passes show its new details.
  - `PATCH /nikasi/:id` (head office): `gatePassDate` and/or `bags` of an active pass. The stock line is fixed and its removed total follows in the same transaction.
  - `PATCH /nikasi/:id/cancel` (head office): cancels an active pass and returns its bags in the same transaction; `409 CONFLICT` if already cancelled.
  - Every write needs an active season and is written to the activity log. There are no routes to delete stock or a gate pass.
- **Imported data:** stock and gate passes from the previous app come from `pnpm db:export:cold-storage` and `pnpm db:seed:cold-storage` in the backend. The previous app kept no season or creator for them, so they are in season 2026-27 under the Super Developer.

### 4.6 Dispatch and stock transfer
- **Tables:** `seed_dispatch`, `seed_dispatch_line`, `stock_transfer`, `stock_transfer_line`
- **Enums:** dispatch `IN_TRANSIT` / `DELIVERED` / `CANCELLED`; stock transfer `ACTIVE` / `CANCELLED`
- **Dispatch:**
  - A dispatch is one truck, with truck number, optional driver mobile, gate pass number, weight slip and gross/tare weights. `net_weight_kg` is DB-computed.
  - Each line fulfils exactly one requisition (acre or bag) from one facility, with a seed size, generation and number of bags.
  - Acre requisitions are still dispatched in bags. Acres covered = bags ÷ `seed_bags_per_acre`.
  - There is no route planning or OTP confirmation in this version.
  - **Imported data:** trucks from the previous app come from `pnpm db:export:dispatches` and `pnpm db:seed:dispatches` in the backend. Production kept a truck, a lot per requisition and size lines under each lot; each size line is one new dispatch line. Delivered trucks stay delivered. The one cancelled production truck (`HR38AB5560` on 2026-11-07) is seeded as `CANCELLED`. Once these rows exist, an acre or bag requisition on a non-cancelled truck cannot be edited.
  - **Screen:** `/admin/dispatch` (head office).
    - **Overview** (default): approved, delivered, in transit and to send, for acres and for bags, plus bags sent, trucks, farmers supplied and requisitions waiting. The Sent card also shows one acre total for every bag sent, using the same conversion as the plantation overview, and names how many of those acres were sent as acres and how many came from converting bags. Filters by station, variety, the requisition's seed size and dispatch date, remembered per season; the dates change only what was sent. One table by farmer, family, variety or station (`?by=`), with CSV export.
    - The overview uses real approved requisitions and the trucks returned by the API.
    - **Data entries** (`?tab=entries`): Trucks and Dispatch lines.
    - **Trucks** (default view): one row per truck, with a status filter and a details sheet showing transport details and the load by farmer.
    - **Dispatch lines** (`&view=lines`): one row per batch of bags, for grouping by farmer, variety or facility.
    - Totals leave out cancelled trucks. Every table exports CSV. Editing, delivering and cancelling are not built yet.
  - **New dispatch:** `/admin/dispatch/new`, a two-step form modelled on the previous app.
    - Step 1 picks approved requisitions with something left to send and splits each into lines of facility, generation, seed size and bags. Step 2 takes the truck details.
    - An acre requisition takes `round(acres left × seed_bags_per_acre)` bags, so it may go over by up to half a bag.
    - The form sends requisition and master ids. A saved truck is `IN_TRANSIT`.
    - Bags are not checked against cold storage stock (see open question 3).
  - **API:** `/api/v1/seed-dispatches`
    - `GET /?farmingSeasonId=` (any signed-in user): every truck of the season, newest date first, with transport details, status, creator, and lines of requisition, unit, farmer, family, station, variety, seed size, generation, facility, bags and bags per acre.
    - `POST /` (head office): `farmingSeasonId`, dispatch and truck fields, and lines of `unit`, `requisitionId`, `facilityId`, `seedSizeId`, `generationId`, `bags`. The season must be active and contain the date. Each requisition must be approved and in that season. Facility and generation must be active. The size must be offered for the contract variety, or be the requisition's own size if that size was later retired. The same facility, size and generation cannot appear twice on one requisition. Bags cannot exceed what remains on the requisition; acre requisitions may go over by up to half a bag. Saved as `IN_TRANSIT`. Bags are not checked against cold storage stock. There is no edit, deliver or cancel route yet.
    - Every write needs an active season and is written to the activity log.
- **Stock transfer:**
  - Moves bags from one farmer to another. Both farmers must be selected on the roster and must be different.
  - There is no receiving step. Saving a transfer moves the bags immediately, the same way a nikasi gate pass updates cold-storage stock. Cancel with `CANCELLED` instead of deleting.
  - **Screen:** `/admin/stock-transfers` (head office).
    - **Overview** (default): transfers, bags moved, farmers sending and receiving. Breakdowns by variety and by farmer sending. Cancelled transfers do not count.
    - **Data entries** (`?tab=entries`): transfer lots, with search, grouping, an Excel report, and a details sheet. A recorded transfer can be cancelled from the sheet; cancelling returns the bags.
    - **New transfer:** `/admin/stock-transfers/new` picks both farmers, lines of variety, seed size, generation and bags, then truck details. The form sends farmer and master ids. Editing is not built yet.
  - **API:** `/api/v1/stock-transfers`
    - `GET /?farmingSeasonId=` (any signed-in user): every transfer of the season, newest date first, with from/to farmer, family, station, lines, creator, weights, `status` and `cancelledAt` (`updatedAt` when cancelled, otherwise `null`).
    - `POST /` (head office): `farmingSeasonId`, `fromFarmerId`, `toFarmerId`, transfer and truck fields, and lines of `varietyId`, `seedSizeId`, `generationId`, `bags`. The season must be active and contain the date, both farmers must be `SELECTED` on the roster and different, there must be at least one line, each variety/size/generation may appear once, variety and generation must be active, and the size must be offered for that variety. Saved as `ACTIVE`. Bags move immediately. The sender's remaining seed is not checked.
    - `PATCH /:id/cancel` (head office): sets `CANCELLED`. Returns `409 CONFLICT` if it is already cancelled. There is no edit or delete route.
    - Every write needs an active season and is written to the activity log.
  - **Imported data:** transfers from the previous app come from `pnpm db:export:stock-transfers` and `pnpm db:seed:stock-transfers` in the backend. Production `RECEIVED` transfers are seeded as `ACTIVE`.
- **Farmer final seed stock is computed, not stored:**
  - Dispatched bags (excluding cancelled dispatches)
  - plus recorded transfers in
  - minus recorded transfers out
  - Cancelled transfers are left out of both sides.

### 4.7 Field officers
- **Tables:** `field_officer_farmer_assignment`, `field_officer_attendance`, `field_officer_leave`, `field_officer_leave_day`
- **Enums:** leave `PENDING` / `APPROVED` / `REJECTED` / `CANCELLED`
- **Assignment:**
  - Officers are organised by station.
  - A farmer can be assigned to more than one officer per season, for example when their fields lie in different regions.
- **Attendance:**
  - One row per officer per day.
  - Check-in time and location are required.
  - Check-out time, check-out location and kms travelled are filled together or not at all.
- **Leave:**
  - Approving or rejecting requires a reviewer and review time.
  - Approval writes one row per day of leave. The first **4 days per calendar month are paid** and the rest are unpaid.
  - Leave days cannot overlap.
  - Cancelling a leave removes its day rows.
- **Season:** the season on attendance and leave is derived from the date.

### 4.8 Farmer fields, plantation and irrigation
- **Tables:** `farmer_field`, `field_plantation`, `field_irrigation`
- **Fields:**
  - Fields are registered per season.
  - The name is unique per farmer per season. Each field has `acres` (> 0), an optional `geo_location` and an `assigned_officer_id`.
  - Different fields of the same farmer can have different officers.
- **Plantation:**
  - A plantation is a sowing on a field, with variety, seed size, bags, acres planted and a date range.
  - It can optionally link to one acre or bag contract.
  - It carries `media_urls` and remarks.
  - The plantation overview’s received quantity is dispatched bags plus active transfers in, minus active transfers out.
  - Overview filters by station, variety, seed size and plantation start date, remembered per season. Station, variety and seed size narrow received and planted seed. The dates change only planted; remaining and excess stay the current holding, the same way dispatch remaining ignores the date window.
  - The overview can show by family, variety or station (`?by=`). Default is family. A family is one seed holding: received and planted seed are added across its members, and remaining or excess is taken from those family totals. Opening a family shows each farmer’s received and planted seed. Variety and station rows recompute remaining and excess from that group’s totals. The summary cards, Still to plant and Planted more than received stay family totals.
- **Irrigation:**
  - A watering cycle belongs to a **field**, not a plantation. Cycle numbers start at 1 and stay unique per field.
  - `/admin/irrigation` has **Overview** and **Data entries**. Overview filters by station, variety, seed size and irrigation start date, remembered per season. Variety and seed size keep a field when any of its sowings match. Dates count only cycles that start in range. The overview can show by family, variety or station (`?by=`). Default is family: fields irrigated, acres irrigated, cycles recorded, and planted fields still waiting for the first watering.
  - **API:** `/api/v1/field-irrigations`. `GET /` takes `farmingSeasonId`. Create, edit and delete are head office only. Dates must sit inside the season, and a duplicate cycle on the same field returns `409`.

### 4.9 Field operations
- **Common shape:** every operation belongs to a plantation, and its field and season must match the plantation's. Operations have `start_date`, `end_date` (not before the start), `media_urls` and `remarks`.
- **Rouging:**
  - `/admin/rouging` has **Overview** and **Data entries**. Overview filters by station, variety, seed size and rouging start date, remembered per season. Dates count only rounds that start in range. The overview can show by family, variety or station (`?by=`). Default is family: plantations rouged, acres rouged, rounds recorded, virus-infected plants removed, off-variety plants removed, and plantations still waiting for the first round.
  - Until a rouging API exists, the screen uses 10 sample rounds from production season 2026-27, joined to the live plantation list. Add, edit and delete stay in that sample store.
- **Operations:**
  - `field_irrigation`: a watering cycle on a **field**, with `cycle_number` unique per field.
  - `field_rouging`: records `virus_infected_plants_removed` and `off_variety_plants_removed`.
  - `field_dehaulming`, `field_harvesting`: dates and media only.
  - `field_plant_protection_spray` + `field_plant_protection_spray_product`: one spray round can use several products.
    - Product type: `FUNGICIDE` / `INSECTICIDE` / `HERBICIDE` / `OTHER`
    - Quantity unit: `ML` / `LITRE` / `GRAM` / `KG`
  - Strip tests (yield estimation):
    - `field_strip_test_group`: a named strip on a field, unique per field.
    - `field_strip_test`: one test of a strip, with type `PRE_DEHAULMING` / `POST_DEHAULMING`, strip length and width, number of plants, and optional stems per plant.
    - `field_strip_test_tuber`: quantity and weight per tuber size.
  - `field_visit`: tied to a **field**, not a plantation, so it can happen before sowing. `observations` is required, and the visiting officer is `created_by_id`.
- **Tasks:**
  - `field_task`: at most one task per plantation per activity type.
    - Activity types: `ROUGING`, `STRIP_TEST_PRE_DEHAULMING`, `DEHAULMING`, `STRIP_TEST_POST_DEHAULMING`, `HARVESTING_ADVISORY`
    - Status: `PENDING` / `IN_PROGRESS` / `DONE` / `CANCELLED`
    - Each task has a `start_date` and a `due_date`. When done, it links to the operation record that completed it, and `completed_at` is set exactly when the status is `DONE`.
    - **Overdue is computed in the UI:** the status is `PENDING` or `IN_PROGRESS` and the due date has passed.
  - `task_schedule_setting`: day offsets per season, keyed by names like `ROUGING_OCT` or `HARVEST_FEB`. Only overridden keys are stored; any other key uses the application default.

### 4.10 Incoming and grading
- **Tables:** `incoming_gate_pass`, `grading_gate_pass`, `grading_gate_pass_incoming`, `grading_gate_pass_line`, `gate_pass_sequence`
- **Enums:** incoming `NOT_GRADED` / `GRADED`; grading allocation `UNALLOCATED` / `PARTIALLY_ALLOCATED` / `FULLY_ALLOCATED`
- **Gate pass numbering:**
  - System gate pass numbers restart at 1 each season and are unique within the season.
  - Numbers are issued by the API from `gate_pass_sequence`, by type `INCOMING` or `GRADING`.
  - An optional `manual_gate_pass_number` records the number on the paper slip.
- **Incoming gate pass:**
  - Records the farmer, variety, location, truck number (required) and bags received.
  - It has an optional weight slip and gross/tare weights. Net weight is DB-computed.
- **Grading gate pass:**
  - Records the farmer, variety, grading date and an optional grader.
  - It links **many-to-many** to incoming gate passes, which must have the same farmer and variety.
  - Each line has a seed size, bag type, weight per bag and `initial_bags`. It also has a running `allocated_bags` total and a DB-computed `current_bags`.
  - The allocation module that consumes graded bags will be designed in a later phase.

### 4.11 Finance
- **Table:** `finance_particular`. Each season has a configurable list of charges with `name`, `rate` and `sort_order`.
- **Cost drivers:** `SEED_BAGS`, `NET_INCOMING_WEIGHT_WITH_BARDANA`, `ACRES`, `INCOMING_BAGS`, `GRADING_BAGS`, `NET_AMOUNT_PAYABLE`

### 4.12 Access control and activity log
- **Tables:** `user`, `session`, `account`, `verification` (Better Auth), `activity_log`
- **User suspension:** `user` has `banned`, `ban_reason` and `ban_expires`.
- **Activity log:** append-only, recording actor, action, entity type and ID, a summary, `changes` (before/after values) and `metadata`.
  - Changes to farmers, seed contracts, seed requisitions, stock lines, gate passes, seed dispatches, stock transfers, masters, seasons and access-control accounts are logged. Edits and cancels that must not be saved without their history use `logActivityIn`. `changes` holds readable names, not IDs. Saving without changing anything logs nothing.
  - **Screen:** `/admin/activity-log` (head office) lists changes to farmers, seed contracts, seed requisitions, cold storage, seed dispatches, stock transfers, masters and access control by day, filtered by text, module, kind of change, person and dates. Access control shows user create, edit, ban, unban and delete, plus impersonation and session revokes. Season roster and routine sign-in/out are recorded but not shown.
  - **History** on every row of farmers, seed contracts, seed requisitions and cold storage, and in the farmer details sheet, opens that record's own changes.
  - **API:** `/api/v1/activity-log` (head office). `GET /` takes optional `module` (`farmers`, `seed-contracts`, `seed-requisitions`, `cold-storage`, `seed-dispatches`, `stock-transfers`, `masters`, `access-control`), `entityId`, `action`, `actorId`, `from`, `to` (days in India), `q` (summary only), `page` and `pageSize` (25, up to 100). `GET /actors` lists everyone who appears in it. Aadhaar numbers are masked.
  - Actions: `CREATE`, `UPDATE`, `DEACTIVATE`, `REACTIVATE`, `DELETE`, `LOGIN`, `LOGOUT`, `BAN`, `UNBAN`, `IMPERSONATE`

---

## 5. Cross-cutting rules for the UI

- **Everything is per season.** Use a global season selector, scope every query and form to the selected season, and include the season in query keys. Only masters, the farmer master and users are global.
- **Roster gate.** Farmer pickers for season-scoped forms should list only farmers whose roster status is `SELECTED` for that season.
- **Dependent pickers.** Seed size depends on season and variety. Geography cascades state → district → station / village / pincode.
- **Decimals.** Acres, weights, rates and kms are `numeric(10, 2)`: two decimal places, up to 99,999,999.99. They are probably serialised as strings, so format them for display and validate to two decimal places.
- **No hard deletes.**
  - Masters are retired with `is_active = false`. A master that nothing references yet (test data, a mistake) can be deleted; once used, the API refuses and it can only be deactivated.
  - Transactions are cancelled or rejected through their `status`.
  - The UI should offer "Deactivate" or "Cancel", not "Delete", for transactions. Masters offer both, and Delete explains when a record must be deactivated instead.
- **DB-computed fields are read-only:**
  - `remaining_acres`, `remaining_bags`
  - `current_bags` (cold storage stock and grading lines)
  - `net_weight_kg`
  - Running totals (`requested_*`, `removed_bags`, `allocated_bags`), which the API maintains
- **Audit columns.** Every business record has `created_by_id`, `created_at` and `updated_at`, and detail views can show them.
- **IDs.** Business records use UUIDs. User IDs are text.
- **Media.** Field records carry `media_urls` (text arrays). There is no upload endpoint yet.

---

## 6. Backend status and API surface

- **Stack:** Fastify 5, Better Auth, Drizzle ORM with PostgreSQL, Zod
- **Address:** port `8080` by default. CORS allows `CLIENT_ORIGIN` (default `http://localhost:5173`) with credentials.
- **Auth:** Better Auth at `/api/auth/*`
  - Cookie sessions last 7 days, with a 5-minute cookie cache.
  - Login is email and password only, and email verification is required.
  - Sign-up is disabled, so users are created by head office.
  - Password reset is by email. After verification, the user is redirected to `${CLIENT_ORIGIN}/dashboard`.
- **Endpoints available today:**

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | Health check |
| `GET` | `/api/me` | Signed in | Current session and user |
| `*` | `/api/auth/*` | Varies | Better Auth (sign-in, sign-out, reset password, admin plugin) |
| `GET` | `/api/v1/access-control/users` | Head office | List users |
| `POST` | `/api/v1/access-control/users` | Head office | Create user (`name`, `email`, `password`, `role`) |
| `PATCH` | `/api/v1/access-control/users/:userId` | Head office | Edit user |
| `POST` | `/api/v1/access-control/users/:userId/ban` | Head office | Ban or unban user |
| `DELETE` | `/api/v1/access-control/users/:userId` | Head office | Delete user |
| `DELETE` | `/api/v1/access-control/users/bulk` | Head office | Bulk delete users |
| `GET` | `/api/v1/access-control/sessions` | Head office | List active sessions; every row unless `pageSize` (≤ 500, with `page`) is sent |
| `DELETE` | `/api/v1/access-control/sessions/bulk` | Head office | Revoke all other sessions |
| `GET` | `/api/v1/seasons` | Signed in | List seasons, newest first, with set-up counts: `varietySeedSizeCount`, `financeParticularCount`, `taskScheduleOverrideCount`, `rosterCount` |
| `POST` | `/api/v1/seasons` | Head office | Create a season from `startYear` (1 July to 30 June, named like `2026-27`) |
| `PATCH` | `/api/v1/seasons/:id/deactivate` | Head office | Retire; hidden from the season switcher |
| `PATCH` | `/api/v1/seasons/:id/reactivate` | Head office | Undo a deactivation |
| `DELETE` | `/api/v1/seasons/:id` | Head office | Delete a season nothing belongs to yet; `409 CONFLICT` once it has any data (deactivate it instead) |
| `GET` | `/api/v1/masters/:master` | Signed in | List; every row unless `pageSize` (≤ 500, with `page`) is sent. Optional `q`, `status` `active` / `inactive` / `all`, plus the parent filters below) |
| `GET` | `/api/v1/masters/:master/options` | Signed in | Active `{ id, name }` records for pickers, with the same parent filters |
| `POST` | `/api/v1/masters/:master` | Head office | Create |
| `PATCH` | `/api/v1/masters/:master/:id` | Head office | Edit (only the changed fields) |
| `PATCH` | `/api/v1/masters/:master/:id/deactivate` | Head office | Retire; hidden from options, kept on existing records |
| `PATCH` | `/api/v1/masters/:master/:id/reactivate` | Head office | Undo a deactivation |
| `DELETE` | `/api/v1/masters/:master/:id` | Head office | Delete an unused record, e.g. test data or a mistake; `409 CONFLICT` once anything uses it (deactivate it instead) |
| `GET` | `/api/v1/masters/task-schedule-settings` | Signed in | Overrides for `farmingSeasonId` |
| `PUT` | `/api/v1/masters/task-schedule-settings` | Head office | Create or update an override (`farmingSeasonId`, `key`, `days` 1–366) |
| `DELETE` | `/api/v1/masters/task-schedule-settings/:farmingSeasonId/:key` | Head office | Remove an override so the default applies |
| `GET` | `/api/v1/farmers` | Signed in | List farmers with `station`, `village`, `family` and the village's `state`, `district`, `policeStation`, `pincode` (`{ id, code }`) and `postOffice` (the last three can be `null`); every row unless `pageSize` is sent. Optional `q` (name, account or mobile), `status` (`ACTIVE` / `INACTIVE` / `BLACKLISTED` / `all`), `stationId`, `villageId`. With `farmingSeasonId`, each row adds `rosterId` and `rosterStatus` for that season |
| `GET` | `/api/v1/farmers/options` | Signed in | Active farmers as `{ id, name, accountNumber, villageName }` |
| `GET` | `/api/v1/farmers/families/options` | Signed in | Families as `{ id, name, primaryName, memberCount }`; optional `q` |
| `GET` | `/api/v1/farmers/:id` | Signed in | One farmer with `family.members`, `seasons` (roster history, newest first) and `createdBy` |
| `POST` | `/api/v1/farmers` | Head office | Create. `family` is `{ mode: "new", name }` (farmer becomes primary) or `{ mode: "existing", familyId }` (member). Optional `farmingSeasonId` also adds them to that season |
| `PATCH` | `/api/v1/farmers/:id` | Head office | Edit farmer fields (only the changed ones); optional `family` moves them to an existing family or a new one |
| `PATCH` | `/api/v1/farmers/:id/status` | Head office | Set `status` to `ACTIVE`, `INACTIVE` or `BLACKLISTED` |
| `DELETE` | `/api/v1/farmers/:id` | Head office | Delete a farmer nothing references yet; `409 CONFLICT` once they are on a roster or have records |
| `GET` | `/api/v1/season-roster` | Signed in | Roster for `farmingSeasonId` (required). `farmer` is the same row as in `GET /api/v1/farmers` (without the roster fields); each entry adds `contractCount`, `contractedAcres`, `contractedBags`. Optional `q`, `status` (`SELECTED` / `WITHDRAWN` / `all`) |
| `POST` | `/api/v1/season-roster` | Head office | Add `farmerIds` (up to 500) to `farmingSeasonId`, optional `remarks`. Already selected farmers are skipped and withdrawn ones selected again. Returns `{ added, reselected, skipped }` |
| `PATCH` | `/api/v1/season-roster/:id/withdraw` | Head office | Withdraw, optional `remarks`; `409 CONFLICT` if the farmer holds contracts that season |
| `PATCH` | `/api/v1/season-roster/:id/reselect` | Head office | Select a withdrawn farmer again |
| `DELETE` | `/api/v1/season-roster/:id` | Head office | Remove an entry added by mistake; `409 CONFLICT` once anything references it (withdraw instead) |

- **Masters (`:master`):**
  - Geography:
    - `states`
    - `districts` (filter `stateId`)
    - `stations`, `police-stations`, `pincodes`, `post-offices` and `villages` (filter `districtId` or `stateId`; post offices also accept `pincodeId`). Village options also carry `stationId`.
  - Crop and operations: `varieties`, `seed-sizes`, `generations`, `tuber-sizes`, `facilities`, `locations`, `graders`, `bag-types`
  - Season settings: `variety-seed-sizes` (requires `farmingSeasonId`, filter `varietyId`) and `finance-particulars` (requires `farmingSeasonId`)
  - Rules enforced by the API:
    - A station, police station or pincode cannot move to another district, and a post office cannot move to another pincode. A district can move to another state.
    - A post office takes its district from its pincode.
    - A village's police station, pincode and post office must be in the village's district, and the post office must belong to the chosen pincode. Its station may be in a neighbouring district, because stations are operational regions (for example, Bazpur station serves villages in Rampur).
    - Newly picked parents must be active. A parent the record already had may stay even if it has since been deactivated.
    - Duplicates return `409 CONFLICT`. Every write is recorded in the activity log.
- **Response envelope:**
  - Success: `{ success: true, data }`, or `{ success: true, message }`. Lists add `pagination: { page, pageSize, total, totalPages }`.
  - Error: `{ success: false, error: { code, message, details? } }`. Validation errors list each field in `details`.
  - Some access-control errors send `error` as a plain string, so the client should handle both forms.
- **Masters, seasons, farmers, the season roster, farmer fields, field plantations, field irrigations, seed contracts, seed requisitions, cold storage, nikasi, seed dispatches, stock transfers and the activity log have routes (see above).** The other business modules (sections 4.7–4.11) exist only as database schema, with no routes yet. Their screens will need mock data or must wait for matching endpoints. Rouging currently uses 10 production sample rounds. Seed supply summary still uses sample contracts, requisitions, dispatches and transfers.
- **Season-scoped farmer pickers** (contracts, transfers, gate passes and so on) should list `GET /api/v1/season-roster?farmingSeasonId=…&status=SELECTED`.
- **Legacy code:**
  - `backend/reference/production-schema/` is an older schema kept for reference only.
  - The `facility_usage` enum in `master-data.ts` is not used by any current table.

---

## 7. Open questions with the client

1. **Finance cost drivers:**
   - Is net incoming weight charged per kg or per quintal?
   - Do acres mean contracted acres or planted acres?
   - How is "Net Amount Payable" calculated, and is its rate a percentage or a flat amount?
2. **Rate history:** seed rates and finance rates are stored per season, so changing one mid-season changes past reports. Should the rate at the time be copied onto contracts or dispatches?
3. **Dispatch vs nikasi:** dispatch lines record the source facility but are not linked to the nikasi gate pass. Should every dispatch line consume a nikasi gate pass?
4. **New season set-up:** a new season starts with no seed rates, finance particulars or task schedule overrides. A "copy from previous season" action is suggested.

---

## 8. Glossary

| Term | Meaning |
|---|---|
| Season | One crop year, 1 July – 30 June (e.g. `2026-27`) |
| Roster | Farmers selected to participate in a season |
| Requisition | Farmer's request for seed against a contract |
| Nikasi | "Taking out"; bags removed from cold storage |
| Gate pass | Numbered voucher for goods moving in or out (nikasi, incoming, grading) |
| Generation | Seed multiplication generation of a seed lot |
| Seed size | Size grade label, e.g. `45-50` (mm) |
| Rouging | Removing virus-infected and off-variety plants |
| Dehaulming | Cutting potato foliage before harvest to set the skin |
| Strip test | Sampling a strip of a field to estimate yield (pre and post dehaulming) |
| Bardana | Packing bags (gunny / jute) |
| Sutli | Twine used to stitch bags |
| Paladaar | Loading / unloading labour |
| Bag type | Empty-bag kind and weight (JUTE, LENO) used to net out produce weight |
| Buy-back rate | Rate at which seed / produce is bought back from the farmer |
