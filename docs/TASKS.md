# Master Backlog

Every phase from [PHASED_REQUIREMENTS.md](../analysis/report/PHASED_REQUIREMENTS.md) decomposed into **atomic, reviewable tasks**. One task ≈ one PR.

**Task ID format:** `P<phase>-T<seq>`. Always reference this ID in branches, commits, and PRs (see [WORKFLOW.md](WORKFLOW.md)).

**Sizing rules** — if any of these is true, **split the task**:
- Diff likely > 400 LOC
- Touches > 6 files outside of generated/migration code
- More than 2 new migrations
- Bundles backend + frontend + tests for a non-trivial feature (split into BE / FE / tests)

**Status legend:** `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked

---

## Phase 0 — Project Bootstrap

See [phases/P00-bootstrap.md](phases/P00-bootstrap.md) for the full breakdown.

- [x] ~~**P0-T01** Provision local infra~~ — **skipped**: using **Laravel Herd** for MySQL 8.4 + Redis + Meilisearch + Mailpit locally (no docker-compose needed)
- [x] ~~**P0-T02** Install PHP 8.4 + Laravel installer~~ — **done before workflow**: starter kit installed, Fortify + Wayfinder + Boost wired (small follow-up: bump `composer.json` `php: ^8.3 → ^8.4`, rename package from `laravel/react-starter-kit`)
- [x] **P0-T03** Install **Horizon** (`laravel/horizon:^5`) + **Larastan** (`larastan/larastan:^3` dev); run `horizon:install`. Other packages installed when first needed: Spatie Query Builder → P1, `maatwebsite/excel` → P3, Scout + Meilisearch PHP → P8, DomPDF → P7, `spatie/laravel-backup` + Sentry → P10. **Dropped:** Activitylog (P1-T24 uses an in-house observer on `audit_logs` instead).
- [x] **P0-T04** Add remaining NPM packages (`recharts`; verify pre-installed: `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `babel-plugin-react-compiler`) — forms use Inertia `useForm`, ad-hoc requests use Inertia `useHttp` (no react-hook-form / zod / TanStack Query). Note: `vite@^8` installed (not ^7).
- [x] **P0-T05** Self-host fonts (Noto Sans Devanagari, Inter) under `resources/fonts/`; wire into Tailwind v4 `@theme`
- [x] **P0-T06** Project config files (`.editorconfig`, `.prettierrc`, `eslint.config.js` flat, `phpstan.neon` (Larastan level 6), `pint.json` already present — verify). Also: bump `composer.json` `php: ^8.3 → ^8.4`; rename package; confirm `.env` `DB_CONNECTION=mysql` + `mysql.collation=utf8mb4_0900_ai_ci`.
- [x] **P0-T07** `GET /api/health` endpoint + smoke test
- [x] ~~**P0-T08** GitHub Actions CI (php-test, php-lint via Pint, php-static via Larastan, js-test, js-lint, js-type, js-build, migration-fresh, coverage)~~ — **skipped**: deferred to DevOps phase; not blocking feature work
- [x] ~~**P0-T09** Renovate config (`renovate.json`) — grouped weekly, immediate security~~ — **skipped**: deferred to DevOps phase
- [x] ~~**P0-T10** PR template + CODEOWNERS + commitlint config~~ — **skipped**: deferred to DevOps phase
- [ ] ~~**P0-T11** `Makefile`~~ — **removed**: existing `composer run dev` / `composer test` / `composer ci:check` cover this
- [x] **P0-T12** Inertia `SetLocale` middleware stub (session-based locale, no URL prefix, default `hi`)
- [x] **P0-T13** ADR-0001 (monolith vs split), ADR-0002 (Excel library choice)

---

## Phase 1 — Foundation: Multi-Tenancy, Auth, RBAC, Reference Data

See [phases/P01-foundation.md](phases/P01-foundation.md) for the full breakdown.

### Schema
- [x] **P1-T01** Migration: `organizations`
- [x] **P1-T02** Migration: extend `users` (`organization_id`, `locale`)
- [x] **P1-T03** Migration: `roles`, `permissions`, `role_permission`, `user_role`
- [x] **P1-T04** Migration: `districts`
- [x] **P1-T05** Migration: `sessions` (academic/sports sessions, **not** Laravel sessions)
- [x] **P1-T06** Migration: `sports`
- [x] **P1-T07** Migration: `units`
- [x] **P1-T08** Migration: `tournament_tiers`
- [x] **P1-T09** Migration: `audit_logs`

### RBAC engine (in-house)
- [x] **P1-T10** `App\Auth\Rbac` service (`userHasPermission`, `userRoles`, `userPermissions`) with Redis cache + invalidation hooks
- [x] **P1-T11** `HasRoles` trait on `User` (`hasRole`, `hasAnyRole`, `assignRole`, `revokeRole`)
- [x] **P1-T12** `AuthServiceProvider::boot` — `Gate::before` for `admin`, auto-`Gate::define` per permission code
- [x] **P1-T13** Route middlewares: `role:` (any-of) and `permission:` (any-of)
- [x] **P1-T14** `config/rbac.php` declarative catalog + `php artisan rbac:sync` command
- [x] **P1-T15** Per-resource Policy stubs (MemberPolicy, CoachPolicy, TeamPolicy, TournamentPolicy, ImportPolicy, ReportPolicy, SettingsPolicy)

### Multi-tenancy + locale
- [x] **P1-T16** `BelongsToOrganization` global scope + `EnsureOrganizationScope` middleware
- [x] **P1-T17** `SetLocale` middleware (session → `users.locale` → default `hi`)
- [x] **P1-T18** `HandleInertiaRequests` shared props: `auth.user`, `auth.permissions`, `locale`, `translations`, `flash`

### Seeders
- [x] **P1-T19** Seeder: default org `UPP` + admin user
- [x] **P1-T20** Seeder: 75 UP districts (hi + en)
- [x] **P1-T21** Seeder: 5 tournament tiers
- [x] **P1-T22** Seeder: ~30 sports
- [x] **P1-T23** Seeder: sessions `2019-20` … `2026-27`, current = `2026-27`

