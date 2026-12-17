# Compatibility and Capability Notes

Last updated: 2026-12-17. Development build: 0.4.0.

## Adobe API model
Premiere UXP uses Premiere DOM APIs through `require("premierepro")` and UXP Core APIs for networking and file access. API availability depends on the installed Premiere and UXP versions.

## Online media import (0.4.0)
- Direct HTTPS media URL download using UXP `fetch()`; supported media MIME types / extensions and a 1 GB per-file cap.
- The user selects the exact directory containing the active project. The plugin compares it with `Project.path` before saving.
- Creates a `Creative Krishna Media` disk folder beside the .prproj and persists user-selected folder permission.
- Creates a Premiere Project Panel bin using `FolderItem.createBinAction()`.
- Imports downloaded media using `Project.importFiles(filePaths, suppressUI, targetBin, asNumberedStills)`.
- Local file picker copies official platform exports into the same disk folder and imports them into the same bin.
- Social platform page links are detected and refused for scraping/ripping. The plugin does not bypass DRM, logins, or download restrictions.
- Direct URL downloads may fail if a server blocks CORS, requires authentication, denies UXP requests, redirects to an HTML page, or returns an unsupported type.
- Manifest network permission is `domains: "all"` for generic direct media hosts. This is broad access and must be reviewed before release.

## Feature truth table
| Feature | Status | Limits |
|---|---|---|
| Online Media Importer | Direct-file download + local official-export import implemented in code | Host/CORS access and exact project-folder permission; Premiere host testing required |
| AI Editing Copilot | Rule-based sequence assistant | No connected generative model |
| Wedding Film Studio | Persistent seven-stage checklist | No automatic footage editing |
| Smart Timeline Assistant | Sequence metadata inspection | No clip-level gap detection |
| Custom Radial Wheel | Persistent order and labels | No global mouse hook |
| Before / After Preview | Playhead-position A/B navigation | Not split-screen rendering |
| Auto Backup | Save-and-copy workflow | Timer only while panel is loaded; host testing required |
| Undo History | Plugin session action log | Native undo remains in Premiere |
| Sequence / marker / save / frame export | Implemented in code | Manual Premiere test required |
| LUT inspector | .cube metadata inspection | Does not apply LUT |
| Color / Matte / Effects / Audio automation | Not yet implemented | Workflow guidance only |
| AI Mask | Requires external engine | No model connected |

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
10. Select the directory containing the active .prproj and verify the importer accepts only that exact directory.
11. Download a permitted direct MP4/JPG test URL; verify the file appears under `Creative Krishna Media`.
12. Verify Premiere creates the matching bin and imports the downloaded item.
13. Use the local import button with official platform exports; verify copied files appear in the same bin.
14. Confirm YouTube/Spotify/Pinterest/Instagram/Facebook/TikTok page URLs are not downloaded or scraped.
15. Test on the supported Premiere build and confirm errors are shown for CORS, permissions, unsupported MIME types, and import failures.

## Official references
- https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/project
- https://developer.adobe.com/premiere-pro/uxp/ppro-reference/classes/folderitem
- https://developer.adobe.com/premiere-pro/uxp/guides/how-to/recipes/network/
- https://developer.adobe.com/premiere-pro/uxp/resources/recipes/filesystem-operations/
