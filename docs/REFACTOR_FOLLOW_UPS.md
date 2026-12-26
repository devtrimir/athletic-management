# Problems found during the frontend refactor

The refactor only splits files and shares code, so the older problems it uncovers are listed here instead of being fixed on the way. They will be fixed together in one branch after the refactor.

- Each refactor PR adds the problems it finds.
- Tick an item when its fix is merged.

## Fix first

- [ ] **Print windows insert text without escaping HTML**, so a name or remark that contains HTML could run as code. Use `escapeHtml` from `resources/js/lib/escape-html.ts`. Affected: `components/coaches/show/coach-export.ts`, `components/members/show/member-export.ts`, the quick view prints of members and coaches (`print-html.ts`, `lib/print-window.ts`), `components/reports/medals/related/related-medals-output.ts`, and the name and email of the coach in `components/external-coaches/assignments/print-assignments.ts`.
- [x] **In-charge achievements send the raw form**, and dates in dd/mm/yyyy are rejected. Typing a position also emptied every other field. Fixed by using the shared achievement form.
- [ ] **A coach record with both a promotion and a reward cannot be saved** from the edit dialog. It opens as a reward and sends an empty rank, which the server rejects. No reason is shown.
- [ ] **Registering a player as a coach can fail or lose the link.** `CoachController::create` fills in both the unit and the district when the player has both, and the server rejects that. A player without a PNO is shown as linked and the PNO field is locked, but `store` drops the link. The home district is also preferred over the posting district.
- [ ] **Changing the photo on the coach or member edit page loses unsaved changes**, because the server redirects to the profile afterwards.
- [ ] **Saving the tournament edit form can change the main sport** (`tournaments.sport_id`) without any change by the user. `TournamentController::update` takes the first sport of the list, but the edit page gets the sports in no fixed order. Happens when the tournament has several sports.
- [ ] **Adding official events can save the wrong event type and participants.** The add dialog starts with "Individual" and never takes the type from the chosen event, so a team event is saved as individual unless the user changes it. The participants of the first chosen event are saved for all chosen events, and the dialog does not show that field (`toggleVariant` in `components/events/form/use-event-form.ts`).
- [ ] **Editing an event on the tournament page keeps the old event type and participants** when another official event is chosen. The event page replaces them. Replacing them on both pages makes the `variantSetsEntryRules` option unnecessary.
- [ ] **Adding people to an individual event can leave some out.** People who were chosen and are then hidden by the search or a filter are not saved, and no message says so. In a team event they are saved, but the dialog does not count them (`selected` in `components/events/show/add-participants/use-add-participants.ts`).
- [ ] **Achievement history: choosing a session, tournament, sport, tier or unit does not filter the list.** The API turns them into lists (`session_ids`, from `MedalsFilters::fromRequest`), but `AchievementHistoryReport` reads single values (`session_id`). Only the name, PNO and event filters work. The same filters in the page address do work, because `ReportController::buildFilters` keeps the single values. The APIs of the team roster, unit headcount and player level summary have the same mismatch, but no page uses them.
- [ ] **The reports overview (`/reports`) shows nine empty cards.** The page reads `name`, but `ReportController::index` sends only `name_hi` and `name_en`.
- [ ] **Exporting a report with more than 500 rows gives no file.** `ReportController::export` creates the file in the background and answers with JSON, which the browser shows instead of the report. No route offers the finished file.
- [x] **The attendance export can put values under the wrong heading.** Fixed in #320: the values now follow the chosen order too.
- [x] **"Save & next review" carries the choices over to the next attendance record.** Fixed in #323: after a save, the form starts empty with the status of the shown record.
- [x] **Coach portal: the performance form keeps everything after a save.** Fixed in #325: after a save, the athlete, score, level and notes are empty again.
- [ ] **Locking a corrected attendance record removes the correction.** `ExternalTrainingAttendanceController::reviewData` empties the corrected status on "Lock review", so the status of the coach counts again, and a locked record can no longer be changed.
- [x] **Assignment form: removing all training days was not saved.** Fixed in #332: the form now sends an empty value instead of nothing.
- [x] **A training could not be changed or completed once its athlete, coach, venue or sport was no longer active.** Fixed in #331: only a new choice has to be active, and the form marks the current one as inactive.

## Missing or wrong feedback