### Audit
- [x] **P1-T24** `App\Services\AuditLogger` (in-house) on top of the P1-T09 `audit_logs` table; global Eloquent observer writes `created/updated/deleted` diffs for whitelisted models

### Reference-data CRUD (BE + FE per resource)
- [x] **P1-T25** Sessions: Form Requests + Controller + Policy + Inertia pages (Index/Create/Edit)
- [x] **P1-T26** Sports: same
- [x] **P1-T27** Units: same
- [x] **P1-T28** Districts: same
- [x] **P1-T29** TournamentTiers: same
- [x] **P1-T30** JSON `/api/v1` read endpoints for `tournament-tiers`, `sports`, `units`, `districts` (autocomplete sources)

### Frontend shell
- [x] **P1-T31** `Layouts/AppLayout.tsx` (sidebar nav + topbar + user menu)
- [x] **P1-T32** Locale switcher (PATCH `users.locale` → updates session locale, no URL redirect)
- [x] **P1-T33** Auth pages restyle (Login, ForgotPassword) to match the app shell

### Tests
- [x] **P1-T34** Pest: RBAC matrix (admin / data_entry / viewer × every gated route)
- [x] **P1-T35** Pest: org-scope leakage tests (user from org A cannot read org B data)
- [x] **P1-T36** Pest: audit log fires on every reference-data write
- [x] ~~**P1-T37** Vitest: AppLayout + locale switcher behavior~~ — **moved** to Phase FT (manual testing for frontend; Vitest batch deferred)

---

## Phase 2 — Members Module

See [phases/P02-members.md](phases/P02-members.md) for the full breakdown.

### Schema + helpers
- [x] **P2-T01** Migration: `members` (all columns, soft-delete, indexes)
- [x] **P2-T02** Migration: `name_aliases`
- [x] **P2-T03** Migration: `member_status_history`
- [x] **P2-T04** MySQL stored function `normalize_devanagari(text)` + generated column / trigger to fill `*_normalized`
- [x] **P2-T05** FULLTEXT indexes (`WITH PARSER ngram`) on `full_name_normalized`, `alias_normalized`

### Services
- [x] **P2-T06** `MemberCodeGenerator` service (per-org/year sequence, advisory-locked)
- [x] **P2-T07** Factory + seeded 10k member fixture for perf tests

### Backend (Inertia + API)
- [x] **P2-T08** `MemberPolicy` rules wired to permissions
- [x] **P2-T09** Form Requests: `StoreMemberRequest`, `UpdateMemberRequest`, `ChangeStatusRequest`, `StoreAliasRequest`
- [x] **P2-T10** `MemberController` Inertia actions (index, create, store, show, edit, update, destroy)
- [x] **P2-T11** `MemberStatusController` (POST status change → writes history)
- [x] **P2-T12** `MemberAliasController` (POST / DELETE aliases)
- [x] **P2-T13** API: `GET /api/v1/search/members` (MySQL FULLTEXT ngram + PNO exact, top-50, < 300 ms on 10k)
- [x] **P2-T14** Member model `statusHistory()`/`aliases()` HasMany + `MemberResource` Inertia props + `MemberController::show()` deferred props (contradicts separate API — see ADR-0001)

### Frontend
- [x] **P2-T15** `Pages/Members/Index.tsx` (paginated table + filter panel)
- [x] **P2-T16** `Components/MemberPicker.tsx` (debounced search via Inertia `useHttp`; reused in P3/P4/P5/P6)
- [x] **P2-T17** `Pages/Members/Create.tsx` (Inertia `useForm` + Zod mirror)
- [x] **P2-T18** `Pages/Members/Edit.tsx`
- [x] **P2-T19** `Pages/Members/Show.tsx` shell with tabs (Overview, StatusHistory, Aliases; Teams/Participations/Achievements stubs)
- [x] **P2-T20** `Components/StatusChangeModal.tsx`
- [x] **P2-T21** `Components/AliasInlineForm.tsx`

### Tests
- [x] **P2-T22** Pest Feature: CRUD happy + 422 + 403 matrices
- [x] **P2-T23** Pest Feature: search returns matches across normalization (typo + Krutidev alias)
- [x] **P2-T24** Pest Unit: `MemberCodeGenerator` (uniqueness under concurrency)
- [x] ~~**P2-T25** Pest Browser: full member create → show → edit → status change → soft-delete flow~~ — **skipped**: manual browser testing instead
- [x] ~~**P2-T26** Vitest: `MemberPicker`, `StatusChangeModal`~~ — **moved** to Phase FT

### Extensions & Deletion Lifecycle
- [x] **P2D-T01** Member soft-delete with connection impact analysis & graceful disengagement

---

## Phase 2B — Member Profile Extension & Legacy Achievements

> Discovered from WEBSITE.docx spec (May 2026). Extends P2 Members module with profile fields,
> photo upload, pre/post-recruitment legacy achievement records, and a structured benefits ledger.
> Must complete before P7 reports and P8 search-index expansion can cover the full member shape.
> Intentional sizing overrides on PR 2 & 3 (single-concern, solo workflow — noted in P02B phase file).

### PR 1 — Schema + Models + Factories (branch: `feat/p2b-t01-t04-schema-models`)
- [ ] **P2B-T01** Migration: add 10 profile fields to `members` table (photo_path, blood_group, caste, promotion_date, appointment, home_address, recruitment_type, sport_event, other_notes, team_since) + update `MemberFactory` + update `MemberResource`
- [ ] **P2B-T04** Migration: `member_legacy_achievements` (pre/post-recruitment history) + `achievement_benefits` (polymorphic benefits ledger) + Models + Factories + new RBAC permissions in `config/rbac.php`

### PR 2 — Controllers + Requests + Routes (branch: `feat/p2b-t02-t03-t05-controllers`)
- [ ] **P2B-T02** Update `StoreMemberRequest` + `UpdateMemberRequest` for new profile fields
- [ ] **P2B-T03** `MemberPhotoController` (`POST /members/{member}/photo`, `DELETE /members/{member}/photo`) + storage config
- [ ] **P2B-T05** `MemberLegacyAchievementController` (store/update/destroy) + `AchievementBenefitController` (store/update/destroy, polymorphic) + Form Requests + `MemberPolicy` additions

