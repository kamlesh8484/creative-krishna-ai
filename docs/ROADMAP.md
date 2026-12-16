# Product Roadmap

## Completed in development build 0.2.0
- UXP panel foundation and eight studio navigation.
- Active project and sequence connection.
- Sequence metadata inspection: frame rate, duration, video tracks, audio tracks.
- Add a comment marker at the current playhead using a Premiere transaction.
- Save the active project.
- Export the current playhead frame as PNG.
- Inspect local .cube LUT metadata without applying it.
- Responsive panel layout and activity log.

## Remaining engineering phases
1. **Radial launcher:** build an in-panel radial launcher with pointer-direction selection, keyboard cancellation, and accessible fallback. A global Ctrl + right-click overlay is not assumed.
2. **Color Studio:** verify Lumetri/effect APIs for safe parameter read/write, preview, reset, and undo.
3. **LUT Studio:** implement validated LUT application only after confirming supported Premiere effect APIs and parameter mapping.
4. **Matte Studio:** implement supported matte/compositing operations with before/after preview.
5. **Effects Studio:** effect catalog, parameter controls, preview, and undo-aware insertion.
6. **Audio Studio:** supported audio effect controls and measurable analysis.
7. **AI Mask:** integrate a separately licensed/hosted segmentation engine, frame transport, mask preview, and tracking pipeline.
8. **Export Studio:** full sequence export with user-selected compatible .epr preset and progress/error handling.
9. **QA and packaging:** test on supported Premiere versions and operating systems; package only after the manual test plan passes.

Features are not marked Working until tested in Premiere. External services, credentials, model licensing, and compute requirements must be explicit.
