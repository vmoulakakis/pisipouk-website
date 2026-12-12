# Online Preschool consolidation — stage 1
Source prototype: vmoulakakis/online-preschool @ 4c121d1ffb14b6fc36aa94ac7008ef7aaa191b1d.
Target production baseline: c408b35c67cf92e94d1232a506166e427f56ff08.
This branch adds an integrated DiscoveryLab in the existing /virtual-preschool, retaining every current route and existing world. No new dependencies, server keys, external calls or database changes.
Adapted features: music notes, movement, offline story co-creation, plan/do/review, weekly local completion, art, caregiver settings. No fabricated skill percentages or child personal data.
Not yet migrated: the exact R3F/Rapier 3D engine, Gemini server generation, the prototype's remaining standalone game/art/reward/mascot UI and historical browser-local state. The local story builder is not Gemini. The caregiver gate is informational, not authentication.
Do not delete the prototype repository or its deployment until a full dependency/link/usage audit, feature parity and preview acceptance are complete. No production merge authorized.