### PR 3 — Frontend (branch: `feat/p2b-t06-t07-t08-frontend`)
- [ ] **P2B-T06** `Members/Create.tsx` + `Members/Edit.tsx` — new profile fields + photo upload component
- [ ] **P2B-T07** `LegacyAchievementsTab` component (3-section view: भर्ती से पूर्व / ऐतिहासिक / प्रणाली में दर्ज) + wire into `Members/Show.tsx`
- [ ] **P2B-T08** Wire `achievement_benefits` onto live achievements: update `EventParticipantController` + `Events/Show.tsx` + `Members/Show.tsx` Achievements tab

### PR 4 — Tests (branch: `feat/p2b-t09-tests`)
- [ ] **P2B-T09** Pest Feature: photo upload, legacy CRUD, benefits CRUD, cross-org scope, benefits polymorphic resolution

---

## Phase 3 — Coaches Module

- [x] **P3-T01** Migration: `coaches` (incl. nullable `member_id` FK, unique `(org, pno)` where pno not null)
- [x] **P3-T02** Factory + seeder fixtures
- [x] **P3-T03** `CoachPolicy`
- [x] **P3-T04** Form Requests + `CoachController` (Inertia CRUD)
- [x] **P3-T05** API: `GET /api/v1/search/coaches`
- [x] **P3-T06** `Pages/Coaches/Index.tsx`
- [x] **P3-T07** `Pages/Coaches/Create.tsx` + `Edit.tsx` (with `MemberPicker` for optional link)
- [x] **P3-T08** `Pages/Coaches/Show.tsx` (profile shell, Teams tab stubbed)
- [x] **P3-T09** Pest Feature: CRUD + linked-vs-standalone behavior
- [x] **P3-T10** Pest Feature: editing linked coach's name does not mutate the member
- [x] **P3-T11** `CoachExportController` (index + show) + routes + Pest Feature (9 tests)
- [x] **P3-T12** Coach export FE: `Pages/Coaches/Index.tsx` bulk select + export, `Pages/Coaches/Show.tsx` individual export

---

## Phase 4 — Teams, Team-Members, Coach-Assignments

### Schema
- [x] **P4-T01** Migration: `teams` master table + soft-delete (team identity is now session-independent; `session_id` remains legacy compatibility)
- [x] **P4-T02** Migration: `team_members` session roster rows + unique `(team_id, member_id, session_id)`
- [x] **P4-T03** Migration: `coach_assignments` + unique `(team_id, coach_id, role)`

### Backend
- [x] **P4-T04** `TeamPolicy`
- [x] **P4-T05** Form Requests + `TeamController` (Inertia CRUD with embedded counts)
- [x] **P4-T06** `TeamMemberController` (strict add by IDs, audited remove, historical backfill)
- [x] **P4-T07** `TeamCoachController` (add / remove)
- [x] **P4-T08** API: `GET /api/v1/members/{member}/teams`, `GET /api/v1/coaches/{coach}/teams`

### Frontend
- [x] **P4-T09** `Pages/Teams/Index.tsx` (default-current-session filter)
- [x] **P4-T10** `Pages/Teams/Create.tsx`
- [x] **P4-T11** `Pages/Teams/Show.tsx` (details + roster + coaches sections)
- [x] **P4-T12** Wire Members `Show` Teams tab + Coaches `Show` Teams tab

### Tests
- [x] **P4-T13** Pest Feature: duplicate-add returns 422
- [x] **P4-T14** Pest Feature: cross-session membership shows correctly grouped in profile
- [x] ~~**P4-T15** Pest Browser: build a team end-to-end~~ — **skipped**: manual browser testing instead
- [x] **P4-T16** `TeamExportController` (index) + route + Pest Feature (6 tests)
- [x] **P4-T17** Teams export FE: bulk-select + Export dialog in `teams/index.tsx`

### UX Improvements — Team Show Page
- [~] **P4-T18** Backend: same-sport/session validation; stable-team carry-forward; `TeamCloneController` + `CloneTeamRequest`; movement tracking; bilingual error messages; Pest Feature tests
- [ ] **P4-T19** Frontend: `AddMemberDialog`, `AddCoachDialog`, `CloneTeamDialog` components; inline filter pills on Players/Coaches tabs; `teams/show.tsx` refactor; keyboard shortcuts (⌘⇧M / ⌘⇧H / ⌘D); bilingual UI strings
- [~] **P4-T20** Roster backfill backend: `TeamRosterService`, movement metadata, backfill preview/apply endpoints, audited removal request, historical member search mode, Pest coverage
- [~] **P4-T21** Roster backfill frontend: Team Show audited remove modal, historical backfill dialog, removed-roster section, movement source/reason display, Wayfinder refresh

---

## Phase 5 — Tournaments, Events, Participations, Achievements

### Schema
- [x] **P5-T01** Migration: `tournaments` (+ soft-delete, indexes)
- [x] **P5-T02** Migration: `events`
- [x] **P5-T03** Migration: `participations` + unique `(event_id, member_id)`
- [x] **P5-T04** Migration: `achievements` + composite index

### Backend
- [x] **P5-T05** `TournamentPolicy`
- [x] **P5-T06** Form Requests + `TournamentController` (Inertia CRUD)
- [x] **P5-T07** `EventController` (create event)
- [x] **P5-T08** `EventParticipantController` (transactional bulk write of participations + optional achievements)
- [x] **P5-T09** API: members participations + achievements endpoints
- [x] **P5-T10** API: `GET /api/v1/reports/medals` (tier × medal_type pivot)

### Frontend
- [x] **P5-T11** `Pages/Tournaments/Index.tsx`, `Create.tsx`, `Show.tsx` (Events sub-tab)
- [x] **P5-T12** `Pages/Events/Show.tsx` participants grid (inline medal selector)
- [x] **P5-T13** Wire Member `Show` Participations + Achievements tabs
- [x] **P5-T14** Interim `Pages/Reports/Medals.tsx`

