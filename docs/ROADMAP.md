# Product Roadmap

## Phase 1 — UXP foundation and feasibility
- Confirm the current Premiere Pro UXP manifest schema and minimum host version.
- Confirm supported plugin entry points, panel/command lifecycle, and APIs.
- Test whether Ctrl + right-click can be captured by a UXP plugin in the intended host context.
- Record unsupported gestures and select a documented fallback.

## Phase 2 — Radial launcher
- Build an eight-segment radial wheel with pointer-direction selection.
- Support keyboard cancellation and accessible activation.
- Keep the launcher compact and hidden when inactive.
- Avoid interfering with text inputs and Premiere's native context menus.

## Phase 3 — Host integration foundation
- Add a capability-checked Premiere API adapter.
- Detect active project, sequence, selection, and relevant context only through supported APIs.
- Add safe error handling and undo-aware operation boundaries where available.

## Phases 4–11 — Editing studios
- AI Mask
- Color Studio
- LUT Studio
- Sequence Studio
- Matte Studio
- Effects Studio
- Audio Studio
- Export Studio

Each studio must ship only after its actual host capabilities are verified. External processing must be explicit, optional, and documented.

## Phase 12 — QA and packaging
- Test supported Premiere versions and operating systems.
- Validate manifest and plugin loading.
- Document installation, permissions, known limitations, and troubleshooting.
- Package only a tested build.
