const ppro = (() => { try { return require("premierepro"); } catch (e) { return null; } })();
const uxp = (() => { try { return require("uxp"); } catch (e) { return null; } })();

const studios = {
  sequence: {
    kicker: "STUDIO 01 / TIMELINE", title: "Sequence Studio", status: "PREMIERE API",
    description: "Inspect the active sequence, check track layout, and add a timeline marker.",
    render: () => `
      <div class="metric-grid">
        <div class="metric"><span>FRAME RATE</span><strong id="metric-fps">—</strong></div>
        <div class="metric"><span>VIDEO TRACKS</span><strong id="metric-video">—</strong></div>
        <div class="metric"><span>AUDIO TRACKS</span><strong id="metric-audio">—</strong></div>
        <div class="metric"><span>DURATION</span><strong id="metric-duration">—</strong></div>
      </div>
      <div class="action-row"><button class="primary-button" id="refresh-sequence">Refresh sequence</button><button class="secondary-button" id="add-marker">＋ Add marker at playhead</button></div>
      <p class="hint">Marker creation changes the active sequence and is recorded as a Premiere undoable action.</p>`
  },
  color: {
    kicker: "STUDIO 02 / IMAGE", title: "Color Studio", status: "WORKFLOW GUIDE",
    description: "Prepare a consistent color workflow before adjusting Lumetri in Premiere.",
    render: () => `
      <div class="info-panel"><b>Color workflow checklist</b><ol><li>Confirm the footage color space and camera profile.</li><li>Normalize exposure and white balance.</li><li>Balance contrast and saturation.</li><li>Apply a creative look only after correction.</li></ol></div>
      <div class="notice"><b>Manual control</b><span>This build does not write Lumetri parameters. Use Premiere's Lumetri Color panel for grading; no clip settings will be changed here.</span></div>`
  },
  lut: {
    kicker: "STUDIO 03 / LOOKS", title: "LUT Studio", status: "CUBE INSPECTOR",
    description: "Choose a .cube LUT file and inspect its metadata. Importing here does not apply it to clips.",
    render: () => `
      <div class="drop-panel"><div class="drop-icon">▧</div><b>Inspect a 3D LUT</b><span>Choose a .cube file from your computer.</span><button class="primary-button" id="choose-lut">Choose LUT file</button></div>
      <div class="file-result" id="lut-result">No LUT selected.</div>
      <p class="hint">LUT application to Lumetri is not enabled in this build.</p>`
  },
  matte: {
    kicker: "STUDIO 04 / COMPOSITING", title: "Matte Studio", status: "PROTOTYPE",
    description: "Plan a clean matte and compositing workflow.",
    render: () => `
      <div class="workflow-list"><div><b>01</b><span><strong>Source</strong><small>Choose the clip that needs isolation.</small></span></div><div><b>02</b><span><strong>Matte</strong><small>Create or import a matte in Premiere.</small></span></div><div><b>03</b><span><strong>Refine</strong><small>Check edges, spill, and motion.</small></span></div></div>
      <div class="notice"><b>Not yet automated</b><span>No matte is generated or applied by this panel.</span></div>`
  },
  effects: {
    kicker: "STUDIO 05 / MOTION", title: "Effects Studio", status: "PROTOTYPE",
    description: "A home for repeatable effects workflows and clip-level controls.",
    render: () => `
      <div class="feature-grid"><div class="feature"><b>Motion</b><span>Scale, position, anchor</span></div><div class="feature"><b>Transitions</b><span>In / out transitions</span></div><div class="feature"><b>Speed</b><span>Time remapping</span></div><div class="feature"><b>Finishing</b><span>Sharpen and vignette</span></div></div>
      <div class="notice"><b>Not yet automated</b><span>Effect insertion and parameter changes are not enabled. Nothing is silently applied.</span></div>`
  },
  audio: {
    kicker: "STUDIO 06 / SOUND", title: "Audio Studio", status: "PROTOTYPE",
    description: "A practical checklist for dialogue, music, and final mix.",
    render: () => `
      <div class="audio-meter"><div><span>Dialogue</span><b>Clean → Level → Compress</b></div><div><span>Music</span><b>Balance → Duck → Fade</b></div><div><span>Final mix</span><b>Peak check → Loudness check</b></div></div>
      <div class="notice"><b>Not yet automated</b><span>No audio analysis or processing is performed by this build.</span></div>`
  },
  mask: {
    kicker: "STUDIO 07 / AI TOOLS", title: "AI Mask Studio", status: "ENGINE REQUIRED",
    description: "Subject isolation and mask tracking require a dedicated segmentation engine.",
    render: () => `
      <div class="ai-panel"><div class="ai-orb">✦</div><div><b>AI segmentation engine not connected</b><span>The panel is ready for an external inference service, but no fake detection or mask is shown.</span></div></div>
      <div class="notice"><b>Next integration</b><span>Connect a licensed segmentation model, then add frame analysis, mask preview, and tracked-mask export.</span></div>`
  },
  export: {
    kicker: "STUDIO 08 / DELIVERY", title: "Export Studio", status: "PREMIERE API",
    description: "Export the current sequence frame as a PNG, or save the active project.",
    render: () => `
      <div class="export-option"><div><b>Current frame</b><span>Export the playhead frame as a PNG image.</span></div><button class="primary-button" id="export-frame">Export PNG</button></div>
      <div class="export-option"><div><b>Save project</b><span>Save the active Premiere project.</span></div><button class="secondary-button" id="save-project">Save project</button></div>
      <p class="hint">Full sequence export requires selecting a compatible Premiere .epr preset; that workflow is planned separately.</p>`
  }
};