- [ ] The coach status dialog does not show server errors.
- [ ] The promotion dialogs of members and coaches show only the document's server error.
- [ ] The coach form does not show errors for rank, NIS info and tier / level.
- [ ] Adding a team member: no message when the athlete list fails to load.
- [ ] Default dates are a day early before 5:30 am India time, because they use `toISOString()`: coach status dialog, removing team players, closing a session (`todayIso` in `components/teams/show/helpers.ts`). Use `todayIsoDate` from `lib/dates.ts`.
- [ ] Coach list, "Assignment" filter: choosing an option changes nothing, because the status tab always overwrites it (`withAssignmentScope` in `components/coaches/list/use-coach-filters.ts`).
- [ ] Coach list in Hindi: head coaches are not listed first in their team, because `roleOrder` looks for "head" and "assistant" in the translated role (`components/coaches/list/team-coach-rows.ts`).
- [ ] Coach list, active tab: a coach in two teams has two rows with the same id, so both rows share one checkbox state (`getRowId` in `components/coaches/list/active-coaches-table.tsx`).
- [ ] Coach list, active tab: S.No. counts teams, but each next page starts from the number of coaches, so numbers are skipped between pages.
- [ ] Tournament page, "Players by sport": the "Events" column always shows 0, because `eventSummary` in `TournamentProfileData` never counts the events of a sport.
- [ ] Event page: when the server rejects a changed participant result, such as a merit medal without a position, the dialog closes without a message. The page loads the participants again after the error, and `Deferred` removes the list together with its open dialog.
- [ ] Event page, participant result: remarks without a medal are not saved, because the server keeps them only with a medal. The dialog offers the field anyway.
- [ ] Event page, team event: participants without a team all show the result of the first one, and "Edit medal" changes that one (`teamRows` in `components/events/show/participants/participant-rows.ts`).
- [ ] Coach print: an achievement typed in on the coach profile that has a position but no medal shows "—" as its result.

## Awkward to use

