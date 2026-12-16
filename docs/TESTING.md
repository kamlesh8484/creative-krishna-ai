# Manual Test Plan — Build 0.2.0

## Load
1. Open Premiere Pro and enable Developer Mode if not already enabled; restart Premiere after changing it.
2. Open UXP Developer Tool.
3. Add this repository's `manifest.json` and click Load & Watch.
4. Open Window → UXP Plugins → Creative Krishna AI – Pro Studio.
5. Confirm the panel appears and the activity log reports a Premiere connection when a project is open.

## Sequence Studio
1. Open a project with an active sequence.
2. Click Refresh project.
3. Confirm project and sequence names appear.
4. Confirm frame rate, video-track count, audio-track count, and duration appear.
5. Click Add marker at playhead.
6. Confirm a comment marker appears at the playhead and can be undone with Premiere Undo.

## LUT Studio
1. Choose a valid .cube file.
2. Confirm the file name/title, declared LUT size (if present), and data-row count appear.
3. Confirm no clip or Lumetri setting changes.

## Export Studio
1. Click Save project and confirm Premiere saves the open project.
2. Click Export PNG, choose an output folder, and confirm a PNG of the current playhead frame is created.
3. Verify the exported frame visually.

## Other studios
- Confirm Color, Matte, Effects, Audio, and AI Mask show their actual capability limitations.
- Confirm no fake processing result or silent clip change is presented.

## Regression and safety
- Resize the docked panel to narrow and wide widths.
- Switch all eight studios repeatedly.
- Confirm the activity log reports errors clearly.
- Confirm no global mouse hook or unsupported keyboard shortcut is registered.

## Release gate
The build is not release-certified until the above steps pass on the target Premiere Pro version and operating system.