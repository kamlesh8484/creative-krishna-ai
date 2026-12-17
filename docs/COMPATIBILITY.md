# Compatibility and Capability Notes

Last updated: 2026-12-17. Development build: 0.3.0.

## Adobe API model
Premiere UXP combines UXP Core APIs for UI and file access with Premiere DOM APIs imported using `require("premierepro")`. API availability depends on the installed Premiere and UXP versions.

## Implemented in code (manual host validation required)
- Active project and sequence retrieval.
- Sequence duration, frame rate, and audio/video track counts.
- Add a comment marker using Project.lockedAccess and Project.executeTransaction.
- Save the active project.
- Export current sequence frame as PNG.
- Read .cube LUT text metadata.
- Copy the actual saved project file using UXP local file-system entries and Entry.copyTo.
- Persistent folder permission via UXP persistent tokens.
- Save and restore local plugin settings.

## Feature truth table
| Feature | Status | Limits |
|---|---|---|
| AI Editing Copilot | Working rule-based assistant in code | No connected generative model |
| Wedding Film Studio | Working checklist in code | No automatic footage editing |
| Smart Timeline Assistant | Working sequence metadata inspection | No clip-level gap detection |
| Custom Radial Wheel | Working in-panel customization in code | No global mouse hook |
| Before / After Preview | Working playhead A/B navigation in code | Not split-screen rendering |
| Auto Backup | Working save-and-copy workflow in code | Timer only while panel is loaded; requires saved .prproj and folder access |
| Undo History | Working plugin session log | Native undo remains in Premiere; no fake undo button |
| Project/sequence metadata | Implemented in code | Requires local Premiere test |
| Add playhead marker | Implemented in code | Premiere transaction; requires local test |
| Save / frame PNG export | Implemented in code | Requires local test |
| LUT inspector | Implemented in code | Does not apply LUT |
| Color/Matte/Effects/Audio automation | Not yet implemented | Workflow guidance only |
| AI Mask | Requires external engine | No model connected |
| Global Ctrl + right-click | Not implemented | No verified global input support |

## Manual validation checklist
1. Load manifest in UXP Developer Tool without errors.
2. Confirm panel opens and all eight studio buttons navigate.
3. Confirm Copilot and Timeline Assistant show metadata from an open sequence.
4. Complete Wedding checklist items, reload panel, and confirm persistence.
5. Reorder and rename a wheel segment, reload panel, and confirm persistence.
6. Capture Before and After positions, jump to each, and verify the Premiere playhead.
7. Select a backup folder, run Save + Backup, and verify a timestamped .prproj copy exists.
8. Enable automatic backup, wait one configured interval while panel stays open, and verify a second copy.
9. Add a marker, confirm it appears in Premiere, and test Premiere's native Undo.
10. Confirm errors are visible and no UI claims a failed action succeeded.

## Official references
- https://developer.adobe.com/premiere-pro/uxp/
- https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/project
- https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/sequence
- https://developer.adobe.com/premiere-pro/uxp/uxp-api/reference-js/modules/uxp/persistent-file-storage/storage
- https://developer.adobe.com/premiere-pro/uxp/uxp-api/reference-js/modules/uxp/persistent-file-storage/file-system-provider
- https://github.com/AdobeDocs/uxp-premiere-pro-samples
