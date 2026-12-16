# Compatibility and Capability Notes

Last reviewed: 2026-12-16

## Adobe API model

Adobe documents two complementary API groups:
- UXP Core APIs for UI, file access, network requests, and general plugin functionality.
- Premiere DOM APIs, imported with `require("premierepro")`, for projects, sequences, tracks, markers, effects, and exports.

Premiere API availability depends on the Premiere release and the integrated UXP version. Check the exact host version in UXP Developer Tool before relying on newer APIs.

## Implemented using Adobe sample patterns

- `Project.getActiveProject()`
- `Project.getActiveSequence()`
- Sequence video/audio track counts, end time, settings, and player position.
- `Project.lockedAccess()` and `Project.executeTransaction()` for adding a sequence comment marker.
- `Exporter.exportSequenceFrame()` for current-frame PNG export.
- UXP local file picker for reading a .cube LUT text file.
- Active project `save()`.

These calls follow patterns in Adobe's official Premiere UXP sample repository. They still require validation on the target local Premiere build.

## Gesture limitation

The global Ctrl + right mouse button gesture is not implemented. This panel does not intercept global mouse input or register unsupported keyboard shortcuts. The current supported activation path is the Premiere UXP panel.

## Studio status
| Feature | Status | Notes |
|---|---|---|
| Project connection | Working in code; local test required | Active project name |
| Sequence inspection | Working in code; local test required | FPS, track counts, duration |
| Add playhead marker | Working in code; local test required | Premiere transaction |
| Save project | Working in code; local test required | Explicit button |
| Export current frame PNG | Working in code; local test required | Uses Premiere Exporter |
| LUT file inspection | Working in code; local test required | Reads .cube metadata only |
| Lumetri grading automation | Not Yet Implemented | No clip color changes |
| LUT application | Not Yet Implemented | Inspection only |
| Matte/effects/audio automation | Prototype | No changes applied |
| AI Mask | Requires External Engine | No segmentation model connected |
| Full sequence export | Not Yet Implemented | Needs preset and export workflow |
| Global radial shortcut | Not Yet Implemented | No verified global hook |

## References
- https://developer.adobe.com/premiere-pro/uxp/resources/fundamentals/apis/
- https://developer.adobe.com/premiere-pro/uxp/resources/fundamentals/dom-apis/
- https://github.com/AdobeDocs/uxp-premiere-pro-samples
