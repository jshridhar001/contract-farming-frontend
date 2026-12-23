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
  - There are no routes yet to edit, delete or upload a document for a contract.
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
- **Cold storage stock:**
  - `facility_stock` has one line per season, facility, variety, seed size and generation.
  - Each line stores `initial_bags`, a running `removed_bags` total, and a DB-computed `current_bags`. Stock can never go negative.
- **Nikasi gate pass:**
  - Each pass removes bags from one stock line.
  - Cancelling a pass returns the bags to the line.

### 4.6 Dispatch and stock transfer
- **Tables:** `seed_dispatch`, `seed_dispatch_line`, `stock_transfer`, `stock_transfer_line`
- **Enums:** dispatch `IN_TRANSIT` / `DELIVERED` / `CANCELLED`; transfer `ACTIVE` / `CANCELLED`
- **Dispatch:**
  - A dispatch is one truck, with truck number, optional driver mobile, gate pass number, weight slip and gross/tare weights. `net_weight_kg` is DB-computed.
  - Each line fulfils exactly one requisition (acre or bag) from one facility, with a seed size, generation and number of bags.
  - Acre requisitions are still dispatched in bags. Acres covered = bags ÷ `seed_bags_per_acre`.
  - There is no route planning or OTP confirmation in this version.
- **Stock transfer:**
  - Moves bags from one farmer to another. Both farmers must be on the roster and must be different.
  - There is no receiving step: an `ACTIVE` transfer applies immediately.
- **Farmer final seed stock is computed, not stored:**
  - Dispatched bags (excluding cancelled dispatches)
  - plus `ACTIVE` transfers in
  - minus `ACTIVE` transfers out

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

### 4.8 Farmer fields and plantation
- **Tables:** `farmer_field`, `field_plantation`
- **Fields:**
  - Fields are registered per season.
  - The name is unique per farmer per season. Each field has `acres` (> 0), an optional `geo_location` and an `assigned_officer_id`.
  - Different fields of the same farmer can have different officers.
- **Plantation:**
  - A plantation is a sowing on a field, with variety, seed size, bags, acres planted and a date range.
  - It can optionally link to one acre or bag contract.
  - It carries `media_urls` and remarks.

### 4.9 Field operations
- **Common shape:** every operation belongs to a plantation, and its field and season must match the plantation's. Operations have `start_date`, `end_date` (not before the start), `media_urls` and `remarks`.
- **Operations:**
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
- **Masters, seasons, farmers, the season roster and seed contracts have routes (see above).** Notarised contracts and the other business modules (sections 4.5–4.11) exist only as database schema, with no routes yet. Their screens will need mock data or must wait for matching endpoints.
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