### Tests
- [x] **P5-T15** Pest Feature: duplicate (event, member) → 422; idempotent bulk
- [x] **P5-T16** Pest Feature: medals pivot matches fixture ground truth
- [ ] ~~**P5-T17** Pest Browser: record a medal end-to-end~~ — **skipped**: manual browser testing instead
- [x] **P5-T18** `TournamentExportController` (index) + route + Pest Feature (7 tests)
- [x] **P5-T19** Tournaments export FE: bulk-select + Export dialog in `tournaments/index.tsx`

---

## Phase 5M — Participation & Member Media

> Parallel sprint with P2B. Polymorphic `media_files` table attaches photos to `Participation` and `Achievement`. Photos belong to a participation, or directly to a member with a required tag (P5M-T06). Files are private: `members/{member_code}/{uuid}.{ext}` on the `local` disk, shown and downloaded only through `MediaFileController`, which logs every download.

### PR 1 — Schema + Model `feat/p5m-t01-schema`
- [ ] **P5M-T01** Migration `media_files` (org-scoped, polymorphic `mediable_type/id`, `disk`, `path` unique, `original_name`, `mime_type`, `size_bytes`, `caption_hi`, `uploaded_by` FK) + `MediaFile` model + `HasMedia` trait (added to `Participation` and `Achievement`) + `MediaFileFactory` + RBAC permissions `media:upload` + `media:delete` in `config/rbac.php` (assigned to `admin` + `data_entry`)

### PR 2 — Backend `feat/p5m-t02-backend`
- [ ] **P5M-T02** `MediaPathService` (builds deterministic storage paths by walking `Participation → Event → Tournament → Member`, or `Achievement → Participation → …`) + `MediaFileController` (`store`, `destroy`) + `StoreMediaFileRequest` (mime: jpeg/png/webp, max 10 MB, max 20 files per participation, morphable type whitelist) + `MediaPolicy` + `MediaFileResource` + routes in `web.php` + storage disk config (`public` default, S3-ready)

### PR 3 — Frontend: Participation upload `feat/p5m-t03-participation-upload`
- [ ] **P5M-T03** Reusable `MediaUploadDropzone` component (shadcn Dialog + file input, thumbnail preview, upload progress) + `ParticipationMediaSheet` (opens per participant row in `Events/Show.tsx`, shows existing thumbnails grid + dropzone + delete per image) — all strings via `t()`

### PR 4 — Frontend: Member Media tab `feat/p5m-t04-member-media-tab`
- [ ] **P5M-T04** New **"मीडिया"** tab in `Members/Show.tsx` — lazy-loaded via `useHttp`; accordion grouped by tournament → event; thumbnail grid per event; lightbox on click; download + delete actions; animated skeleton empty-state while loading — all strings via `t()`

### Member media library `feat/member-media-library`
- [~] **P5M-T06** Upload photos straight to a member with a required tag; private storage for all member photos; select and download several photos as a ZIP; uploads, downloads and deletions in the member change log; gallery modal. After deploying, run `php artisan media:move-to-private` once (try `--dry-run` first) to move older photos off the public disk
- [~] **P5M-T07** Small WebP thumbnails (640 px) for grids and lists, made on upload or on first view
- [x] **P5M-T08** The same Media tab for coaches and team prabharis: upload with a tag, view, download as ZIP, delete, and the change log. Files are in `coaches/{id}` and `incharges/{id}`. Photos follow the permissions of the person: `coaches.*` and `incharges.*`, or `media.upload` and `media.delete` together with the view permission

---

## Phase 7N — Single Name Field Cleanup

See [phases/P07N-name-field-cleanup.md](phases/P07N-name-field-cleanup.md) for the full breakdown.

- [~] **P7N-T01** Phase docs + journal bootstrap
- [ ] **P7N-T02** Core schema migration for neutral domain names
- [ ] **P7N-T03** Backend models, requests, resources, controllers, and API payloads
- [ ] **P7N-T04** Seeders, factories, and master data CSV cleanup
- [ ] **P7N-T05** Reports, exports, and search cleanup
- [ ] **P7N-T06** React/Inertia frontend neutral-name field cleanup
- [ ] **P7N-T07** Final compatibility removal and verification sweep

### PR 5 — Tests `feat/p5m-t05-tests`
- [ ] **P5M-T05** Pest Feature: upload happy path (jpeg/png/webp), type rejection (PDF → 422), size rejection (> 10 MB → 422), max-count rejection (> 20 → 422), cross-org 403, `media:delete` gating (viewer → 403), media retrieval grouped by member endpoint

---

## Phase 6 — Excel Import Pipeline (split into 6 sub-sprints)

> **Skipped** — deferred to a later sprint. All P6 tasks remain defined below for future implementation.

This is the largest single phase — broken into 6 logical sub-sprints.

### Sub-sprint 6A — Schema + storage
- [ ] ~~**P6-T01** Migration: `imports`~~ — **skipped**: phase deferred
- [ ] ~~**P6-T02** Migration: `import_rows`~~ — **skipped**: phase deferred
- [ ] ~~**P6-T03** S3 (MinIO) upload action + signed URL helper~~ — **skipped**: phase deferred

### Sub-sprint 6B — Parser core (services, no DB writes)
- [ ] ~~**P6-T04** `KrutidevConverter` + ≥50 reference-pair unit tests (ADR-0005: per-cell detection heuristic)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T05** `DateParser` (all documented formats incl. Krutidev "ls" = "से")~~ — **skipped**: phase deferred
- [ ] ~~**P6-T06** `CellExtractors`: `extractPno`, `splitRankName`, `splitMultiPerson` (+ unit tests)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T07** `SheetClassifier` (returns one of 10 classes; tests against real `analysis/raw_*` samples)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T08** `SectionScanner` (stateful banner + header + data rows walker)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T09** `RowParsers` per sheet class (output staging records)~~ — **skipped**: phase deferred

### Sub-sprint 6C — Identity resolution
- [ ] ~~**P6-T10** `IdentityResolver` (PNO exact → name FULLTEXT ngram score ≥ threshold + Levenshtein tie-break → ambiguous candidates)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T11** Resolver unit tests against curated fixtures (must include known Krutidev edge cases)~~ — **skipped**: phase deferred