let activeStudio = "sequence";
let activeProject = null;
let activeSequence = null;

function el(id) { return document.getElementById(id); }
function log(message, kind = "info") {
  const host = el("activity-log");
  if (!host) return;
  const p = document.createElement("p");
  p.className = "log-line " + kind;
  p.textContent = new Date().toLocaleTimeString() + "  " + message;
  host.prepend(p);
  if (typeof window !== "undefined" && typeof window.CKProHistory === "function") window.CKProHistory(message, kind);
}
function setHost(connected, message) {
  el("host-dot").classList.toggle("connected", connected);
  el("host-state").textContent = message;
}
function secondsLabel(seconds) {
  if (!Number.isFinite(seconds)) return "—";
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return [h, m, sec].map(v => String(v).padStart(2, "0")).join(":");
}
async function refreshProject() {
  if (!ppro) { setHost(false, "Premiere API unavailable"); log("Could not load the Premiere Pro API.", "error"); return; }
  try {
    activeProject = await ppro.Project.getActiveProject();
    if (!activeProject) {
      activeSequence = null;
      el("project-name").textContent = "No open project";
      el("sequence-name").textContent = "No sequence";
      setHost(false, "Open a Premiere project");
      log("No active project found. Open a project and refresh.", "warn");
      return;
    }
    el("project-name").textContent = activeProject.name || "Untitled project";
    activeSequence = await activeProject.getActiveSequence();
    el("sequence-name").textContent = activeSequence ? activeSequence.name : "No active sequence";
    setHost(true, "Premiere connected");
    log("Connected to " + (activeProject.name || "active project") + ".");
    if (activeStudio === "sequence") await refreshSequence();
  } catch (error) {
    setHost(false, "Connection error");
    log("Project refresh failed: " + String(error), "error");
  }
}
async function refreshSequence() {
  try {
    if (!activeProject) activeProject = await ppro.Project.getActiveProject();
    if (!activeProject) throw new Error("Open a Premiere project first.");
    activeSequence = await activeProject.getActiveSequence();
    if (!activeSequence) throw new Error("No active sequence. Open a sequence in the timeline.");
    const [video, audio, end, settings] = await Promise.all([
      activeSequence.getVideoTrackCount(),
      activeSequence.getAudioTrackCount(),
      activeSequence.getEndTime(),
      activeSequence.getSettings()
    ]);
    const frameRate = await settings.getVideoFrameRate();
    el("metric-fps").textContent = frameRate && frameRate.value ? Number(frameRate.value).toFixed(3) : "—";
    el("metric-video").textContent = String(video);
    el("metric-audio").textContent = String(audio);
    el("metric-duration").textContent = secondsLabel(end && end.seconds);
    el("sequence-name").textContent = activeSequence.name || "Active sequence";
    log("Sequence information refreshed.");
  } catch (error) { log("Sequence inspection: " + String(error), "error"); }
}
async function addMarker() {
  try {
    if (!activeProject) activeProject = await ppro.Project.getActiveProject();
    if (!activeProject) throw new Error("Open a project first.");
    if (!activeSequence) activeSequence = await activeProject.getActiveSequence();
    if (!activeSequence) throw new Error("Open a sequence first.");
    const markerOwner = await ppro.Markers.getMarkers(activeSequence);
    const playhead = await activeSequence.getPlayerPosition();
    const success = activeProject.lockedAccess(() => activeProject.executeTransaction(compound => {
      compound.addAction(markerOwner.createAddMarkerAction(
        "Creative Krishna Marker",
        ppro.Marker.MARKER_TYPE_COMMENT,
        playhead,
        ppro.TickTime.TIME_ZERO,
        "Added by Creative Krishna AI – Pro Studio"
      ));
    }, "Creative Krishna AI: Add sequence marker"));
    if (success === false) throw new Error("Premiere did not accept the marker action.");
    log("Marker added at the current playhead position.", "success");
  } catch (error) { log("Could not add marker: " + String(error), "error"); }
}
async function chooseLut() {
  try {
    const file = await uxp.storage.localFileSystem.getFileForOpening({ types: ["cube"] });
    if (!file) return;
    const text = await file.read();
    const size = (text.match(/^LUT_3D_SIZE\s+(\d+)/m) || [])[1];
    const title = (text.match(/^TITLE\s+(.+)$/m) || [])[1];
    const dataRows = text.split(/\r?\n/).filter(line => line.trim() && !line.trim().startsWith("#") && /^[-+\d.]/.test(line.trim())).length;
    el("lut-result").textContent = (title || file.name) + " • " + (size ? size + "³ LUT" : "Size not declared") + " • " + dataRows + " data rows";
    log("Inspected LUT file: " + file.name + ". It has not been applied.", "success");
  } catch (error) { log("LUT inspection failed: " + String(error), "error"); }
}
async function exportFrame() {
  try {
    if (!activeProject) activeProject = await ppro.Project.getActiveProject();
    if (!activeProject) throw new Error("Open a project first.");
    if (!activeSequence) activeSequence = await activeProject.getActiveSequence();
    if (!activeSequence) throw new Error("Open a sequence first.");
    const folder = await uxp.storage.localFileSystem.getFolder();
    if (!folder || !folder.nativePath) return;
    const position = await activeSequence.getPlayerPosition();
    const filename = "CreativeKrishna_Frame_" + Date.now() + ".png";
    await ppro.Exporter.exportSequenceFrame(activeSequence, position, filename, folder.nativePath, 1920, 1080);
    log("Frame export requested: " + filename, "success");
  } catch (error) { log("Frame export failed: " + String(error), "error"); }
}
async function saveProject() {
  try {
    if (!activeProject) activeProject = await ppro.Project.getActiveProject();
    if (!activeProject) throw new Error("Open a project first.");
    await activeProject.save();
    log("Project save requested.", "success");
  } catch (error) { log("Project save failed: " + String(error), "error"); }
}
function bindStudioActions() {
  const actions = {
    "refresh-sequence": refreshSequence, "add-marker": addMarker,
    "choose-lut": chooseLut, "export-frame": exportFrame, "save-project": saveProject
  };
  Object.keys(actions).forEach(id => { const button = el(id); if (button) button.addEventListener("click", actions[id]); });
}
function showStudio(key) {
  activeStudio = key;
  const data = studios[key];
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.studio === key));
  el("studio-kicker").textContent = data.kicker;
  el("studio-title").textContent = data.title;
  el("studio-status").textContent = data.status;
  el("studio-status").className = "status-chip " + (data.status === "PREMIERE API" ? "live" : "prototype");
  el("studio-description").textContent = data.description;
  el("studio-content").innerHTML = data.render();
  bindStudioActions();
  if (key === "sequence" && activeProject) refreshSequence();
}
function init() {
  document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => showStudio(button.dataset.studio)));
  el("refresh-project").addEventListener("click", refreshProject);
  el("clear-log").addEventListener("click", () => { el("activity-log").innerHTML = ""; });
  showStudio("sequence");
  refreshProject();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();


// Register the manifest entrypoints so Premiere can open the panel and command.
if (uxp && uxp.entrypoints) {
  uxp.entrypoints.setup({
    panels: {
      proStudioPanel: {
        show() {
          log("Creative Krishna AI – Pro Studio panel opened.");
        }
      }
    },
    commands: {
      aboutStudio() {
        log("Creative Krishna AI – Pro Studio v0.4.0. Open the About & Help tab for the complete feature guide, usage steps, supported formats and limitations.");
      }
    }
  });
}
