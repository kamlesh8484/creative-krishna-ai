/* Creative Krishna AI – Pro Studio feature suite.
 * Real integrations: Premiere project-file copies, sequence position A/B,
 * sequence metadata heuristics, and persistent user settings.
 * AI Copilot is explicitly rule-based until an AI provider is configured.
 */
(function () {
  "use strict";
  const premiere = (() => { try { return require("premierepro"); } catch (_) { return null; } })();
  const uxp = (() => { try { return require("uxp"); } catch (_) { return null; } })();
  const fs = uxp && uxp.storage ? uxp.storage.localFileSystem : null;
  const KEY = "ck-pro-studio-v03";
  const DEFAULT_ORDER = ["sequence","color","lut","matte","effects","audio","mask","export"];
  const DEFAULT_LABELS = {sequence:"Sequence",color:"Color",lut:"LUT",matte:"Matte",effects:"Effects",audio:"Audio",mask:"AI Mask",export:"Export"};
  const WEDDING_STEPS = [
    ["Preparation","Details, invitation, jewellery, outfit, candid preparation"],
    ["Arrival","Venue establishing shots, guests arriving, family reactions"],
    ["Ceremony","Entry, rituals, close-ups, key emotional moments"],
    ["Family","Parents, siblings, blessings, group portraits"],
    ["Couple","Portraits, candid interactions, couple walk, wide shots"],
    ["Celebration","Dance, speeches, performances, crowd energy"],
    ["Ending","Vidaai / farewell, hugs, final establishing shot"]
  ];
  let settings = loadSettings();
  let history = [];
  let beforePosition = null;
  let afterPosition = null;
  let backupTimer = null;
  let backupFolderToken = settings.backupFolderToken || null;
  let currentProject = null;

  function loadSettings() {
    try { return Object.assign({order:DEFAULT_ORDER.slice(),labels:{},weddingChecks:{},backupEnabled:false,backupMinutes:10,wheelShortcut:null}, JSON.parse(localStorage.getItem(KEY)||"{}")); }
    catch (_) { return {order:DEFAULT_ORDER.slice(),labels:{},weddingChecks:{},backupEnabled:false,backupMinutes:10,wheelShortcut:null}; }
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { note("Could not persist settings: "+e.message,"error"); } }
  function note(message, kind) {
    const host=document.getElementById("activity-log");
    if(host){const p=document.createElement("p");p.className="log-line "+(kind||"info");p.textContent=new Date().toLocaleTimeString()+"  "+message;host.prepend(p);}
    recordHistory(message,kind||"info");
  }
  function recordHistory(message,kind) {
    history.unshift({time:new Date().toLocaleTimeString(),message,kind:kind||"info"});
    history=history.slice(0,50);
    renderHistory();
  }
  function renderHistory() {
    const host=document.getElementById("undo-history-list");
    if(!host)return;
    host.innerHTML=history.length?history.map((item)=>'<div class="history-item"><time>'+escapeHtml(item.time)+'</time><span>'+escapeHtml(item.message)+'</span><em>'+escapeHtml(item.kind)+'</em></div>').join(""):'<p class="hint">No plugin actions recorded in this session.</p>';
  }
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function activeProject() { return premiere && premiere.Project ? premiere.Project.getActiveProject() : Promise.reject(new Error("Premiere Pro API is unavailable.")); }
  function activeSequence(project) { return project.getActiveSequence(); }
  function tickSeconds(tick) {
    if(!tick)return null;
    if(Number.isFinite(tick.seconds))return tick.seconds;
    if(typeof tick.toSeconds==="function")return tick.toSeconds();
    return null;
  }
  function setFeature(name) {
    document.querySelectorAll(".feature-tab").forEach(b=>b.classList.toggle("active",b.dataset.feature===name));
    document.querySelectorAll(".feature-pane").forEach(p=>p.classList.toggle("active",p.id==="feature-"+name));
  }
  function initTabs() {
    document.querySelectorAll(".feature-tab").forEach(b=>b.addEventListener("click",()=>setFeature(b.dataset.feature)));
  }
  function renderWeddingChecklist() {
    const host=document.getElementById("wedding-checklist");
    if(!host)return;
    host.innerHTML=WEDDING_STEPS.map((step,i)=>{
      const checked=!!settings.weddingChecks[i];
      return '<label class="wedding-check '+(checked?'done':'')+'"><input type="checkbox" data-wedding-step="'+i+'" '+(checked?'checked':'')+'><span><b>'+escapeHtml(step[0])+'</b><small>'+escapeHtml(step[1])+'</small></span></label>';
    }).join("");
    host.querySelectorAll("[data-wedding-step]").forEach(input=>input.addEventListener("change",()=>{
      settings.weddingChecks[input.dataset.weddingStep]=input.checked;persist();
      input.closest(".wedding-check").classList.toggle("done",input.checked);
      const done=Object.values(settings.weddingChecks).filter(Boolean).length;
      document.getElementById("wedding-progress").textContent=done+" / "+WEDDING_STEPS.length+" sections prepared";
      recordHistory("Wedding checklist: "+WEDDING_STEPS[input.dataset.weddingStep][0]+" "+(input.checked?"completed":"reopened"),"success");
    }));
    const done=Object.values(settings.weddingChecks).filter(Boolean).length;
    document.getElementById("wedding-progress").textContent=done+" / "+WEDDING_STEPS.length+" sections prepared";
  }
  async function runCopilot() {
    const out=document.getElementById("copilot-results");
    out.textContent="Analyzing the active Premiere sequence…";
    try {
      const project=await activeProject();
      if(!project)throw new Error("Open a Premiere project first.");
      const sequence=await activeSequence(project);
      if(!sequence)throw new Error("Open a sequence first.");
      const [video,audio,end,settingsObj]=await Promise.all([sequence.getVideoTrackCount(),sequence.getAudioTrackCount(),sequence.getEndTime(),sequence.getSettings()]);
      const fpsObj=await settingsObj.getVideoFrameRate();
      const fps=fpsObj&&fpsObj.value?Number(fpsObj.value):null;
      const duration=tickSeconds(end);
      const tips=[];
      if(video<2)tips.push("Only "+video+" video track(s) detected. If you are building a layered wedding film, reserve tracks for titles, overlays, and cutaways.");
      if(audio<2)tips.push("Only "+audio+" audio track(s) detected. Check dialogue, ambience, and music separation before final mix.");
      if(duration!==null&&duration<300)tips.push("Short sequence detected. Confirm the story arc is complete before adding decorative effects.");
      if(duration!==null&&duration>900)tips.push("Long sequence detected. Consider organizing selects into preparation, ceremony, couple, family, and celebration chapters.");
      if(fps!==null)tips.push("Sequence frame rate is "+fps.toFixed(3)+" fps. Confirm mixed-frame-rate clips and delivery settings match your target.");
      tips.push("Review emotional reactions and natural sound before choosing music-driven montage cuts.");
      tips.push("Check opening, emotional peak, and closing image; remove repeated shots that do not add story information.");
      out.innerHTML='<p class="hint">Local rule-based analysis using available sequence metadata. This is not a generative AI model.</p><ul>'+tips.map(t=>'<li>'+escapeHtml(t)+'</li>').join("")+'</ul>';
      note("Editing Copilot generated "+tips.length+" metadata-based suggestions.","success");
    } catch(e){out.textContent=e.message;note("Copilot could not analyze sequence: "+e.message,"error");}
  }
  async function inspectTimeline() {
    const out=document.getElementById("timeline-analysis");
    out.textContent="Reading active sequence…";
    try{
      const project=await activeProject();
      const sequence=await activeSequence(project);
      if(!sequence)throw new Error("Open a sequence first.");
      const [video,audio,end,settingsObj]=await Promise.all([sequence.getVideoTrackCount(),sequence.getAudioTrackCount(),sequence.getEndTime(),sequence.getSettings()]);
      const fpsObj=await settingsObj.getVideoFrameRate();
      const duration=tickSeconds(end);
      const fps=fpsObj&&fpsObj.value?Number(fpsObj.value):null;
      const mins=duration===null?"Unknown":(duration/60).toFixed(1)+" min";
      const findings=[
        "Sequence: "+(sequence.name||"Unnamed"),
        "Duration: "+mins,
        "Frame rate: "+(fps===null?"Unknown":fps.toFixed(3)+" fps"),
        "Video tracks: "+video,
        "Audio tracks: "+audio,
        video===0?"Warning: no video tracks reported.":"Video track structure is available.",
        audio===0?"Warning: no audio tracks reported.":"Audio track structure is available."
      ];
      out.innerHTML="<ul>"+findings.map(x=>"<li>"+escapeHtml(x)+"</li>").join("")+"</ul><p class='hint'>Analysis is limited to documented sequence metadata; it does not claim to inspect individual clips or detect gaps.</p>";
      note("Smart Timeline Assistant inspected sequence metadata.","success");
    }catch(e){out.textContent=e.message;note("Timeline inspection failed: "+e.message,"error");}
  }
  async function capturePosition(which) {
    try{
      const project=await activeProject(), sequence=await activeSequence(project);
      if(!sequence)throw new Error("Open a sequence first.");
      const position=await sequence.getPlayerPosition();
      if(which==="before")beforePosition=position;else afterPosition=position;
      document.getElementById(which+"-position").textContent="Saved current playhead position";
      recordHistory("Saved "+which+" comparison point at playhead.","success");
    }catch(e){note("Could not save "+which+" position: "+e.message,"error");}
  }
  async function goToPosition(which) {
    try{
      const position=which==="before"?beforePosition:afterPosition;
      if(!position)throw new Error("Capture the "+which+" position first.");
      const project=await activeProject(), sequence=await activeSequence(project);
      if(!sequence)throw new Error("Open a sequence first.");
      const ok=await sequence.setPlayerPosition(position);
      if(ok===false)throw new Error("Premiere did not move the playhead.");
      note("Moved playhead to "+which+" comparison position.","success");
    }catch(e){note("Preview navigation failed: "+e.message,"error");}
  }
  function wheelItems(){return Array.from(document.querySelectorAll(".radial-wheel .nav-item"));}
  function updateWheel() {
    const nav=document.getElementById("studio-nav");
    const core=nav.querySelector(".wheel-core");
    settings.order.forEach(key=>{
      const item=nav.querySelector('[data-studio="'+key+'"]');
      if(item){const icon=item.querySelector("span");item.innerHTML="";if(icon)item.appendChild(icon);item.appendChild(document.createTextNode(settings.labels[key]||DEFAULT_LABELS[key]));nav.appendChild(item);}
    });
    nav.appendChild(core);
    persist();
  }
  function selectedWheelKey(){const active=document.querySelector(".radial-wheel .nav-item.active");return active?active.dataset.studio:"sequence";}
  function moveWheel(delta) {
    const key=selectedWheelKey(),index=settings.order.indexOf(key);
    if(index<0)return;
    const next=(index+delta+settings.order.length)%settings.order.length;
    [settings.order[index],settings.order[next]]=[settings.order[next],settings.order[index]];
    updateWheel();note("Radial wheel order updated.","success");
  }
  function renameWheel() {
    const key=selectedWheelKey(),input=document.getElementById("wheel-label");
    const value=input.value.trim();
    if(!value){note("Enter a non-empty wheel label.","warn");return;}
    settings.labels[key]=value.slice(0,18);
    const item=document.querySelector('.radial-wheel [data-studio="'+key+'"]');
    if(item){const icon=item.querySelector("span");item.innerHTML="";if(icon)item.appendChild(icon);item.appendChild(document.createTextNode(settings.labels[key]));}
    persist();note("Radial segment renamed: "+settings.labels[key],"success");
  }
  function restoreWheel() {
    settings.order=DEFAULT_ORDER.slice();settings.labels={};updateWheel();
    note("Radial wheel restored to default layout.","success");
  }
  let waitingForWheelShortcut = false;
  function shortcutLabel(shortcut) {
    if(!shortcut)return "Not set";
    return [shortcut.ctrl?"Ctrl":null,shortcut.alt?"Alt":null,shortcut.shift?"Shift":null,shortcut.meta?"Cmd":null,shortcut.key].filter(Boolean).join(" + ");
  }
  function renderWheelShortcut() {
    const state=document.getElementById("wheel-shortcut-state");
    if(state)state.textContent=shortcutLabel(settings.wheelShortcut);
  }
  function cycleWheelStudio() {
    const current=selectedWheelKey(),index=settings.order.indexOf(current);
    const next=settings.order[(index+1+settings.order.length)%settings.order.length];
    const button=document.querySelector('.radial-wheel .nav-item[data-studio="'+next+'"]');
    if(button)button.click();
  }
  function initWheelShortcut() {
    const capture=document.getElementById("wheel-shortcut-capture");
    const clear=document.getElementById("wheel-shortcut-clear");
    if(capture)capture.addEventListener("click",()=>{
      waitingForWheelShortcut=true;
      capture.textContent="Press a key…";
      document.getElementById("wheel-shortcut-state").textContent="Waiting for key combination";
    });
    if(clear)clear.addEventListener("click",()=>{
      settings.wheelShortcut=null;persist();renderWheelShortcut();
      if(capture)capture.textContent="Set shortcut key";
      note("Radial wheel shortcut cleared.","success");
    });
    window.addEventListener("keydown",event=>{
      if(waitingForWheelShortcut){
        if(["Control","Alt","Shift","Meta"].includes(event.key))return;
        event.preventDefault();event.stopPropagation();
        settings.wheelShortcut={key:event.key.toLowerCase(),ctrl:event.ctrlKey,alt:event.altKey,shift:event.shiftKey,meta:event.metaKey};
        waitingForWheelShortcut=false;persist();renderWheelShortcut();
        if(capture)capture.textContent="Change shortcut key";
        note("Radial wheel shortcut set: "+shortcutLabel(settings.wheelShortcut),"success");
        return;
      }
      const shortcut=settings.wheelShortcut;
      if(!shortcut)return;
      const target=event.target;
      if(target&&(/INPUT|TEXTAREA|SELECT/.test(target.tagName)||target.isContentEditable))return;
      if(event.key.toLowerCase()!==shortcut.key||event.ctrlKey!==!!shortcut.ctrl||event.altKey!==!!shortcut.alt||event.shiftKey!==!!shortcut.shift||event.metaKey!==!!shortcut.meta)return;
      event.preventDefault();cycleWheelStudio();
    });
    if(capture&&settings.wheelShortcut)capture.textContent="Change shortcut key";
    renderWheelShortcut();
  }
  async function chooseBackupFolder() {
    if(!fs)throw new Error("UXP file storage is unavailable.");
    const folder=await fs.getFolder();
    if(!folder)return;
    backupFolderToken=await fs.createPersistentToken(folder);
    settings.backupFolderToken=backupFolderToken;persist();
    document.getElementById("backup-folder-state").textContent="Backup folder selected: "+folder.name;
    note("Auto Backup destination selected.","success");
  }
  async function makeBackup() {
    if(!fs)throw new Error("UXP file storage is unavailable.");
    const project=await activeProject();
    if(!project||!project.path)throw new Error("Save the Premiere project to a file first.");
    if(!backupFolderToken)throw new Error("Choose a backup folder first.");
    const folder=await fs.getEntryForPersistentToken(backupFolderToken);
    if(!folder||!folder.isFolder)throw new Error("Backup folder permission is no longer valid. Choose it again.");
    const saved=await project.save();
    if(saved===false)throw new Error("Premiere could not save the active project.");
    const normalizedPath=project.path.replace(/\\/g,"/");
    const sourceUrl=/^[A-Za-z]:/.test(normalizedPath)?"file:///"+normalizedPath:"file:"+normalizedPath;
    const source=await fs.getEntryWithUrl(sourceUrl);
    const stamp=new Date().toISOString().replace(/[:.]/g,"-");
    const base=source.name.replace(/\.[^.]+$/,"");
    const backup=await source.copyTo(folder,{overwrite:true});
    const targetName=base+"_backup_"+stamp+(source.name.match(/\.[^.]+$/)||[".prproj"])[0];
    await folder.renameEntry(backup,targetName,{overwrite:false});
    note("Project backup created: "+targetName,"success");
    document.getElementById("backup-last-run").textContent="Last backup: "+new Date().toLocaleString();
  }
  function stopBackupTimer(){if(backupTimer){clearInterval(backupTimer);backupTimer=null;}}
  function startBackupTimer() {
    stopBackupTimer();
    if(!settings.backupEnabled)return;
    const minutes=Math.max(5,Math.min(120,Number(settings.backupMinutes)||10));
    backupTimer=setInterval(()=>makeBackup().catch(e=>note("Automatic backup failed: "+e.message,"error")),minutes*60*1000);
    note("Automatic project backup enabled every "+minutes+" minutes.","success");
  }
  async function toggleBackup() {
    settings.backupEnabled=document.getElementById("backup-enabled").checked;
    settings.backupMinutes=Number(document.getElementById("backup-interval").value)||10;
    if(settings.backupEnabled&&!backupFolderToken){settings.backupEnabled=false;document.getElementById("backup-enabled").checked=false;persist();throw new Error("Choose a backup folder before enabling automatic backup.");}
    persist();startBackupTimer();
  }
  function bind(id,fn){const node=document.getElementById(id);if(node)node.addEventListener("click",()=>Promise.resolve(fn()).catch(e=>note(e.message,"error")));}
  function initFeatureSuite() {
    window.CKProHistory = recordHistory;
    initTabs();
    renderWeddingChecklist();
    updateWheel();
    document.getElementById("backup-enabled").checked=!!settings.backupEnabled;
    document.getElementById("backup-interval").value=String(settings.backupMinutes||10);
    if(backupFolderToken)document.getElementById("backup-folder-state").textContent="Saved backup destination is configured.";
    bind("run-copilot",runCopilot);
    bind("inspect-timeline",inspectTimeline);
    bind("capture-before",()=>capturePosition("before"));
    bind("capture-after",()=>capturePosition("after"));
    bind("goto-before",()=>goToPosition("before"));
    bind("goto-after",()=>goToPosition("after"));
    bind("wheel-ccw",()=>moveWheel(-1));
    bind("wheel-cw",()=>moveWheel(1));
    bind("wheel-rename",renameWheel);
    bind("wheel-reset",restoreWheel);
    initWheelShortcut();
    bind("choose-backup-folder",chooseBackupFolder);
    bind("backup-now",makeBackup);
    document.getElementById("backup-enabled").addEventListener("change",()=>toggleBackup().catch(e=>note(e.message,"error")));
    document.getElementById("backup-interval").addEventListener("change",()=>{settings.backupMinutes=Number(document.getElementById("backup-interval").value)||10;persist();if(settings.backupEnabled)startBackupTimer();});
    document.getElementById("clear-history").addEventListener("click",()=>{history=[];renderHistory();});
    document.getElementById("undo-explanation").textContent="History records actions performed by this plugin. Premiere owns the actual undo stack; use Premiere's Undo command (Cmd/Ctrl+Z). Marker creation is submitted as a native Premiere transaction. This panel does not fake an undo operation.";
    renderHistory();
    if(settings.backupEnabled)startBackupTimer();
    window.addEventListener("beforeunload",stopBackupTimer);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initFeatureSuite);
  else initFeatureSuite();
})();
