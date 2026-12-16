# Creative Krishna AI – Pro Studio

A Premiere Pro UXP panel with eight focused editing studios and a premium dark interface.

## Current build: 0.2.0

### Working integrations in this build
- Connect to the active Premiere Pro project.
- Read the active sequence name, frame rate, video-track count, audio-track count, and duration.
- Refresh project and sequence information.
- Add a comment marker at the current playhead position through a Premiere undoable transaction.
- Save the active Premiere project.
- Export the current sequence frame as a PNG through Premiere's exporter.
- Select and inspect a local .cube LUT file (metadata inspection only; it does not apply the LUT).

### Studio status
| Studio | Current status |
|---|---|
| Sequence Studio | Working: sequence inspection and marker creation |
| Export Studio | Working: save project and export current frame PNG |
| LUT Studio | Working: local .cube inspection; applying LUT is not enabled |
| Color Studio | Workflow guide; no Lumetri writes |
| Matte Studio | Prototype; no matte generation |
| Effects Studio | Prototype; no effect insertion or parameter writes |
| Audio Studio | Prototype; no audio analysis or processing |
| AI Mask Studio | Requires an external segmentation/inference engine |

## Important interaction constraint

The desired global gesture is Ctrl + right mouse button with radial selection. This build does not intercept global mouse input. Premiere UXP's documented panel and command model is used instead. Keyboard shortcut support and global mouse hooks must not be claimed unless Adobe documents and the target host supports them.

## Safety and design
- Premiere project changes are only triggered by explicit user actions.
- Marker creation uses Premiere's transaction mechanism and can be undone in Premiere.
- The panel does not silently change clip effects, Lumetri settings, audio, or export presets.
- Unsupported features are labeled honestly; there are no fake AI results.

## Install for development
1. Download or clone this repository.
2. Open Premiere Pro and enable UXP Developer Mode (restart Premiere after changing it).
3. Open UXP Developer Tool and add this repository's `manifest.json`.
4. Click Load or Load & Watch.
5. In Premiere, open the panel from Window → UXP Plugins.

## Important validation note

This code has been committed to GitHub but still requires local testing against the user's exact Premiere Pro and UXP Developer Tool versions. Do not treat it as release-certified until all manual tests pass.

## Adobe references
- [Understanding UXP APIs](https://developer.adobe.com/premiere-pro/uxp/resources/fundamentals/apis/)
- [Adobe Premiere Pro UXP samples](https://github.com/AdobeDocs/uxp-premiere-pro-samples)
- [Premiere DOM APIs](https://developer.adobe.com/premiere-pro/uxp/resources/fundamentals/dom-apis/)
