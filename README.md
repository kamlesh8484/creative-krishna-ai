# Creative Krishna AI – Pro Studio

Premiere Pro UXP panel for practical editing workflows. Development version **0.4.0**.

## Existing Premiere integrations
- Connect to the active Premiere project and sequence.
- Read active sequence frame rate, video/audio track counts, and duration.
- Add a comment marker at the playhead through a Premiere undoable transaction.
- Save the active project.
- Export the current sequence frame as PNG.
- Inspect a local .cube LUT file (metadata only; it is not applied).

## New professional workflow suite (0.3.0)

| Feature | Implemented behavior | Honest limitation |
|---|---|---|
| AI Editing Copilot | Analyzes documented active-sequence metadata and produces deterministic editing suggestions. | Rule-based local assistant; no generative model or cloud AI is connected. |
| Wedding Film Studio | Seven-stage wedding film checklist with persistent completion state. | Planning/checklist tool; it does not auto-edit footage or generate a film. |
| Smart Timeline Assistant | Reads sequence duration, frame rate, and audio/video track counts. | Does not inspect individual clips, detect gaps, or score edits. |
| Custom Radial Wheel | Reorders eight studios and renames segments; settings persist locally. | Supported in-panel click navigation only; no global Ctrl+right-click hook. |
| Before / After Preview | Captures two playhead positions and jumps between them for A/B review. | Timeline position comparison, not a split-screen or rendered frame comparison. |
| Auto Backup | Saves the active project and copies the real .prproj file to a chosen folder; optional timer. | Timer runs only while the plugin panel is loaded. Requires a saved project and valid folder permission. |
| Undo History | Records plugin actions during the current panel session. | Premiere owns undo. Use Cmd/Ctrl+Z in Premiere; this panel does not invoke or simulate undo. Marker creation is a native Premiere transaction. |

## Online Media Downloader & Project Bin Importer (0.4.0)\n- Accepts direct HTTPS media-file URLs for MP4, MOV, M4V, WEBM, AVI, MKV, JPG, PNG, WEBP, GIF, TIFF, MP3, WAV, M4A, and AAC where the server permits direct access and UXP network/CORS rules allow it.\n- Saves downloaded files under `Creative Krishna Media` inside a folder the user selects (normally the folder containing the active `.prproj`).\n- Creates a matching `Creative Krishna Media` bin and imports the saved local file using Premiere `Project.importFiles()`.\n- 1 GB per-file safety limit; HTTPS only; MIME type allowlist.\n- Social platform page URLs are detected but not scraped or ripped. YouTube/Spotify/Pinterest/Instagram/Facebook/TikTok content must be downloaded/exported through official tools where the user owns or has rights to the media, then imported as a local file. Drive/Dropbox share pages may require an authorized direct-download URL.\n- UXP network access is declared as `all` because users may paste direct file URLs from arbitrary hosts. This is broad network permission; it is not permission to bypass a platform's restrictions.\n\n## Studio status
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

Changes are committed to a development branch and require manual testing in the user's exact Premiere Pro / UXP Developer Tool installation. This is not release-certified. In particular, verify file permissions and project backup behavior on the target operating system before relying on automatic backups.

## Adobe references
- [Premiere UXP API](https://developer.adobe.com/premiere-pro/uxp/)
- [Project DOM](https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/project)
- [Sequence DOM](https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/sequence)
- [UXP persistent file storage](https://developer.adobe.com/premiere-pro/uxp/uxp-api/reference-js/modules/uxp/persistent-file-storage/storage)
- [UXP file-system provider](https://developer.adobe.com/premiere-pro/uxp/uxp-api/reference-js/modules/uxp/persistent-file-storage/file-system-provider)
- [Official Premiere UXP samples](https://github.com/AdobeDocs/uxp-premiere-pro-samples)
