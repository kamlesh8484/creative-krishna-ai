# Compatibility and Capability Notes

Last updated: 2026-12-17. Development build: 0.4.0.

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

## Online media import\n- Direct HTTPS media URL download using UXP `fetch()`; supported MIME type allowlist and 1 GB cap.\n- User-selected project directory; persistent folder token; creates `Creative Krishna Media` folder.\n- Creates a Premiere bin using `FolderItem.createBinAction()` and imports the local downloaded file using `Project.importFiles()`.\n- Social platform page links are detected and refused for scraping/ripping; user must use official export/download for owned/authorized content.\n- Direct URL downloads can still fail if the remote server blocks CORS, requires login, blocks UXP, or returns an unsupported media type.\n- Network permission is `domains: all` to support arbitrary direct media hosts; review this broad permission before public release.\n\n## Online media import
- Direct HTTPS media URL download using UXP `fetch()`; supported MIME type allowlist and 1 GB cap.
- User-selected project directory; persistent folder token; creates `Creative Krishna Media` folder.
- Creates a Premiere bin using `FolderItem.createBinAction()` and imports the local downloaded file using `Project.importFiles()`.
- Local file picker can copy official platform exports into the same folder and import them to the same bin.
- Social platform page links are detected and refused for scraping/ripping; use official export/download for content you own or have permission to use.
- Direct URL downloads can fail if the remote server blocks CORS, requires login, blocks UXP, or returns an unsupported media type.
- Network permission is `domains: all` to support arbitrary direct media hosts; review this broad permission before public release.

## Feature truth table
| Feature | Status | Limits |
|---|---|---|
| Online Media Importer | Implemented direct-file URL workflow in code | Requires user-selected project folder; CORS/host access; no platform page scraping or DRM bypass; Premiere host test required |\n| Online Media Importer | Implemented direct-file URL and local official-export import workflows in code | Requires user-selected project folder; CORS/host access; no platform page scraping or DRM bypass; Premiere host test required |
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
11. Select the directory containing the active project, download a permitted direct MP4/JPG test URL, and verify the file appears in `Creative Krishna Media`.
12. Verify Premiere creates the matching `Creative Krishna Media` bin and imports the downloaded item.
13. Use the local import button with official platform exports and verify copied files appear in the same bin.
14. Confirm YouTube/Spotify/Pinterest/Instagram/Facebook/TikTok page URLs are not downloaded or scraped.\n11. Select the directory containing the active project, download a permitted direct MP4/JPG test URL, and verify the file appears in `Creative Krishna Media`.\n12. Verify Premiere creates the matching `Creative Krishna Media` bin and imports the downloaded item.\n13. Confirm YouTube/Spotify/Pinterest/Instagram/Facebook/TikTok page URLs are not downloaded or scraped.

## Official references
- https://developer.adobe.com/premiere-pro/uxp/
- https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/project
- https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/sequence
- https://developer.adobe.com/premiere-pro/uxp/uxp-api/reference-js/modules/uxp/persistent-file-storage/storage
- https://developer.adobe.com/premiere-pro/uxp/uxp-api/reference-js/modules/uxp/persistent-file-storage/file-system-provider
- https://github.com/AdobeDocs/uxp-premiere-pro-samples