- [ ] Playing and special achievement dialogs: after a failed save, Cancel does not close the dialog. Correcting the last error then closes it.
- [ ] Same dialogs: Cancel keeps the typed values for the next opening, while the X and Escape clear them. This and the item above also apply to in-charges, which use the same dialogs.
- [ ] Same lists: Delete removes an achievement without asking. In-charges do ask (`confirmDelete` on `SpecialAchievementsTab`, `confirmation` on `DeleteAchievementButton`); asking everywhere makes these options unnecessary.
- [ ] "Remove achievement", "Remove special achievement" and their two questions ("Do you want to remove this …?") have no Hindi text.
- [ ] Athletes and coaches: a new profile photo replaces the old one without asking, and the old file is deleted. In-charges do ask (`replaceQuestion` on `ProfilePhotoCard`), but their two photo questions have no Hindi text.
- [ ] In-charge achievement form: medal and position follow each other, so a merit medal or certificate cannot be saved together with a position.
- [ ] Athlete achievements tab: the filter bar disappears when nothing matches, so the filters cannot be cleared.
- [ ] Coach promotion dialog: a newly created rank is selected but missing from the list until the page reloads.
- [ ] Event page: after Cancel, the edit dialog keeps the typed values for the next opening.
- [ ] Add participants: "Reset filters" keeps the choice between athletes and coaches, so the button does nothing when only that choice hides everyone.
- [ ] Add participants: the number below a team name says "athletes" for coaches too.
- [ ] Event page: the gender is "Male" or "Female", while the lists and the event form say "Men" or "Women". With one wording, `eventGenderLabel` is not needed.
- [ ] Event page: "All tournaments", "Team event", "Individual event", "Players per team", "participant", "participants", "Filter", "Edit medal" and the note on the disabled "Edit" button have no Hindi text.
- [ ] Participant dialogs: most texts have no Hindi text, such as "Eligible roster", "Select shown", "Reset filters", "Choose a team", "Team medal result", "Save medal" and the messages for an empty list.
- [ ] Event form: "Player limit", "Official event details", "Selected official events", "Already added", "Auto from variant (optional)", the default reason and the note below "Participants per entry" have no Hindi text.
- [ ] Tournament page: the print and export buttons, the headings of the overview tables, "events shown", "filtered", "medals", "No participants", "Unknown sport", "Player Name" and "Date pending" have no Hindi text.
- [ ] Tournament list: "Print :n selected" prints only the selected rows of the current page, although the selection is kept across pages. Export does include all of them.
- [ ] Lists: searching for exactly "all" shows everything, because `appendFilters` in `use-listing-filters.ts` reads that word as "no filter".
- [ ] Tournament list: "Print listing", "Print :n selected", "Print report", "Excel export", "Quick overview", the two sentences in the export dialog, "tournaments" below the table, and four texts on the print sheet have no Hindi text.
- [ ] Medals report: the lists behind "All in tournament", "All in event" and "All medals" show, export and print at most 50 medals, although the server allows 100 per page. An athlete without a PNO has no "All medals" button.
- [ ] Medals report: "PNO: :pno", "Printed: :date", ":total records" and ":shown / :total records" have no Hindi text. The headings of the exported CSV are always in English, and medal names in the CSV and the print are shown as codes.
- [ ] Medals report: a tournament or event filter that comes from the page address still applies, but its box says "Search tournament" or "Search event" and has no clear button. This also happens on every change between "Medal Tally" and "Medal Detail", because the page starts again from the address (`tournament` and `event` in `components/reports/medals/filters/use-medal-filters.ts`).
- [ ] Medals report: most advanced filters are missing from the summary above the table, so a set filter is invisible once the panel is closed. Only posting and gender are shown.
- [ ] Medals report: the text, number and date boxes in "Advanced filters" load the report again on every key press.
- [ ] Medals report: opening an address that contains filters gives a hydration error in the console, because the server renders the page without them (`readReportQuery`).
- [ ] Medals report: the clear button of the tournament and event boxes is a button inside a button, which is not valid HTML and cannot be reached with the keyboard properly.
- [ ] Medals report: in English, several advanced filters show codes, such as "M", "MIXED" and "OUT_OF_TURN_PROMOTION".
- [ ] Medals report: "All Medals", the texts of the tournament and event boxes, most placeholders in "Advanced filters", "Result & Benefit", "With remarks" and "Without remarks" have no Hindi text.
- [ ] Medals report: when loading fails, it says "No data." instead of naming the problem (`error` of `useQuickViewData` is not shown).
- [ ] Medals report: a medal with several benefits is listed once per benefit, with the same number, because `MedalsDetailReport` joins the benefits.
- [ ] Medals print: "Back" always opens the medal tally, also when the print was opened from the details (`backToReport` in `pages/reports/medals/print.tsx`).
- [ ] Medals print: equal medals, sports, tournaments and sessions share one cell with the text in its middle, so on a long list some printed pages do not show it.
- [ ] Medals print: an export that is waiting has the status "Under review", because "pending" is translated for another purpose.
- [ ] Medals print: "Sections", "Medal Details", "Grouping", "tier", "team", "Calculated", "Display only" and the texts for the background export have no Hindi text, and medals are shown as codes.
- [ ] Player performance ranking: a number or name inside a subgroup opens the results of that subgroup from all groups, so the list can show more than the number says. The drill-down gets only the subgroup, not its group (`openResults` in `components/reports/player-performance/ranking-group.tsx`, `ReportController::playerPerformanceDrilldown`).
- [ ] Player performance ranking: when loading fails, the member dialog stays empty and the results dialog says "No records found" (`error` of `useQuickViewData` is not shown).
- [ ] Player performance ranking: S.No. starts at 1 again on every page.
- [ ] Player performance ranking: the title is always in English, because the page never uses `name_hi`. The tiers are always in Hindi, and medals are shown as codes in the results.
- [ ] Player performance ranking: "Top", "Group by", "Subgroup", "Ranking", "Overall", "No subgroup", "Within group", "No records found", "Performance details", "Player performance details" and "Supporting performance rows" have no Hindi text.
- [ ] Achievement history: when loading fails, or a filter text is too long, it says "No results." instead of naming the problem (`error` of `useQuickViewData` is not shown).
- [ ] Achievement history: the tiers are always in Hindi, and "Medals won by members across tournaments." has no Hindi text.
- [ ] Achievement history: all achievements are loaded and shown at once, without pages, so the report gets slower as records grow.
- [ ] Reports without their own page (`pages/reports/show.tsx`): most filters do nothing in some reports, because all reports show the same ones. The resignation log uses only unit, name and PNO; unit headcount and player level summary only unit; new joiners only session and unit; the team roster ignores the tier.
- [ ] Same reports: the column headings are the names of the data fields, such as "full_name" and "effective_on", in both languages. Levels, statuses and medals are shown as codes.
- [ ] Same reports: the title is always in English, because the page reads `name`, which the server does not send. "Tiers", "Report" and the description below the title have no Hindi text.
- [ ] Same reports: the date range (new joiners, resignation log) and the status (resignation log) work on the server, but the page has no filter for them.
- [ ] Medals by member: only the first 50 members are shown and exported, without a note.
- [ ] Dashboard: "Total" of members, coaches and teams opens a list of only the active ones, because these lists show the active ones when no filter is set (`components/dashboard/summary-cards.tsx`).
- [ ] Dashboard: with an older session chosen, the numbers of members and coaches belong to that session, but their links open the lists of today. With no active member in that session, "Active 0" opens a full list.
- [ ] Dashboard: "Total" medals includes merit medals, but the card and the chart show only gold, silver and bronze, so the numbers may not add up.
- [ ] Dashboard: the line below the number of teams and tournaments ("38 selected session") always repeats the total.
- [ ] Dashboard: the levels in the chart are always in Hindi, and "OTHER" and "STATE" are shown as codes. There are four colors for six levels, so two pairs look the same.
- [ ] Dashboard: the tooltip of the ring charts shows ": 290" without a name, and all tooltips are white in dark mode.
- [ ] Dashboard: the headings, descriptions and empty messages of the charts, "Selected Session", "selected session" and "Active means assigned in selected session" have no Hindi text.
- [ ] Attendance review list: clearing "Pending review" does nothing, because the review status stays set. Another queue chosen after it also shows only pending records (`queueFilters` in `components/external-coaching/attendance/list/review-queue.ts`).
- [ ] Attendance review list: "Clear filters" and the number of results are always shown, because the server sends "0" for filters that are off and `hasFilters` counts it as a filter.
- [ ] Attendance review list: the print view ignores the columns chosen in the dialog.
- [ ] Attendance review list: a record without a location shows "- m" as its distance.
- [ ] Attendance review list: most texts have no Hindi text, such as "Review queue" and its options, "Choose columns", "Export / Print", "Corrected status", "Review action", "This week" and all export columns.
- [ ] Attendance review: saving without remarks deletes the earlier review remarks, and the form does not show them in its field.
- [ ] Attendance review: the form does not say when remarks are required (reject, manual review, and accept when the location is not valid); only the server error does.
- [ ] Attendance review: the page does not show when the coach sent the record (`submitted_at`), and has no button to download the photo, although the server sends both.
- [ ] Attendance review: "Back" opens the list without its filters and page.
- [ ] Attendance review: missing locations show as "-, -" and "- m".
- [ ] Attendance review: most texts have no Hindi text, such as "Review attendance", "Location verification", "Review remarks", "Save review" and the review actions.
- [ ] Coach portal, attendance: when access to the location is blocked, the message comes only after about 45 seconds, because the other two attempts still run (`components/external-coaching/attendance/submit/find-position.ts`).
- [ ] Coach portal, attendance: the date is fixed when the page opens and cannot be changed, so a page left open past midnight is rejected until it is loaded again.
- [ ] Coach portal, attendance: on a wide screen, the error of the photo is shown below the location instead of the photo.
- [ ] Coach portal, attendance: the label "Proof photo" belongs to no field, because its `htmlFor` names an id that does not exist.
- [ ] Coach portal, attendance: athletes whose attendance was already sent today are still offered; only the server rejects them.
- [ ] Coach portal, attendance: most texts have no Hindi text, such as "Selected athlete", "Training location", "Use current location", "Camera", "Use photo" and all messages about the camera and the location.
- [ ] Coach portal, performance: the server accepts notes on injuries or fitness and a next focus, but the form has no fields for them.
- [ ] Coach portal, performance: "Recent updates" shows "Needs correction" without the remarks of the reviewer. They are only on the page of the athlete, and the coach cannot correct the update.
- [ ] Coach portal, performance: only the latest 50 updates are listed, and the number beside the heading never goes above 50.
- [ ] Coach portal, performance: most texts have no Hindi text, such as "Recent updates", "Ready for update", "No score", "What was trained today?" and the descriptions.
- [x] Coach portal, athlete page: the header could show a training that had ended, although another one was still active. Fixed in #327: the server sends the training that runs today first.
- [ ] Coach portal, athlete page: changing between "Attendance" and "Performance" forgets the chosen month.
- [ ] Coach portal, athlete page: "Attention" still counts a record with a location problem after the reviewer has accepted it (`attendanceNeedsAttention` in `components/external-coaching/athlete/needs-attention.ts`).
- [ ] Coach portal, athlete page: "Month filter", "Marked", "Attention", "Last", "Updates", "Avg score", "Attendance timeline" and its description have no Hindi text.
- [x] Coach portal, dashboard and athlete page: the status of an athlete was always grey. Fixed in #329: active is green, inactive and dismissed are red, the others stay grey.
- [ ] Coach portal, dashboard: the status of an athlete is shown as a code, such as "ACTIVE", also in Hindi. The athlete page does translate it.
- [ ] Coach portal, dashboard: a PNO search without a result says "No assigned athletes", as if the coach had none, and there is no button to clear the search. The three numbers at the top also count only the athletes found.
- [ ] Coach portal, dashboard: only the latest 50 past athletes are listed, without a note.
- [ ] Assignment form: the reason of a cancellation and the remarks on completion are stored, but the form has no fields for them.
- [ ] Assignment form: a permission document can be replaced but not removed, and a wrong type or more than 5 MB is noticed only after the upload.
- [ ] Assignment form: 32 texts have no Hindi text, such as "Start date", "End time", "Search coach", "Permission document" and all messages about the dates and times. "Clear Start time" on the buttons beside the times is never translated.
- [ ] Assignments of an external coach: "Active now" belongs to the player, not to the assignment. A completed assignment says "Yes" when the same player has another training that runs today, and the filter "Active now" lists it too (`ExternalCoachController::assignments`).
- [ ] Assignments of an external coach: S.No. starts at 1 again on every page, and the print and the CSV file contain only the current page, without a note.
- [ ] Assignments of an external coach: most texts have no Hindi text, such as "Player assignments", "Assignment status", "Status timeline", "Active now", "Last update" and the texts of the filters.
- [ ] Assignments of one player with an external coach: the attendance mode is shown as a code, such as "single_mark" (`pages/external-coaches/player-assignments.tsx`).
- [ ] External coach form: the browser never checks the phone number, because the pattern is not valid in current browsers (`MOBILE_PATTERN` in `components/external-coaches/form/profile-fields.tsx`). The server does check it.
- [ ] External coach form: "Status reason" is required for a suspended or blacklisted coach, but the form does not say so before saving. For an unchanged status, the reason is not stored.
- [ ] External coach form: a saved document is deleted straight away, without asking.
- [ ] External coach form: most texts have no Hindi text, such as "Experience years", "Status reason", "Add document", "Document type" and the descriptions.
- [ ] Attendance print: the line with the filters says "Under review" where the table says "Pending review". The page has its own labels (`REVIEW_LABELS` in `pages/external-training-attendances/print.tsx`); use `attendanceReviewLabel` for both.
- [ ] All print pages with `PrintSheet`: in dark mode the letterhead and title are dark on dark on the screen. Paper is not affected.
- [ ] The text and buttons below every list ("Showing 1-25 of 60 …", "Rows", "Previous", "Next") are always in English (`components/listing-pagination.tsx`).
- [ ] Form fields stretch over the whole page. Done with `FormGrid` for members, coaches, in-charges, tournaments, external coaches and external coaching assignments. Still to do: sports calendars and training venues.
- [ ] The same two forms, and the team and settings forms, still need `FormPage` and `FormActionBar`, so they are not centered and have no floating save bar.
- [ ] The athlete aliases tab exists, but nothing links to it.
- [ ] Member print: "Story timeline" and "Compact timeline" print the same table, because the choice is never used.
- [ ] Member print: "Weight", "Promotion", "No team memberships.", "No achievements yet.", "No promotions yet." and "No status records." have no Hindi text.
- [ ] Member and in-charge prints use different Hindi words for the same label, such as "Rank" (रैंक and पद) and "Special achievements". The member words are in `components/members/print/labels.ts`, the others in `hi.json`. With one wording, `labels.ts` and the member versions of `PrintTable` and `DetailsTable` are not needed.
- [ ] Coach print: "Show player data in promotions / rewards" has no Hindi text.
- [ ] The coach form shows the heading "Coach details" twice.

