/* Online Media Importer for Creative Krishna AI – Pro Studio.
 * Downloads only direct, publicly reachable media file URLs for which the user
 * has rights/permission. Platform pages are never scraped or stream-ripped.
 */
(function(){
  "use strict";
  const premiere=(()=>{try{return require("premierepro");}catch(_){return null;}})();
  const uxp=(()=>{try{return require("uxp");}catch(_){return null;}})();
  const fs=uxp&&uxp.storage?uxp.storage.localFileSystem:null;
  const SETTINGS_KEY="ck-online-media-v1";
  let destinationToken=null;
  let destinationFolder=null;
  let mediaFolder=null;
  try{destinationToken=localStorage.getItem(SETTINGS_KEY)||null;}catch(_){}

  const TYPES={
    "video/mp4":".mp4","video/quicktime":".mov","video/x-m4v":".m4v","video/webm":".webm",
    "video/x-msvideo":".avi","video/x-matroska":".mkv",
    "image/jpeg":".jpg","image/png":".png","image/webp":".webp","image/gif":".gif","image/tiff":".tif",
    "audio/mpeg":".mp3","audio/wav":".wav","audio/x-wav":".wav","audio/mp4":".m4a","audio/aac":".aac"
  };
  const ALLOWED=new Set(Object.keys(TYPES));
  const SAFE_EXTENSIONS=new Set(Object.values(TYPES));
  function byId(id){return document.getElementById(id);}
  function report(message,kind){
    const out=byId("online-media-status");
    if(out){out.textContent=message;out.className="feature-output "+(kind||"");}
    if(typeof window.CKProHistory==="function")window.CKProHistory(message,kind||"info");
    const log=byId("activity-log");
    if(log){const p=document.createElement("p");p.className="log-line "+(kind||"info");p.textContent=new Date().toLocaleTimeString()+"  "+message;log.prepend(p);}
  }
  function platformFor(host){
    host=host.toLowerCase().replace(/^www\./,"");
    if(host==="youtube.com"||host==="youtu.be"||host.endsWith(".youtube.com"))return "YouTube";
    if(host==="pinterest.com"||host.endsWith(".pinterest.com")||host==="pin.it")return "Pinterest";
    if(host==="spotify.com"||host.endsWith(".spotify.com"))return "Spotify";
    if(host==="instagram.com"||host.endsWith(".instagram.com"))return "Instagram";
    if(host==="facebook.com"||host.endsWith(".facebook.com")||host==="fb.watch")return "Facebook";
    if(host==="tiktok.com"||host.endsWith(".tiktok.com"))return "TikTok";
    if(host==="drive.google.com"||host==="dropbox.com"||host.endsWith(".dropbox.com"))return "Cloud storage";
    return "Website";
  }
  function safeUrl(raw){
    let url;
    try{url=new URL(raw.trim());}catch(_){throw new Error("Paste a valid complete URL starting with https://");}
    if(url.protocol!=="https:")throw new Error("Only HTTPS direct file links are accepted.");
    const host=url.hostname.toLowerCase();
    if(host==="localhost"||host.endsWith(".localhost")||host==="127.0.0.1"||host==="0.0.0.0"||host==="::1"||/^10\./.test(host)||/^192\.168\./.test(host)||/^172\.(1[6-9]|2\d|3[01])\./.test(host))throw new Error("Private/local network URLs are not accepted.");
    return url;
  }
  function cleanName(name){
    return String(name||"online-media").replace(/[\\/:*?"<>|\u0000-\u001f]/g,"_").replace(/\s+/g,"_").slice(0,100)||"online-media";
  }
  function extensionFrom(url,contentType){
    const ext=TYPES[contentType]||"";
    if(ext)return ext;
    const path=url.pathname.toLowerCase();
    const match=path.match(/\.(mp4|mov|m4v|webm|avi|mkv|jpg|jpeg|png|webp|gif|tif|tiff|mp3|wav|m4a|aac)$/);
    return match?("."+match[1].replace("jpeg","jpg").replace("tiff","tif")):"";
  }
  function assertProjectFolder(project,folder){
    if(!project||!project.path||!folder||!folder.nativePath)throw new Error("Save the active Premiere project and select its containing folder.");
    const expected=project.path.replace(/\\/g,"/").replace(/\\/[^/]*$/,"").replace(/\\/$/,"").toLowerCase();
    const actual=folder.nativePath.replace(/\\/g,"/").replace(/\\/$/,"").toLowerCase();
    if(expected!==actual)throw new Error("Select the exact folder containing the active .prproj file so downloaded media stays beside the project.");
  }
  async function chooseDestination(){
    if(!fs)throw new Error("UXP file storage is unavailable.");
    const project=await premiere.Project.getActiveProject();
    if(!project||!project.path)throw new Error("Open and save your Premiere project before selecting its folder.");
    const chosen=await fs.getFolder();
    if(!chosen)return;
    assertProjectFolder(project,chosen);
    destinationFolder=chosen;
    destinationToken=await fs.createPersistentToken(chosen);
    try{localStorage.setItem(SETTINGS_KEY,destinationToken);}catch(_){}
    mediaFolder=await getOrCreateMediaFolder(chosen);
    byId("online-media-destination").textContent=chosen.nativePath+" / Creative Krishna Media";
    report("Destination selected. Downloads will be saved inside Creative Krishna Media.", "success");
  }
  async function getOrCreateMediaFolder(parent){
    try{
      const existing=await parent.getEntry("Creative Krishna Media");
      if(existing&&existing.isFolder)return existing;
    }catch(_){}
    return await parent.createFolder("Creative Krishna Media");
  }
  async function restoreDestination(){
    if(!fs||!destinationToken)return;
    try{
      destinationFolder=await fs.getEntryForPersistentToken(destinationToken);
      if(destinationFolder&&destinationFolder.isFolder){
        mediaFolder=await getOrCreateMediaFolder(destinationFolder);
        byId("online-media-destination").textContent=destinationFolder.nativePath+" / Creative Krishna Media";
      }
    }catch(e){report("Saved destination permission expired. Choose the project folder again.","warn");}
  }
  async function getOrCreateBin(project){
    const root=await project.getRootItem();
    const items=await root.getItems();
    let bin=items.find(item=>item.name==="Creative Krishna Media");
    if(bin)return bin;
    const action=root.createBinAction("Creative Krishna Media",true);
    const ok=project.lockedAccess(()=>project.executeTransaction(compound=>compound.addAction(action),"Create Creative Krishna Media bin"));
    if(ok===false)throw new Error("Premiere could not create the Creative Krishna Media bin.");
    const refreshed=await root.getItems();
    bin=refreshed.find(item=>item.name==="Creative Krishna Media");
    if(!bin)throw new Error("Bin creation was accepted, but the new bin could not be found.");
    return bin;
  }
  async function importOfficialDownloads(){
    if(!fs)throw new Error("UXP file storage is unavailable.");
    if(!destinationFolder||!mediaFolder)await restoreDestination();
    if(!mediaFolder)throw new Error("Choose the folder containing your Premiere project first.");
    const project=await premiere.Project.getActiveProject();
    if(!project||!project.path)throw new Error("Open and save your Premiere project first.");
    assertProjectFolder(project,destinationFolder);
    const selected=await fs.getFileForOpening({allowMultiple:true});
    if(!selected)return;
    const files=Array.isArray(selected)?selected:[selected];
    const paths=[];
    for(const source of files){
      const ext=("."+String(source.name).split(".").pop()).toLowerCase();
      if(!SAFE_EXTENSIONS.has(ext)){report("Skipped unsupported file: "+source.name,"warn");continue;}
      const copy=await source.copyTo(mediaFolder,{overwrite:false});
      paths.push(copy.nativePath);
    }
    if(!paths.length)throw new Error("No supported media files were selected.");
    const bin=await getOrCreateBin(project);
    const imported=await project.importFiles(paths,true,bin,false);
    if(imported===false)throw new Error("Files were copied, but Premiere did not import them. Import them manually from the Creative Krishna Media folder.");
    report("Copied and imported "+paths.length+" media file(s) into the Creative Krishna Media bin.","success");
  }
  async function downloadAndImport(){
    const button=byId("online-media-download");
    const raw=byId("online-media-url").value;
    const url=safeUrl(raw);
    const platform=platformFor(url.hostname);
    if(["YouTube","Spotify","Pinterest","Instagram","Facebook","TikTok"].includes(platform)){
      const message=platform+" page link detected. Page URLs are not downloaded or scraped. Paste a direct HTTPS media-file URL from a source that permits downloading, or use that platform's official export/download workflow for content you own.";
      report(message,"warn");
      return;
    }
    if(!destinationFolder||!mediaFolder)await restoreDestination();
    if(!destinationFolder||!mediaFolder)throw new Error("First choose the folder containing your Premiere project. The plugin will create Creative Krishna Media inside it.");
    if(!premiere||!premiere.Project)throw new Error("Premiere Pro API is unavailable.");
    button.disabled=true;button.textContent="Downloading…";
    try{
      const active=await premiere.Project.getActiveProject();
      if(!active||!active.path)throw new Error("Open and save your Premiere project before downloading online media.");
      assertProjectFolder(active,destinationFolder);
      const response=await fetch(url.href,{method:"GET",credentials:"omit",redirect:"follow"});
      if(!response.ok)throw new Error("Download server returned HTTP "+response.status+".");
      const contentType=(response.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
      const ext=extensionFrom(url,contentType);
      if(!ALLOWED.has(contentType)&&!((contentType==="application/octet-stream"||contentType==="application/force-download")&&ext))throw new Error("The URL did not return a supported direct media file. Detected content type: "+(contentType||"unknown")+".");
      const length=Number(response.headers.get("content-length")||0);
      const maxBytes=1024*1024*1024;
      if(length>maxBytes)throw new Error("File is larger than the 1 GB safety limit.");
      const data=await response.arrayBuffer();
      if(data.byteLength===0)throw new Error("The downloaded file is empty.");
      if(data.byteLength>maxBytes)throw new Error("File is larger than the 1 GB safety limit.");
      const disposition=response.headers.get("content-disposition")||"";
      const serverName=(disposition.match(/filename\*?=(?:UTF-8''|\")?([^;\"\n]+)/i)||[])[1];
      let urlName=url.pathname.split("/").pop()||"online-media";
      try{urlName=decodeURIComponent(urlName);}catch(_){}
      let decodedServerName=serverName;
      try{if(decodedServerName)decodedServerName=decodeURIComponent(decodedServerName.replace(/^\"|\"$/g,""));}catch(_){}
      let name=cleanName(decodedServerName||urlName);
      if(!ext||!SAFE_EXTENSIONS.has(ext))throw new Error("Could not identify a supported media extension.");
      if(!name.toLowerCase().endsWith(ext))name=name.replace(/\.[^.]+$/,"")+ext;
      const file=await mediaFolder.createFile(name,{overwrite:false});
      const formats=uxp.storage.formats;
      await file.write(data,{format:formats.binary});
      const project=await premiere.Project.getActiveProject();
      if(!project||!project.path)throw new Error("Open and save your Premiere project before importing online media.");
      const bin=await getOrCreateBin(project);
      const imported=await project.importFiles([file.nativePath],true,bin,false);
      if(imported===false)throw new Error("The file was saved, but Premiere did not import it. You can import it manually from: "+file.nativePath);
      report("Downloaded "+name+" and imported it into the Creative Krishna Media bin.","success");
      byId("online-media-url").value="";
    }catch(error){report(error.message||String(error),"error");}
    finally{button.disabled=false;button.textContent="Download + Import to Project Bin";}
  }
  function init(){
    const tab=document.querySelector('[data-feature="online-media"]');
    if(!tab)return;
    byId("online-media-choose-folder").addEventListener("click",()=>chooseDestination().catch(e=>report(e.message,"error")));
    byId("online-media-download").addEventListener("click",()=>downloadAndImport().catch(e=>report(e.message,"error")));
    byId("online-media-local-import").addEventListener("click",()=>importOfficialDownloads().catch(e=>report(e.message,"error")));
    byId("online-media-url").addEventListener("keydown",event=>{if(event.key==="Enter")downloadAndImport().catch(e=>report(e.message,"error"));});
    restoreDestination();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();