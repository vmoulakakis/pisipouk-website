# P0-02 — Architecture consolidation (candidate)
Change: PISI-V13-P0-02; source revision b587a2adc187e583db2813671482c26d556d046c
Status: CREATED / UNVERIFIED. Production merge prohibited pending P0-01 runtime recovery and independent QA.
## Intent
One canonical /virtual-preschool experience. Retain Wonder and existing URLs, print/export and 16 domains. Recover existing mechanics rather than replace all UI. No external dependencies, paid inference, data migrations or new tracking.
## Spec and plan
- Wonder remains the shell. Shared typed catalog combines its six games with four V15 mechanics; age adapter maps all four bands. V15 player is loaded only when selected, not a second home page. Existing V15 entrypoint remains compatible through re-exports.
- V14 offline missions are extracted into shared data, reused with a functioning family mission switch and younger-age filtering. Two distinct V14/V15 legacy story narratives are adapted to the existing five-page branching/PDF reader. Overlapping boat story is not duplicated.
- V12 remains on hold: external unpinned Babylon CDN, no verified physics, three age groups, runtime recovery and privacy gates pending. Inventory V9–V11/V14/V15 before any removal; never delete existing code in this change.
- New catalog and adapter require keyboard/touch, focus, error recovery, CSS collision, speech/audio teardown and device verification. V15 drag interactions currently lack complete keyboard parity and timers need independent cleanup audit; these are release blockers. No claim of dynamic generation; P0-04 separately owns it. 
- Keep existing six-game deterministic test contract for now; add new integration tests. No production authorization. Rollback: discard this branch; after future merge revert exact commit.
## Design
Keep Wonder palette, illustrated assets, age selection and labels. Do not present 2D mechanics as 3D. Recovery player retains legacy CSS in lazy module until scoped style/interaction review. Parent co-play is offline, without tracking or rewards.
## Review and production signals
Pending exact-SHA build/typecheck/lint, Wonder regression, new integration tests, V15 keyboard and lifecycle repairs, independent child privacy review and production incident investigation. No release or production signals yet. MyAgenticTeam installed 1.2.0 vs repository 1.1.0: SYNC_NEEDED; stricter policy applies.
