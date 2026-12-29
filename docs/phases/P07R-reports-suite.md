# Phase 7R — Reports Suite

> Follows Phase 7 (first reports) and Phase 7P (points). The system is new and holds little data so far, so reports are built for the records the app can store, not only for those it holds today.

**Goal:** staff no longer build reports by hand in Excel. Every report can be filtered, shown with the columns the user needs, printed on the official letterhead and downloaded as Excel.

**Exit criteria:**

- Every report has the Columns button, print and Excel, and all three show the same columns, rows and filters.
- All numbers of athletes include those posted to a unit and those posted to a district.
- Every report works in Hindi and in English, and with no data.

---

## Rules for every report

- A report is a class in `app/Services/Reports/` that implements `Report`. It names its columns once in `columns()`; the page, the print and the Excel file all use that list.
- Values are formatted on the server (codes, ranks, dates), so the three outputs cannot differ.
- An athlete is posted to a unit **or** to a district, never both. Use `App\Support\Reports\Posting` for the filter and the name.
- A report about people has the search box for a name or a PNO: list `member_name` in `use-report-filters.ts`. The search is `PersonFilters::search()`, which also finds the name in Latin letters, as the list of athletes does.
- Inactive athletes are in every report. Strength, Age and Service, Missing Details and Team Roster can be limited to active or inactive ones with `App\Support\Reports\PlayerStatus`, which uses the rule of the tabs in the list of athletes. Athletes who left the service (`JoiningExitReport::EXIT_STATUSES`) are not in Strength, Age and Service and Missing Details, but in the Joining and Exit Log.
- Closing a session ends the memberships of a team. The Team Roster still shows these players (`TeamPlayers::ofAllSessions()`), with one roster per team and session.
- The session of a team is in `team_session_statuses`, not in `teams.session_id`, which stays the same when the team is carried forward. Use `App\Support\Reports\TeamSessions` and match players and coaches by team and session, or they count twice.
- Columns with personal details (mobile, date of birth, father's name, address, caste) need `members.view`, not only `reports.view`.
- Rows that belong together, such as the players of a team with a medal, can share cells in the print and the PDF: give the column `sharedBy`. An Excel file has no shared cells, so it can be sorted and filtered.
- A report with a row per athlete or event comes in pages of 25 rows: add its key to `ReportController::PAGED_REPORTS`. The print and the Excel file always have all rows.
- The names behind a number are a report too, so they have the Columns button, print and Excel: add it to `ReportController::SUBREPORTS`, which keeps it out of the menu.
- PDF is "Save as PDF" in the print window. The medals report keeps its background PDF.
- Test the numbers against records created in the test, including an empty report.

---

## Phases and tasks

One task is one branch and one PR into `staging`.

### Phase R1 — Shared base and strength

- **P7R-T01 — Shared columns, print and Excel, and the Strength Report**
  - Base: `Report`, `ReportColumn`, `ReportTable`; the Columns button, print page and Excel file for every report on the shared page.
  - Strength Report by level, posting, sport, team, rank or home district: women/men, Ground Duty/Sports Quota, levels and a total row. The number of athletes of each level is also above the table. Filters for level, category, gender and rank. Every number opens the names behind it, with columns of their own.
  - Replaces Unit Headcount and Player Level Summary (and the sheets `SANKHYATMAK` and `PLAYERS LEVEL`).

### Phase R2 — Athletes and teams

- **P7R-T02 — Team Roster:** one row per player grouped by team, with rank, PNO, role, posting, mobile, coach and in-charge; filter by session, sport, team and posting; one team per printed page.
- **P7R-T03 — Joining and Exit Log:** merges New Joiners and the Resignation Log; all exit types (resigned, dismissed, retired, deceased, disqualified), with date, reason and years of service.
- **P7R-T04 — Team Staffing:** coach, in-charge and player count per team, with a filter for teams without a coach or in-charge.
- **P7R-T05 — Missing Details:** athletes, coaches and teams with incomplete records; one filter per missing detail and a link to the edit page.
- **P7R-T06 — Age and Service:** age, years of service and expected retirement date per athlete, with age groups.
- **P7R-T07 — Team Movements:** who joined, left or changed team, with date, role and reason. Leaving one team and joining another in the same sport and session is one change of team.

### Phase R3 — Medals and performance

- **P7R-T08 — Medals reports:** Columns button for tally and details, Hindi PDF and Excel; removes the second, older Medal Tally.
- **P7R-T09 — Medals by Member and Achievement History:** rank, sport, team and posting; print and Excel. The Achievement History has a tab by athlete, with one athlete per printed page, so the full medal record of one athlete is one print.
- **P7R-T10 — Player Performance Ranking:** Columns button, print and Excel with the chosen grouping.
- **P7R-T11 — Participation Report:** who played in which tournament and event, also without a medal; participations and medals per athlete, sport or tournament.
- **P7R-T12 — Promotions and Rewards:** promotions, cash rewards and medal benefits of athletes and coaches by medal, date, rank and order number, with totals.

### Phase R4 — External coaching and calendar

- **P7R-T13 — External Attendance Summary:** present, late, absent and excused days with a percentage per athlete, coach or venue for a period. Corrected statuses count instead of the first ones, and rejected records do not count.
- **P7R-T14 — External Performance Trend:** first, latest and average score per athlete, and the change between them.
- **P7R-T15 — Sports Calendar Status:** planned competitions per year and whether their report has arrived.

### Phase R5 — Reports page and charts

- **P7R-T16 — Reports page:** reports grouped under Athletes, Teams, Medals and performance, External coaching and calendar; a short description each; the same groups in the side menu beside the reports. Both come from `report-groups.ts`, so a new report is added there too.
- **P7R-T17 — Charts:** a graph for the Strength Report, Medal Tally and External Attendance Summary, using Recharts as the dashboard does. The table and the graph are in two tabs, "Data" and "Graph", and the graph shows every row of the table that has a number. It is on the page only, not in the print or the Excel file.
- **P7R-T18 — Final check:** all reports in both languages, with no data and with 5,000 athletes; docs updated.
- **P7R-T19 — Status Report:** a tab each for athletes, coaches and team prabharis, with their status, since when and why, newest change first. The statuses in the filter are those of Settings › Reference Data › Statuses, so a new status needs no change here. The Joining and Exit Log lists only those who joined or left; this report has everyone.
- **P7R-T20 — Strength Report by level:** a tab with a row per level, the number of each level above the table, and filters for level, category, gender and rank. The names behind a number are a report of their own, with a button back to the numbers. The number becomes filters there (`StrengthReport::filtersOfNumber()`); a team, home district or age group has no filter and stays a `group`.
- **P7R-T21 — Medals in the Strength Report:** how many athletes won a medal, gold, silver, bronze or none, as numbers, columns and a filter. An athlete counts once per medal type. The medals come from the Medals by Member report, of all sessions; the old "Merit" medal is not counted.
- **Merit Records:** the records set with a medal, one row each, also when a whole team set it. See "Records" in `docs/TASKS.md`.

---

## Decisions still open

| Task | Question | Until answered |
|---|---|---|
| T06 | Retirement age and day | 60 years, on the last day of the month (`App\Support\Members\Age`) |
| T13 | Does "late" count as present? | Yes, and it is also shown in its own column. Excused days do not change the percentage |
| T14 | Do scores count before they are accepted? | Yes, except rejected ones, and a column shows how many are not accepted yet |

## Routes and pages

| Route | Handler / page |
|---|---|
| `GET /reports/{key}` | `ReportController@show` → `reports/show` |
| `GET /reports/{key}/print` | `ReportController@print` → `reports/print` |
| `GET /reports/{key}/export` | `ReportController@export` → Excel file |
| `GET /reports/medals`, `/reports/medals/detail` | `ReportsMedalsController` → `reports/medals`, with its own filters |
| `GET /reports/medals/print` | `ReportsMedalsController@print` → `reports/medals/print` |
| `GET /reports/medals/export` | `MedalsExportController` → Excel file of the open tab |
| `POST /reports/medals/exports` | `MedalsReportExportController@store` → PDF or Excel in the background, for long reports |
| `GET /reports/strength-athletes` | The names behind a number of the Strength Report, a report like the others, with the number (`group` and `count`) in the address, which becomes filters |