### Sub-sprint 6D — Applier (DB writes, idempotent)
- [ ] ~~**P6-T12** `ImportApplier` core (transactional per-row, idempotency keys for participations + team_members)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T13** Compensating-action log for rollback~~ — **skipped**: phase deferred
- [ ] ~~**P6-T14** `ApplyImportJob` (Horizon-queued)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T15** `RollbackImportAction` (24 h time-window, admin-gated)~~ — **skipped**: phase deferred

### Sub-sprint 6E — Workflow (HTTP + jobs)
- [ ] ~~**P6-T16** `POST /imports` upload + `ParseImportJob` dispatch (sha256 dedupe)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T17** `ImportRowController` (PATCH to resolve / reject)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T18** `POST /imports/{id}/apply` and `POST /imports/{id}/rollback` (Policy-gated)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T19** API: `GET /api/v1/imports/{id}/progress` (live counts for polling)~~ — **skipped**: phase deferred

### Sub-sprint 6F — Review UI
- [ ] ~~**P6-T20** `Pages/Imports/Index.tsx`~~ — **skipped**: phase deferred
- [ ] ~~**P6-T21** `Pages/Imports/Create.tsx` (upload wizard + sheet-detection preview + mapping override)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T22** `Pages/Imports/Show.tsx` — Summary tab (counts + Recharts)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T23** `Pages/Imports/Show.tsx` — Review queue tab (ambiguous rows + inline `MemberPicker`)~~ — **skipped**: phase deferred
- [ ] ~~**P6-T24** `Pages/Imports/Show.tsx` — Diff preview tab~~ — **skipped**: phase deferred
- [ ] ~~**P6-T25** Live progress bar (Inertia polling, 3 s interval)~~ — **superseded by P6-T28** (Reverb push, no polling)
- [ ] ~~**P6-T26** Pest Browser: upload → review → apply → verify happy path against the `UP POLICE TEAM PLAYERS DETAILS UPDATED.xlsx` fixture~~ — **skipped**: phase deferred
- [ ] ~~**P6-T27** Pest Feature: re-upload (same sha256) blocked; re-apply idempotent~~ — **skipped**: phase deferred

### Sub-sprint 6G — Queued member import + live Reverb sync
- [ ] **P6-T28** Member Excel import moved off-request into queued `ProcessMemberImportJob` (unique per import, retries, `failed()` hook); result pushed over **Laravel Reverb** via `MemberImportFinished` on private `organization.{id}` channel; members index subscribes with `@laravel/echo-react` and live-reloads the table + sonner toast on completion — no polling. Replaces the sync `MemberImportController::store` flow.
- [ ] **P6-T29** Row-wise live import sync: server publishes over plain HTTP to loopback Reverb (`REVERB_INTERNAL_*` decoupled from the browser-facing `wss://reverb.test` endpoint) and broadcasts are transport-failure-proof (never fail the job); new `MemberImportRowProcessed` per-row event; import modal streams rows (PNO, name) with live checkmarks in the same dialog and correlates by flashed `import_id`.
- [x] **P6-T30** Remove coach `nis_certified` check end-to-end (migration, model, requests, exports, print, listing/show/create/edit UI, i18n, tests); `nis_master_id` retained — PRs #180 (merged) + #181 (revisions: restore `nis_master_id`, show NIS info on profile)

- [x] **P6-T37** Member rank/initial-rank localized against ranks master (name/name_en) across listing, show, quick-view, print preview, print listing and Excel export; export rows map category/level raw keys to localized labels — PR #188
- [x] **P6-T38** Coach special achievements: standalone `coach_special_achievements` table (separate from member), CRUD + private order document (upload/preview modal/download), route-backed tab on coach profile, RBAC permission, audit wiring, en+hi keys — PR #191
- [x] **P6-T39** Coach playing-career achievements (standalone table, isolated from all medal tallies) with CRUD section in Achievements tab; sports-master select, date validation, full-width venue; special + playing achievements wired into print preview and quick view — PR #192
- [x] **P6-T40** Playing career achievements event-derived for member-linked coaches (read-only, Team/Individual badge); legacy free-form fallback for unlinked coaches — PR #193
- [ ] **P6-T41** Member → Coach/Prabhari conversion with auto-sync (plan parked in journal; not started)

- [x] **P6-T43** DatePicker direct-typing fix in shared component (local draft, strict full-date parsing, blur revert) — global across 23 usages — PRs #195 + #196 (rev) + #197 (rev: month separator)
- [x] **P6-T42** Playing achievements event-structured standalone records: event_type (team/individual) form field, source_achievement_id provenance column reserved for future copy-from-member — PR #194
- [x] **P6-T44** Playing career achievements render as proper tables (shared Table component) for both legacy and member-derived lists — PR #199
- [x] **P6-T45** Driver-aware lineup count in TournamentProfileData (JSONB_ARRAY_LENGTH pgsql / JSON_ARRAY_LENGTH sqlite / JSON_LENGTH mysql) — fixes SQLSTATE crash after tournament creation — PR #200 (merged `fa32564c`)
- [x] **P6-T46** team_id stored on individual-event participations (resolved from active team membership; backfill migration); team-vs-individual classification moved to events.event_type; individual medals now reach coach achievements — PR #201/#202 (final merge `22950076`)
- [x] **P6-T47** Fix team-event participation media not appearing on member media tab; one participation per team with `lineup_member_ids`; participant candidate list excludes already-lined-up members — PR #203
- [x] **P6-T48** Fix shared `ConfidentialDocumentPreview` modal width on desktop: override `sm:max-w-lg` so modal uses full viewport width at all breakpoints — PR #204
- [x] **P6-T49** Audit and fix missing Hindi translations on coach promotion/reward tab and related profile pages — PR #206
- [x] **P6-T50** Fix coach promotion/reward modal: pre-fill current rank, enforce per-mode validation, and correct audit-log subject — PR #207
- [x] **P6-T51** Show readable coach role labels on coach assignments tab (`Head Coach` / `Assistant Coach` instead of `HEAD` / `ASSISTANT`) — PR #208
- [x] **P6-T52** Cross-module guards: block deleting tournament/event/participation/medal when used as coach or member promotion/reward evidence — PR #209
- [x] **P6-T53** Fix missing Hindi/English translations and localize enum labels on team prabhari (incharge) listing, profile, print, and team assignment panel — PR #210
- [~] **P6-T54** Remove designation field from incharge module and team incharge surfaces (forms, listing, show, print, team panel) — PR #211

