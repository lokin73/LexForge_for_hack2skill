# Project memory

## Product intent & audience

- LexForge: cross-jurisdictional regulatory conflict resolver; single-page Vite React app, hackathon MVP scope.
- Workflow: analyze a proposed product feature against 2+ jurisdictions → conflict matrix → architecture mitigations → simulated amendment shock test → copyable final report.
- Audience: compliance/product teams exploring regulatory conflicts; explicitly not formal legal counsel (prominent disclaimer required in header, footer, and report).
- Strict honesty constraints: no fake AI/legal claims; all demo data labelled "ILLUSTRATIVE DEMO DATA — NOT VERIFIED LAW"; simulations labelled "SIMULATED — NOT ACTUAL LAW"; missing evidence shows "Evidence unavailable — verification required."

## Brand personality & voice

- Minimal, professional, spacious, accessible; sober compliance-tool tone.
- Voice: precise, evidence-status-forward, never overclaims; consistent uncertainty language throughout.

## Visual design & UX direction

- Fixed palette (do not change): light beige #F5F5DC background; powder blue #B0E0E6 panels/headers; muted red #D75859 for conflict warnings and primary actions; dark charcoal text; neutral borders.
- Solid colours only — no gradients, glow, glassmorphism, heavy shadows, decorative icons, or decorative animations.
- Typography: Space Grotesk (thin geometric), consistent scale.
- Layout: desktop-first two-column — form left, results right; stacks vertically on mobile.
- Evidence statuses distinguished visually: evidence-supported / possible tension / unverified hypothesis; user-supplied sources always badged apart from demo data.
- Every visible button must function; handle invalid inputs, empty states, loading/error states, clipboard fallback.

## Decisions, constraints & rationale

- Reused existing project stack; no new deps (only existing Tailwind, lucide-react, React hooks, `@/` path alias per project instructions).
- Session-memory state only; no auth, backend, payments, or external APIs.
- Analysis uses a deterministic, clearly-labelled demo engine (keyword-based simulation logic), never presented as genuine AI/legal research.
- Legal Source Library stores evidence text verbatim (paste or TXT upload), user sources distinguishable from demo sources.
- Amendment Shock Test mutates real state via deterministic keyword logic (erasure, audit access, consent, transfer, unknown), preserving baseline for before/after comparison.
- Copy Report uses Clipboard API with fallback path and manual-copy error message.
- Architecture recommendations never suggest bypassing mandatory rights (erasure, breach notification, etc.).

## Open questions & assumptions

- Build/type-checks pass but UI hasn't been manually clicked through; main workflow (Load Demo → Run Simulation → Copy Report) awaits user verification.
- No persistence implemented; library data lost on refresh unless persistence is later added.
- Whether real analysis/legal-verification service might replace the demo engine is unresolved; current design assumes none.