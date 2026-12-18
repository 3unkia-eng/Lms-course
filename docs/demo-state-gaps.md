# Demo: states without a Figma design (audit 2026-12-16)

Panel: open the app (the button is visible by default; `?panel=off` hides it), press the floating **Demo** button (bottom right). Options marked "No Figma design for this state yet" use a generic fallback built from existing core components (EmptyState, Skeleton, Toast). Design these in Figma, then update the screen and remove the `gap` flag in code.

Designed today: page loading skeletons (all pages), Courses list (loading, error, empty per tab/search), Dashboard new-instructor empty, Notifications unread-empty, Schedule empty, Students "No students match" (filter only), Messages empty text, publish/cover/session upload failures, offline banner, session expired dialog.

| Section / page | Missing empty | Missing error | Other gaps |
|---|---|---|---|
| Dashboard | (new instructor exists) | Overview load error | Loading uses page skeleton only |
| Students list | First-use "No students yet" (only filter-empty exists) | Load error | Remove student fails |
| Student detail | no activity / no courses | Load error | Student not found (silently redirects) |
| Messages | Inbox empty is plain text, not an EmptyState | Load error | Send message fails; thread loading |
| Analytics (numbers, chart + table, activity + audience) | New instructor with no data | Load error | Per-card loading |
| Earnings (charts, payouts) | "No payouts yet", no earnings | Load error | (Withdraw removed from the site) |
| Schedule | (designed, unreachable with data) | Load error | Event detail |
| Notifications | "No notifications at all" (only unread-empty) | Load error | Mark as read fails |
| Settings (all 4 tabs) | n/a | n/a | Save fails (toast), avatar upload fails |
| Course page | Course with no sessions | Load error | Course not found (redirects) |
| Courses | designed | designed | Delete fails |
| Create course editor | n/a | Autosave failed (no error state in indicator) | Session upload resume, cover wrong type is designed |
| Play session | n/a | Video can't load / unsupported file | Buffering |
| Any page | n/a | 404 / unknown route (redirects home) | Permission denied (403) |

## Update 2026-12-16: designed in Figma and implemented

Sani asked for the missing states to be designed first. They now live in the Figma section "🚦 Missing states · demo gaps (to review)" (node 2258:17816, dashboard page). The code matches: Empty state illustrations (empty / error / first), 404 and "not found" pages, autosave "Changes not saved" Alert, "Video can't be played" in the session player, and error / empty states for Dashboard, Students, Student, Messages, Analytics, Earnings, Notifications, Schedule and Course page. Error toasts exist for delete / remove / withdraw / send / save failures. The "No Figma design" flag was removed from those options.

Loading skeletons per page are designed too (Figma frames "State · <Page> · Loading", row at the bottom of section 2258:17816: Dashboard, Students, Student, Messages, Analytics, Earnings, Notifications, Schedule, Course page) and each region's Loading option now shows the matching skeleton.
