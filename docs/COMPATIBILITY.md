# Compatibility and Capability Notes

Last reviewed: 2026-12-16

## Verified from Adobe's public Premiere UXP documentation

- Premiere UXP uses manifest version 5.
- The documented host identifier is `premierepro`.
- The entrypoint model supports Commands and Panels.
- Premiere's manifest documentation explicitly says keyboard shortcuts are not available in Premiere yet.
- A command is invoked from Premiere's `Window > UXP Plugins` menu.
- Panels are persistent, dockable interfaces.
- Adobe's entrypoint guide notes that panel `hide()` and `destroy()` lifecycle hooks are not working as expected yet in Premiere.

Sources:
- https://developer.adobe.com/premiere-pro/uxp/plugins/concepts/manifest/
- https://developer.adobe.com/premiere-pro/uxp/plugins/concepts/entrypoints/
- https://developer.adobe.com/premiere-pro/uxp/plugins/concepts/panels-and-commands/

## Interaction decision

The intended Ctrl + right mouse button global gesture is **not implemented**. The published docs reviewed for this foundation establish commands and panels, but do not establish a supported global mouse-hook API for this gesture. The current UI is therefore an in-panel interaction prototype, not a global overlay.

A host-compatible activation mechanism must be selected only after testing in the actual target Premiere build. Do not claim the radial menu can intercept mouse input outside its own panel.

## Feature status

| Feature | Status | Notes |
|---|---|---|
| UXP manifest foundation | Prototype | Manifest v5; test in UXP Developer Tool and Premiere |
| Panel entrypoint | Prototype | Requires host loading test |
| Eight-tool radial UI | Prototype | UI selection only |
| Ctrl + right-click global gesture | Not Yet Implemented | No supported API verified |
| AI Mask processing | Not Yet Implemented | Requires a real segmentation/tracking engine and supported integration |
| Color / LUT / Sequence / Matte / Effects / Audio / Export actions | Not Yet Implemented | Must be mapped to documented Premiere APIs before implementation |

## Release gate

Do not call this release-ready until the manifest is accepted by the target host and each claimed workflow has been exercised in Premiere with real project data.