- [x] **P6-T36** Print preview polish: remove duplicate name heading (both pages), drop 'Display name' row from coach print, full rank names on office print, 23 missing Hindi keys + From/To rank translation fixes — PR #187
- [x] **P6-T35** Redesign coach profile print preview to match the member print design (letterhead + frame + watermark, pill section toggles, member print helpers, cloned print window) — PR #186
- [x] **P6-T34** Full-view document modal (shared ConfidentialDocumentPreview) + coach posting unit/district mutual exclusivity (prohibits validation + clear/disable UI, mirrors member module) — PR #185

- [x] **P6-T33** Remove duplicate 'Coach Listing' h1 header from the coach listing print page (letterhead subtitle already carries the report title) — PR #184
- [x] **P6-T32** Remove coach designation fields (`designation`, `designation_master_id`, `designation_en`) end-to-end and drop columns; add NIS info column to active coaches listing — PR #183
- [x] **P6-T31** Coach certification document upload: file input in add/edit dialog (pdf/jpeg/png/webp, 5 MB), private `local` disk storage with meta columns, per-row "View document" button opening the shared `ConfidentialDocumentPreview` modal with download — PR #182

---

## Phase 7 — Reports & Exports

- [x] **P7-T01** `ReportPolicy` + shared filter trait (`session_id`, `sport_id`, `unit_id`, `tier_id`)
- [x] **P7-T02** Service: MedalTallyReport (session × tier × sport)
- [x] **P7-T03** Service: MedalsByMemberReport (top-N)
- [x] **P7-T04** Service: TeamRosterReport
- [x] **P7-T05** Service: ResignationDismissalLogReport
- [x] **P7-T06** Service: UnitHeadcountReport (replaces `SANKHYATMAK`)
- [x] **P7-T07** Service: PlayerLevelSummaryReport (replaces `PLAYERS LEVEL`)
- [x] **P7-T08** Service: NewJoinersReport
- [x] **P7-T09** Service: AchievementHistoryReport
- [x] **P7-T10** `ReportController` Inertia (`Index`, `Show`)
- [x] **P7-T11** Report export (XLSX via `maatwebsite/excel`), downloaded directly; see the update in ADR 0002
- [ ] **P7-T12** Report export (PDF via DomPDF with Noto Sans Devanagari embedded)
- [ ] **P7-T13** API mirror: `GET /api/v1/reports/{key}`
- [ ] **P7-T14** `Pages/Reports/Index.tsx` gallery + `Pages/Reports/Show.tsx` (filter + table + Recharts + export buttons)
- [ ] **P7-T15** Pest Feature: numbers match SQL-counted ground truth
- [ ] **P7-T16** Visual check: PDF Devanagari renders correctly
- [ ] **P7-T17** Bug: `reports/show.tsx` renders nested-object cells as raw JSON — add `renderCellValue(val: unknown): string` helper that extracts `name_hi` / `name` / `label` / `code` from objects and joins array values with `, `; affected: `team-roster` (`team`, `members` columns) and `medal-tally` (`tier` column)
- [ ] **P7-T18** Tournament show page UX — remove inline `AddEventPanel`; add `AddEventDialog` / `EditEventDialog` / `ConfirmDeleteDialog` modals; per-row edit+delete on events table; confirm modal on tournament delete; backend: `PATCH` + `DELETE` for `EventController`
- [ ] **P7-T19** Event show page UX — replace inline-edit participant grid with individual add/edit/delete per participant; `AddParticipantDialog`, `EditParticipantDialog`, confirm-remove; backend: `PATCH` + `DELETE` for `EventParticipantController`

### Phase 7P — Player Performance Points System

- [ ] **P7P-T01** Foundation: add `participation_awards` migration + `ParticipationAward` model + factory; add `participationAwards()` relation on `Participation`; register scoring rules in `config/player_points.php`
- [ ] **P7P-T02** Service: `PlayerPointsService` returns audited line-item scoring breakdown plus totals by member/session/sport/tier using achievements + awards + config rules
- [ ] **P7P-T03** Report: `PlayerPerformanceReport` + `ReportController` + reports nav entry for `player-performance-ranking` with filters (`session_id`, `sport_id`, `unit_id`, `tier_id`, `limit`)
- [ ] **P7P-T04** Frontend: `Reports/Show` support for player performance ranking table and chart; expose rank, total points, participation count, medal summary, award summary
- [ ] **P7P-T05** Member profile: add `Performance` tab on `Members/Show.tsx` with overall points, current-session points, season breakdown, and event-wise scoring ledger
- [ ] **P7P-T06** Pest coverage: schema/model tests, scoring service unit tests, report feature tests, and member-performance tab data tests

---

### Phase 7R — Reports Suite

See [phases/P07R-reports-suite.md](phases/P07R-reports-suite.md) for the details of each task.

**R1 — Shared base and strength**
- [x] **P7R-T01** Shared columns, print and Excel for the reports, and the Strength Report

**R2 — Athletes and teams**
- [x] **P7R-T02** Team Roster with one row per player
- [x] **P7R-T03** Joining and Exit Log
- [x] **P7R-T04** Team Staffing
- [x] **P7R-T05** Missing Details
- [x] **P7R-T06** Age and Service
- [x] **P7R-T07** Team Movements

**R3 — Medals and performance**
- [x] **P7R-T08** Medals reports: columns, Hindi PDF and Excel, one Medal Tally
- [x] **P7R-T09** Medals by Member and Achievement History
- [x] **P7R-T10** Player Performance Ranking: columns, print and Excel
- [x] **P7R-T11** Participation Report
- [x] **P7R-T12** Promotions and Rewards

