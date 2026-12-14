# First Byte - Milestones

## Where we are now (v1)
Working: login by admin-made credentials, Round 1 (5 MCQ), Round 2 (editor + compiler), one attempt, server-side timer, admin student list, leaderboard, CSV import.

Known gaps:
- Only a single "total time" is stored. No per-round time, no run counts.
- Admin has no charts, no filters, no results export.
- No event controls: cannot pause/start the event or extend one student's time.
- No cheating signals (tab switching, pasting). No login rate-limit. Passwords stored as plain text.
- Code is saved only on Run, not automatically.
- Questions are in a JSON file, so changing them needs a redeploy.

---

## Milestone 1 - Data and Admin Insights  (STARTED)
Goal: the admin can see exactly what happened with every player.
- [x] Store timing: Round 1 finish time, so Round 1 time, Round 2 time and total time can be shown
- [x] Store number of Run clicks per player
- [x] Store which hidden tests passed (per-test breakdown)
- [x] Admin **Overview** tab: stat cards (players, playing, submitted, average score, average time, fastest finish)
- [x] Charts: score distribution, class-wise average, MCQ accuracy per question, problem-wise average, time vs score
- [x] Students table: Round 1 / Round 2 / total time, runs, filters by class and status
- [x] Player detail view: timeline, MCQ answers (right/wrong), code, test results
- [x] Leaderboard with time columns (ties broken by total time)
- [x] Export full results as CSV
- [x] v1.1 student UI: tabbed console (Input / Output / Samples) with separate state so Run, Check Samples and Input never clash; sample-fill buttons; Ctrl+Enter to run; answer palette; confirm dialogs; local code backup
- [x] v1.1 admin: live players panel, highlight-top-N line on the leaderboard, effort columns (runs, code lines), printable credential cards
- Database: run `supabase/m1.sql` once on an existing database

## Milestone 2 - Event Control and Integrity
Goal: run the event smoothly and fairly.
- [x] Rules/instructions screen before the player starts; the clock now starts when the player presses Start (done early, in v1.1)
- [ ] Separate timers for Round 1 and Round 2
- [ ] Admin controls: open/close the event, add extra time for one player, force-submit, bulk reset
- [ ] Autosave of code every few seconds (survives refresh and crashes)
- [x] Tab lock (v1.2): fullscreen enforced from Start to submit; tab switch, minimize, click-away or leaving fullscreen locks the screen, is logged and shown in admin, auto-submits after MAX_VIOLATIONS (default 3). Run `supabase/m2.sql` once.
- [ ] Anti-cheat signals: paste events, shown in admin
- [ ] Login rate-limit and lockout after repeated wrong passwords
- [ ] Live projector leaderboard page (auto-refresh, animated, no passwords visible)
- [ ] Per-admin audit log (who reset/deleted what)

## Milestone 3 - Question Management and Launch Polish
Goal: no redeploys to change content; ready for the real event.
- [ ] Questions stored in the database with an admin editor (MCQ and coding, hidden tests)
- [ ] Choose which coding problems each class gets, and the scoring weights
- [ ] Show players a clear result screen if the admin enables it
- [ ] Load test with 50+ simultaneous players, fix bottlenecks
- [ ] Accessibility and mobile polish, error and offline messages
- [ ] Backup/export routine, deployment checklist, final README