## Clean-up

- [ ] Temporary websocket and import logs still go to the browser console (`app.tsx`, `components/members/import/`).
- [ ] Members and coaches have different dialogs for creating a rank. One look would remove about 150 lines.
- [ ] The coach export dialog is nearly the same as `components/members/export-columns-dialog.tsx`.
- [ ] `FormField` is used far beyond members; move it from `components/members/form/` to `components/shared/`.
- [ ] `OptionSelect` is used beyond achievements; move it from `components/shared/achievements/` to `components/shared/`.
- [ ] `genderLabel` is used far beyond coaches; move it from `lib/coach.ts` to its own file.
- [ ] `useIdSelection` is used by the team, tournament and attendance lists and the event page; move it from `components/teams/show/` to `hooks/`.
- [ ] `ProfileLink` is also used by the reports; move it from `components/teams/show/` to `components/shared/`.
- [ ] `ExternalTrainingAttendanceController::index` still sends `members`, a list of all athletes that the page does not use.
- [ ] `computeRowSpans` in `components/coaches/print/helpers.ts` does the same as `rowSpans` in `components/data-table/row-spans.ts`; use one.
- [ ] The attendance list has its own date presets, because its "This month" ends today and it has "This week". With one set, `dateRangePresets` is enough.
- [ ] `useQuickViewData` also loads the medals report and its related lists; give it a general name.
- [ ] Medal badges have six different sets of colours: events (`components/events/show/participants/medal-badge.tsx`), the medals report (`components/reports/medals/medal-badge.tsx`), the achievement history (`components/reports/achievement-history/medal-badge.tsx`), members, coaches, and the shared achievement tables. With one set, one badge is enough.
- [ ] `EventController::show` still sends `lineup_members`, which is always empty and no longer used by the page.
- [x] `filesStillToSplit` in `eslint.config.js` had six outdated entries: five team files that no longer exist, and `pages/teams/print.tsx`, which is now short. Removed.
- [ ] `ReportsMedalsController::print` still sends `detailCounts` and `detailTotal`, which the page does not use.
- [ ] The ranking report has its own page buttons (`components/reports/player-performance/ranking-pagination.tsx`), because `ListingPagination` has no Hindi text. Once it has, use it here too.
- [ ] `PrintDocument` (`components/print/print-document.tsx`) is nearly the same as `PrintSheet`; use one.
- [ ] The coach print has its own `Section` and `DetailsTable` (`components/coaches/print/shared.tsx`), nearly the same as those in `components/print/profile/`.
- [ ] The sports calendar and training venue forms still start with a "Back" button of their own. With `FormPage` and `FormActionBar` they do not need it; they can also use `FormCard` and `StoredDocument` from `components/shared/`.
- [ ] `StoreExternalCoachingAssignmentRequest` and `UpdateExternalCoachingAssignmentRequest` have the same rules and the same code for dates and times.
- [ ] The assignments list of an external coach has a small table inside every cell (`components/external-coaches/assignments/detail-table.tsx`), unlike the other lists.
- [ ] `pages/external-coaches/show.tsx` and `player-assignments.tsx` are short enough, but still hold their types and all of their content.

## Tests

- [ ] `CoachExportControllerTest`: "coaches export defaults to listing columns" and the test for duplicate columns and ids fail.
- [ ] `CoachControllerTest`: "index defaults to active coaches assigned to active team in current session" fails.
- [ ] `MemberPromotionControllerTest`: "cash reward only record does not change member rank or promotion date" fails.
- [ ] `EventControllerTest`: "show deferred participant candidates exclude existing team lineup members" fails, because it adds a participation without a member.
- [ ] `MedalsPivotApiTest`: four team medal tests fail, because they add a participation without a member.
- [ ] The full suite crashes, because `connectToActiveTeam` and `promotionUser` are each defined in two test files.
- [ ] `PlayerPerformanceReportPageTest` cannot run alone, because `pprSeedParticipation` is defined in `PlayerPerformanceReportTest`.
- [ ] `TeamCoachControllerTest` cannot run alone, because its helper functions are in another test file.