**R4 — External coaching and calendar**
- [x] **P7R-T13** External Attendance Summary
- [x] **P7R-T14** External Performance Trend
- [x] **P7R-T15** Sports Calendar Status

**R5 — Reports page and charts**
- [x] **P7R-T16** Reports page with groups and descriptions
- [x] **P7R-T17** Graphs for the Strength Report, Medal Tally and External Attendance Summary
- [x] **P7R-T18** Final check of all reports
- [x] **P7R-T19** Status Report: athletes, coaches and team prabharis by status
- [x] **P7R-T20** Strength Report by level, with filters for level, category, gender and rank; the names behind a number are a report with their own columns, print and Excel
- [x] **P7R-T21** Medal winners in the Strength Report, as numbers, columns and a filter

### External coaching of one athlete

The tab "External coaching" on the page of an athlete, for athletes with years of records. The numbers follow the External Attendance Summary: corrected statuses count, rejected records do not.

- [x] **Data:** index on athlete and date, day counting shared with the report (`AttendanceDays`), `MemberExternalCoaching` with the days per month and in total. Attendance and performance need their own permissions. The print loads only the assignments.
- [x] **Layout:** the totals, filters by training and year, and three views with counts (attendance, performance, assignments) that load only their own rows. Attendance has a table of months and below it the days of the chosen month; performance updates come in pages of 25. No limit of 50 records any more.
- [x] **Links:** "Open in attendance list" with the athlete shown as a filter, and a link from each day to its review, whose "Back" returns to the athlete.

### Same details for athletes, coaches and team prabharis

The client wants the three records to match. All three get the same personal and service details, with the same names and in the same order. Details that belong to one role stay there: category, level and playable sports for athletes; NIS info, tier and certifications for coaches. Caste stays with athletes. Nothing is copied between the records of one person; that is P6-T41.

- [x] **Team prabhari details:** English name, father's name, gender, date of birth, blood group, address, home district, posting, joining date, initial rank and promotion date in the form, the profile, the list columns, the print and the change log. All optional.
- [x] **Coach and athlete details:** English name, father's name, home district, joining date, initial rank and promotion date for coaches; email for athletes. In the form, the profile, the list columns, the quick view, the print and the change log. All optional. The coach form has the same two parts as the form of a team prabhari. A recorded promotion also sets the promotion date of the coach. The athlete import template has no email column.
- [x] **Team prabhari tabs:** "Promotions & rewards" with a private document, and "Status history" with the eight statuses of a coach, each change with date and reason. Both are also in the print and the change log. The status replaces the active switch of the form and can be filtered in the list; only active prabharis can be assigned to a team. A recorded promotion sets the rank and promotion date. Records of a prabhari need no tournament events as evidence, as a prabhari has none.
- [x] **List columns:** "English name" and "Status" can be added in all three lists. Both are hidden at first.
- [x] **Team prabhari list:** the profile photo comes first, then name, PNO and rank. Name and PNO open the profile. Without a photo, users who may edit can upload one from the list.
- [x] **Statuses as master data:** the statuses of athletes, coaches and team prabharis are managed in Settings › Reference Data › Statuses (`service_statuses`) instead of fixed lists in the code. Each status has a name in both languages, the modules it is offered in, whether the person has left the service (this decides who is in the Joining and Exit Log), and an order. The code of a status never changes. A status in use can only be switched off; Active and Inactive can only be renamed and moved, because the app uses them. `php artisan statuses:sync` adds statuses that people have but the list does not, and shows how many people have each; `deploy.sh` runs it. External coaches keep their own fixed statuses, which control their invitation and login.
- [x] **Tabs of the profile pages:** the admin chooses in Settings › Reference Data › Profile tabs which tabs are shown on the pages of athletes, coaches, team prabharis, external coaches and teams. All are shown until one is hidden. The hidden ones are kept by route name, such as `incharges.media`, in `organizations.hidden_profile_tabs`. The address of a hidden tab opens the overview (`RedirectHiddenProfileTab`), so old links and saved forms still work. Hiding deletes nothing and is not a permission: prints, exports and reports still show the records. Always shown are the overview and the players of a team, whose print page has the same address. A new tab must be added to `App\Support\ProfileTabs`. Tournaments have one tab beside the overview, so there is nothing to choose.

### Documents of external coaches

- [x] **Own tab:** the documents are in the tab "Documents" after the overview (`external-coaches.documents`), no longer in the form or the overview. They are boxes in a grid: the first one is for uploading, chosen files are added as new boxes where their type is set. Several can be uploaded together, up to 17 MB. Everyone who may see the coach can open them; adding and removing needs `external-coaches.update`.

### File uploads

- [x] **One upload for all files:** everything in `resources/js/components/shared/file-upload/`. `FileUpload` is the field for one file of a form: choose or drop it, see its name, size and picture, replace or remove it, and follow the percentage while it is sent. `DropArea` with `FileRow` is for several files, such as photos, `PhotoTile` for profile photos. The `row` fits between form inputs, the `area` is for places where the upload is the main thing; both follow the width of their place, not of the screen. Allowed types and sizes are in `FILE_RULES`, which must match the form request on the server. A wrong or too large file is refused before it is sent. The attendance photo still comes from the camera only.

### Records

A record is kept apart from the medal: an athlete can win gold and break a record with the same result.

- [x] **Records on the event page:** a result with a medal can have a record, with the old record, its holder (an athlete of the system or a typed name) and the new record. An empty old record means a first record. One row in `event_records` is one record; `participations.event_record_id` links everyone who set it, so a team event has one record for all who took part, not for the squad. The medal cannot be removed while the record exists. The migration also adds the missing indexes on `participations.member_id`, `achievements.participation_id` and `events.tournament_id`.
- [x] **Records on the athlete profile:** the achievements tab shows the record beside the medal. Adding or changing it needs `tournaments.update`, as on the event page. A team in a team event has one result: "Add achievement" and "Add participant" both save it with `SaveTeamResult`, which gives the medal, position and record to everyone who took part. On the event page, the medal and the record are added and changed in their own columns; the row actions are only about the player. A record needs a medal, so a result without one shows only "Add medal". The pages call it "Merit record", the client's word for it; it is not the "Merit" medal type.
- [x] **Merit Records report** (`MeritRecordsReport`): one row per record with the names of everyone who set it, the medal, the old and the new record and the old holder. The filters choose the records, so a search for one player still shows the whole team.
- [ ] **Remove "Merit" from the medal types** for new entries, and correct the medal counts. Old merit medals on the live server need a decision first.

