# Manual Test Plan

## Before testing
- Install a compatible Adobe Premiere Pro version with UXP support.
- Install Adobe UXP Developer Tool.
- Clone this repository locally.
- Load the plugin bundle in UXP Developer Tool.

## Manifest and loading
- Confirm the manifest is accepted without schema errors.
- Confirm the plugin appears under Premiere's UXP plugin menu.
- Open the Creative Krishna AI panel.
- Confirm the panel renders without console errors.
- Run the About command and confirm its log appears in the developer console.

## UI interaction
- Select each of the eight studio tiles.
- Confirm the selected tile receives its selected state.
- Confirm the title and explanatory status update.
- Confirm no editing operation is performed by this prototype.

## Safety checks
- Open a text field elsewhere in Premiere and verify the plugin does not attempt to capture global input.
- Confirm no global mouse hook or unsupported keyboard shortcut is registered.
- Confirm no project, sequence, clip, effect, or export setting is modified.

## Pass criteria
The foundation passes only when Premiere loads the plugin and all eight UI selections work without errors. This does not certify editing features or production readiness.
