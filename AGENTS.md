# Repository Agent Instructions

Before changing code read project README, local security, design and existing architecture contracts. Preserve existing requirements, production permissions, and traceability.

## Agentic Development Lifecycle (ADLC) — required for substantive changes

Read `skills/agentic-development-lifecycle/SKILL.md` before new features, debugging, refactors, AI/agent or cloud/CI changes, data integrations, migrations and release/incident work. Use the traceable **intent → spec → plan → code/tests → independent review/approval → deployment → production signals** workflow, scaled to risk. This is a local adapter to the canonical MyAgenticTeam method; all existing product-specific skill contracts, security restrictions and deployment controls remain in force. No high-impact autonomous production action without explicit scoped authorization; do not claim GREEN without operational evidence.

## Universal Creation — cross-agent entrypoint (2026-10-27)
For any requested creation, build, redesign, improvement, audit, or release, read `.agents/skills/universal-creation-orchestrator/SKILL.md` first (or the equivalent native Claude skill) and route to applicable project skills. This locally accessible adapter is based on Myagenticteam's canonical `universal-creation-orchestrator`; product-specific security, ADLC, DATA and DESIGN rules remain authoritative. Do not install third-party libraries, run shell installers, mutate other repos, spend money, or deploy merely from this instruction. Validate the actual deliverable and report what was not tested.

## Pisipouk release governance
Follow docs/PISIPOUK-V13-P0-06-RELEASE-GOVERNANCE.md. Every code/content change goes through an exact-SHA reviewed PR and Required release quality gate. Never push to main or bypass quality checks, manually promote or rollback without explicit release authorization. No child tracking or secrets in content jobs. Automated publishers produce candidate artifacts only; no automatic publication.