### Icons

- [x] **Coloured icons:** menus, headings, tiles, tabs, empty lists and uploads show their icons in colour. The colour of each icon is set once in `resources/js/lib/icon-tones.ts`; an icon that is not listed there is grey, so add new menu icons to the list. Use `ColorIcon` for a plain icon and `IconTile` for one in a coloured square (`components/shared/color-icon.tsx`). View, edit, delete, download and print buttons get their icon colour from one rule in `resources/css/app.css`, only in `outline` and `ghost` buttons.

### List tables

- [x] **Coaches list lined up:** text columns start at the left and the rank stands below the name. Set `align: 'left'` on a column in `table-columns.ts` for text of different lengths; all other columns stay centered.

### Toast messages

- [x] **Own toast:** at the bottom center of the page, just above the save bar. A round icon pops up, moves to the left while it opens into the message, and closes the same way backwards after 4 seconds (8 with a button such as "Undo"). It waits while the mouse is on it or another browser tab is open. Use `toast` from `@/lib/toast`; the server sends `Inertia::flash('toast', …)` as before. Replaces `sonner`, which removes a toast too early for the closing animation; the package is removed.

---

## Phase 8 — Search Backend Upgrade (Meilisearch)

- [ ] **P8-T01** Configure Scout + Meili driver; env wiring
- [ ] **P8-T02** Searchable trait on `Member` (doc shape per spec)
- [ ] **P8-T03** Searchable trait on `Tournament`
- [ ] **P8-T04** Meili index settings: synonyms (`खिलाडी ↔ खिलाड़ी`, …), typo tolerance, filterable attrs
- [ ] **P8-T05** `SyncToSearchJob` (queued via Horizon) + model observers
- [ ] **P8-T06** `php artisan search:reindex` command (chunked, < 60 s for 10k)
- [ ] **P8-T07** Swap `/api/v1/search/members` and `/api/v1/search/tournaments` implementations (contracts unchanged)
- [ ] **P8-T08** Pest Feature: contract parity vs Phase-2 (golden response fixtures)
- [ ] **P8-T09** Perf test: < 100 ms search on 10k members

---

## Phase 9 — Bilingual UI Polish + Localization Coverage

- [ ] **P9-T01** Audit all JSX → extract literals to `resources/lang/areas/<area>/{hi,en}.json`
- [ ] **P9-T02** `resources/lang/hi/validation.php` + `lang/en/validation.php`
- [ ] **P9-T03** Add ESLint rule: fail on JSX text literals
- [ ] **P9-T04** Sidebar / menu / page titles bilingual
- [ ] **P9-T05** Locale-aware date formatting (`dd MMM yyyy`, Devanagari numerals toggle)
- [ ] **P9-T06** Export jobs honor caller locale (read from session at dispatch)
- [ ] **P9-T07** Pest Browser: toggle locale on each top-level page

---

## Phase 10 — Audit Logs UI, Backup, Hardening, Demo Polish

- [ ] **P10-T01** `Pages/AuditLogs/Index.tsx` (filter + diff viewer; admin only)
- [ ] **P10-T02** `spatie/laravel-backup` config + scheduled daily DB + S3 backup
- [ ] **P10-T03** Rate limiting on auth + search routes
- [ ] **P10-T04** `SecurityHeaders` middleware (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- [ ] **P10-T05** Sentry backend (`sentry/sentry-laravel`)
- [ ] **P10-T06** Sentry frontend (`@sentry/react`)
- [ ] **P10-T07** Health check upgraded: DB + Redis + Meili + S3 reachability
- [ ] **P10-T08** Empty-state designs for every list screen
- [ ] **P10-T09** `DemoSeeder` (500 members, 50 coaches, 30 teams, 20 tournaments, 200 participations)
- [ ] **P10-T10** README "Run a demo" section + `make demo`
- [ ] **P10-T11** Smoke E2E covering every top-level page (admin role)

---

## Phase FT — Frontend Component Tests (Vitest)

All Vitest component/unit tests are batched here. Frontend flows are validated manually during development; this phase runs as a dedicated sprint once enough components exist to make the setup worthwhile.

- [ ] **FT-T01** Setup: `vitest.config.ts`, `resources/js/tests/setup.ts`, `@/` alias, `@testing-library/jest-dom` — _packages already installed_
- [ ] **FT-T02** `LocaleSwitcher` — renders both buttons; active has `aria-pressed`; click inactive calls `router.patch`; click active is a no-op
- [ ] **FT-T03** `NavMain` — renders items with correct hrefs; active URL sets `data-active`; group label renders
- [ ] **FT-T04** `AppLayout` / `AppSidebar` — smoke-render; sidebar item list matches `mainNavItems` + `referenceDataNavItems`
- [ ] **FT-T05** `MemberPicker` — debounced input fires `useHttp`; results render; selecting fires `onSelect` callback
- [ ] **FT-T06** `StatusChangeModal` — open/close; form submits with correct payload; validation errors display
- [ ] **FT-T07** Add `"test": "vitest run"` and `"test:coverage": "vitest run --coverage"` scripts to `package.json`; update `docs/STACK.md` with installed Vitest version

---

## Phase 11+ — Future (post-MVP, not scheduled)

Tracked at high level only. Each becomes its own phase file when prioritized.

- F1 Kit issuance & inventory
- F2 Sports fund ledger
- F3 Tournament bracketing
- F4 Attendance & fitness
- F5 Medical records + document uploads
- F6 Public athlete profile pages
- F7 Multi-org tenancy UI
- F8 Mobile app / PWA
- F9 Notifications (SMS/WA/email)
- F10 Analytics dashboards
- F11 Public REST API + tokens (Sanctum)
- F12 Krutidev-original audit view
