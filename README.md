# Creative Krishna AI – Pro Studio

Premiere Pro UXP panel for practical editing workflows. Development version **0.4.0**.

## Core Premiere integrations
- Connect to the active Premiere project and sequence.
- Read active sequence frame rate, video/audio track counts, and duration.
- Add a comment marker at the playhead through a Premiere undoable transaction.
- Save the active project.
- Export the current sequence frame as PNG.
- Inspect a local .cube LUT file (metadata only; it is not applied).

## Professional workflow suite (0.3.0)
| Feature | Implemented behavior | Honest limitation |
|---|---|---|
| AI Editing Copilot | Deterministic suggestions from active-sequence metadata. | Rule-based; no generative AI provider is connected. |
| Wedding Film Studio | Seven-stage wedding film checklist with local persistence. | Planning tool; it does not auto-edit footage. |
| Smart Timeline Assistant | Reads sequence duration, frame rate, and audio/video track counts. | Does not inspect individual clips or detect gaps. |
| Custom Radial Wheel | Reorders eight studios, renames segments, and supports an optional configurable keyboard shortcut to cycle studios. | Shortcut works while the plugin panel has focus and focus is outside text fields; it is not a system-wide shortcut. |
| Before / After Preview | Captures two playhead positions and jumps between them. | Timeline A/B navigation, not split-screen rendering. |
| Auto Backup | Saves and copies the real .prproj file to a chosen folder. | Timer runs only while the panel is loaded. |
| Undo History | Records plugin actions during the current panel session. | Premiere owns undo; use Cmd/Ctrl+Z. |

## Online Media Downloader & Project Bin Importer (0.4.0)

- Accepts direct HTTPS media-file URLs for MP4, MOV, M4V, WEBM, AVI, MKV, JPG, PNG, WEBP, GIF, TIFF, MP3, WAV, M4A, and AAC, where the host permits direct access and UXP network/CORS rules allow it.
- The user selects the exact folder containing the active .prproj. The plugin verifies the folder path, then saves files under `Creative Krishna Media` beside the project.
- Creates a matching `Creative Krishna Media` bin and imports downloaded files using Premiere `Project.importFiles()`.
- Includes a local multi-file picker to copy official platform exports into the same folder and import them into the same bin.
- HTTPS only; supported media types only; 1 GB per-file safety limit.
- YouTube, Spotify, Pinterest, Instagram, Facebook, and TikTok page URLs are detected but not scraped, ripped, or DRM-bypassed. Use official export/download workflows for content you own or are authorized to use, then import those files with the local picker.
- Google Drive / Dropbox share pages may require sign-in or a direct-download endpoint. Ordinary share pages are not assumed to be direct media files.
- UXP network permission is declared as `domains: "all"` because users may paste direct media URLs from arbitrary hosts. This is broad network permission and should be reviewed before public release.

## Studio status
- Sequence Studio: sequence metadata and marker creation.
- Export Studio: save project and current-frame PNG export.
- LUT Studio: .cube metadata inspection only.
- Color, Matte, Effects, and Audio studios: workflow guidance / prototype; no unsupported edits are claimed.
- AI Mask Studio: requires a separately integrated segmentation engine.

## Install for development
1. Open Premiere Pro and enable developer mode under Settings → Plugins; restart Premiere if requested.
2. Open UXP Developer Tool and add this repository's `manifest.json`.
3. Load or Load & Watch the plugin.
4. In Premiere, open the panel from Window → UXP Plugins.

## Validation status
Code is committed to a development branch and still requires testing in the user's Premiere Pro / UXP Developer Tool installation. This is not release-certified. Verify file permissions, direct URL CORS behavior, project-bin import, and backup behavior before relying on it.

## Adobe references
- [Premiere UXP API](https://developer.adobe.com/premiere-pro/uxp/)
- [Project DOM](https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/project)
- [FolderItem DOM](https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/folderitem)
- [UXP network operations](https://developer.adobe.com/uxp/guides/how-to/recipes/network/)
- [UXP filesystem operations](https://developer.adobe.com/premiere-pro/uxp/resources/recipes/filesystem-operations/)
- [Official Premiere UXP samples](https://github.com/AdobeDocs/uxp-premiere-pro-samples)
