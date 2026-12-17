# Product Roadmap

## Development build 0.4.0
- [x] Active project and sequence connection.
- [x] Sequence metadata inspection and marker creation.
- [x] Save project and export current frame PNG.
- [x] LUT .cube metadata inspector.
- [x] AI Editing Copilot (rule-based, metadata-aware suggestions).
- [x] Wedding Film Studio checklist with local persistence.
- [x] Smart Timeline Assistant (documented sequence metadata only).
- [x] Custom Radial Wheel (persistent segment order and labels).
- [x] Before / After playhead-position comparison.
- [x] Auto Backup (save + copy active .prproj; panel-session timer).
- [x] Undo History (plugin action log; Premiere remains the undo authority).
- [x] Online Media Importer (permitted direct HTTPS media URLs, local official exports, project-adjacent storage, and Premiere Project Bin import).

## Remaining engineering work
1. Validate direct downloads, folder permissions, bin creation, and import behavior in Premiere Pro 25.6+; CORS varies by host.
2. Validate all UXP DOM and filesystem calls in Premiere Pro on macOS and Windows.
3. Add clip-level timeline inspection only after verifying documented TrackItem APIs and safe iteration patterns.
4. Integrate an explicitly configured AI provider for true generative editing assistance, with user consent and credentials stored securely.
5. Add rendered before/after image preview only if a supported, reliable frame retrieval/render API is confirmed.
6. Add native Premiere undo integration only if Adobe exposes a supported undo command API.
7. Investigate documented APIs for Lumetri, effects, matte, and audio processing before claiming automation.
8. Add global radial activation only if Premiere UXP officially supports the required global input hooks.
9. QA backups, restore procedures, retention limits, error handling, and packaging.

A feature is not release-certified until it passes manual tests in the target Premiere version. External services, model licensing, credentials, and compute requirements must be explicit.
