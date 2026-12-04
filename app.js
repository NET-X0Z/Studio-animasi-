const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const $ = id => document.getElementById(id);
const W = 960, H = 540;
const basePose = () => ({
  head:[480,145], neck:[480,198], shoulder:[480,215], hip:[480,340],
  elbowL:[420,275], handL:[385,330], elbowR:[540,275], handR:[575,330],
  kneeL:[445,425], footL:[425,495], kneeR:[515,425], footR:[535,495]
});
const joints = ["head","neck","shoulder","hip","elbowL","handL","elbowR","handR","kneeL","footL","kneeR","footR"];
const bones = [["head","neck"],["neck","shoulder"],["shoulder","elbowL"],["elbowL","handL"],["shoulder","elbowR"],["elbowR","handR"],["shoulder","hip"],["hip","kneeL"],["kneeL","footL"],["hip","kneeR"],["kneeR","footR"]];
let frames = [basePose()], current = 0, playing = false, playTimer = null, dragKey = null, toastTimer = null;
let showGrid = true, showOnion = true, mode = "visual";
const starterCode = `// Contoh: animasi lambaian tangan
// api.pose() membuat pose dasar, lalu ubah posisi sendi.
// api.frame(pose) menambahkan satu frame ke timeline.

const standing = api.pose();

for (let i = 0; i < 8; i++) {
  const pose = api.pose(standing);
  const angle = Math.sin((i / 7) * Math.PI * 2) * 42;
  pose.elbowR = [540, 205];
  pose.handR = [555 + angle, 125 - Math.abs(angle) * 0.25];
  api.frame(pose);
}
`;
function notify(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}
function clonePose(p) { return JSON.parse(JSON.stringify(p)); }
function drawPose(p, alpha = 1, color = "#222326", controls = true) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const [a,b] of bones) {
    ctx.beginPath(); ctx.moveTo(...p[a]); ctx.lineTo(...p[b]); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(...p.head, 29, 0, Math.PI * 2); ctx.stroke();
  if (controls) {
    for (const key of joints) {
      const [x,y] = p[key]; ctx.beginPath(); ctx.arc(x,y,5.5,0,Math.PI*2);
      ctx.fillStyle = key === "head" ? "#4b4d52" : "#8b8d91"; ctx.fill();
      ctx.strokeStyle = "#f0f0ed"; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  ctx.restore();
}
function render() {
  ctx.clearRect(0,0,W,H); ctx.fillStyle = "#f0f0ed"; ctx.fillRect(0,0,W,H);
  if (showGrid) {
    ctx.save(); ctx.strokeStyle = "#d9d9d4"; ctx.lineWidth = 1;
    for (let x=0; x<=W; x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for (let y=0; y<=H; y+=40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    ctx.restore();
  }
  ctx.save(); ctx.strokeStyle = "#c5c6c1"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0,500); ctx.lineTo(W,500); ctx.stroke(); ctx.restore();
  if (showOnion && frames.length > 1) {
    if (current > 0) drawPose(frames[current-1], .16, "#8b8d91", false);
    if (current < frames.length-1) drawPose(frames[current+1], .12, "#8b8d91", false);
  }
  drawPose(frames[current]);
  $("frameCount").textContent = frames.length + (frames.length === 1 ? " frame" : " frames");
  $("stageStatus").textContent = "FRAME " + String(current+1).padStart(3,"0") + " / " + String(frames.length).padStart(3,"0");
  $("timelineLabel").textContent = "Frame " + (current+1) + " selected";
  renderTimeline();
}
function renderTimeline() {
  const el = $("timeline"); el.replaceChildren();
  frames.forEach((_,i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "frame-card" + (i === current ? " active" : "");
    b.textContent = String(i+1).padStart(3,"0"); b.setAttribute("aria-label","Frame "+(i+1));
    b.addEventListener("click", () => { stop(); current=i; render(); });
    el.appendChild(b);
  });
}
function addFrame(duplicate = false) {
  const next = clonePose(frames[current]);
  if (!duplicate) {
    next.handL[1] -= 8; next.handR[1] += 8;
    next.kneeL[1] += 3; next.kneeR[1] -= 3;
  }
  frames.splice(current+1,0,next); current++; render();
}
function stop() { playing=false; clearInterval(playTimer); $("playBtn").textContent="▶"; }
function play() {
  if (playing) { stop(); return; }
  if (!frames.length) return;
  playing=true; $("playBtn").textContent="Ⅱ";
  const fps=Math.max(1,Math.min(30,Number($("fpsInput").value)||12));
  playTimer=setInterval(()=>{current=(current+1)%frames.length;render();},1000/fps);
}
function pointerPos(e) {
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];
}
canvas.addEventListener("pointerdown",e=>{
  if (mode !== "visual") return;
  if (playing) stop();
  const [x,y]=pointerPos(e); let best=null,dist=19;
  for (const key of joints) { const [px,py]=frames[current][key]; const d=Math.hypot(x-px,y-py); if(d<dist){dist=d;best=key;} }
  if(best){dragKey=best;canvas.setPointerCapture(e.pointerId);}
});
canvas.addEventListener("pointermove",e=>{
  if(!dragKey)return;
  frames[current][dragKey]=pointerPos(e); render();
});
canvas.addEventListener("pointerup",()=>dragKey=null);
canvas.addEventListener("pointercancel",()=>dragKey=null);
function setMode(next) {
  mode=next; const visual=next==="visual";
  $("visualWorkspace").hidden=!visual; $("codeWorkspace").hidden=visual;
  $("visualModeBtn").classList.toggle("active",visual);
  $("codeModeBtn").classList.toggle("active",!visual);
  $("visualModeBtn").setAttribute("aria-selected",String(visual));
  $("codeModeBtn").setAttribute("aria-selected",String(!visual));
}
function updateGutter() {
  const lines=$("codeEditor").value.split("\n").length;
  $("codeGutter").textContent=Array.from({length:lines},(_,i)=>i+1).join("\n");
}
function createCodeAPI() {
  const generated=[];
  return {
    pose(source) {
      if (source == null) return basePose();
      const result=clonePose(source);
      for (const key of joints) if (!Array.isArray(result[key]) || result[key].length!==2) throw new Error("Pose tidak valid pada sendi: "+key);
      return result;
    },
    frame(pose) {
      if (generated.length>=240) throw new Error("Maksimal 240 frame per skrip.");
      const safe=this.pose(pose); generated.push(safe);
    },
    repeat(count, callback) {
      const n=Math.max(0,Math.min(120,Math.floor(Number(count)||0)));
      for(let i=0;i<n;i++) callback(i);
    },
    base: basePose()
  };
}
function runScript() {
  stop();
  try {
    const api=createCodeAPI();
    const source=$("codeEditor").value;
    const execute=new Function("api", '"use strict";\n'+source);
    execute(api);
    if(!api || !Array.isArray(api.base)) throw new Error("API tidak tersedia.");
    // The script writes frames through api.frame(); reject empty output.
    const generated=window.__studioGeneratedFrames;
    // API is wrapped below so scripts cannot replace the editor's current frames accidentally.
    if(!window.__lastGeneratedFrames || !window.__lastGeneratedFrames.length) throw new Error("Skrip belum menghasilkan frame. Panggil api.frame(pose).");
    frames=window.__lastGeneratedFrames.map(clonePose); current=0;
    $("codeMessage").textContent="Script completed · "+frames.length+" frames";
    render(); setMode("visual"); notify("Animasi berhasil dibuat dari kode");
  } catch(err) {
    $("codeMessage").textContent="Error: "+err.message;
    notify("Kode belum berhasil: "+err.message);
  } finally {
    window.__lastGeneratedFrames=null;
  }
}
function runScriptSafe() {
  try {
    const generated=[];
    const api=createCodeAPI();
    const originalFrame=api.frame.bind(api);
    api.frame=(pose)=>{ originalFrame(pose); generated.push(clonePose(pose)); };
    const source=$("codeEditor").value;
    new Function("api", '"use strict";\n'+source)(api);
    if(!generated.length) throw new Error("Skrip belum menghasilkan frame. Panggil api.frame(pose).");
    frames=generated; current=0; $("codeMessage").textContent="Script completed · "+frames.length+" frames";
    render(); setMode("visual"); notify("Animasi berhasil dibuat dari kode");
  } catch(err) {
    $("codeMessage").textContent="Error: "+err.message; notify("Kode error: "+err.message);
  }
}
function saveProject() {
  const data={version:2,frames,fps:Number($("fpsInput").value)||12,code:$("codeEditor").value};
  localStorage.setItem("studio-animasi-project",JSON.stringify(data));
  $("saveState").textContent="Saved locally"; notify("Project saved on this device");
}
function downloadJSON() {
  const data={version:2,frames,fps:Number($("fpsInput").value)||12,code:$("codeEditor").value};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="studio-animasi-project.json";a.click();URL.revokeObjectURL(url);
}
$("visualModeBtn").onclick=()=>setMode("visual");
$("codeModeBtn").onclick=()=>setMode("code");
$("runCodeBtn").onclick=runScriptSafe;
$("codeEditor").value=starterCode; $("codeEditor").addEventListener("input",updateGutter); updateGutter();
$("addFrameBtn").onclick=()=>addFrame(false);
$("duplicateFrameBtn").onclick=()=>addFrame(true);
$("deleteFrameBtn").onclick=()=>{if(frames.length<=1){notify("Minimal harus ada satu frame");return;}frames.splice(current,1);current=Math.max(0,current-1);render();};
$("resetPoseBtn").onclick=()=>{frames[current]=basePose();render();notify("Pose reset");};
$("playBtn").onclick=play;
$("firstFrameBtn").onclick=()=>{stop();current=0;render();};
$("lastFrameBtn").onclick=()=>{stop();current=frames.length-1;render();};
$("onionToggle").onclick=()=>{showOnion=!showOnion;$("onionToggle").setAttribute("aria-pressed",String(showOnion));$("onionCheck").checked=showOnion;render();};
$("gridToggle").onclick=()=>{showGrid=!showGrid;$("gridToggle").setAttribute("aria-pressed",String(showGrid));$("gridCheck").checked=showGrid;render();};
$("onionCheck").onchange=e=>{showOnion=e.target.checked;$("onionToggle").setAttribute("aria-pressed",String(showOnion));render();};
$("gridCheck").onchange=e=>{showGrid=e.target.checked;$("gridToggle").setAttribute("aria-pressed",String(showGrid));render();};
$("saveBtn").onclick=saveProject;
$("downloadProjectBtn").onclick=downloadJSON;
$("loadBtn").onclick=()=>$("fileInput").click();
$("fileInput").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    if(!Array.isArray(data.frames)||!data.frames.length||data.frames.length>240)throw Error("Format frame tidak valid");
    data.frames.forEach(p=>joints.forEach(k=>{if(!Array.isArray(p[k])||p[k].length!==2||!p[k].every(Number.isFinite))throw Error("Data pose tidak valid");}));
    frames=data.frames.map(clonePose);current=0;$("fpsInput").value=data.fps||12;
    if(typeof data.code==="string")$("codeEditor").value=data.code;
    updateGutter();render();notify("Project imported");
  }catch(err){notify("Import gagal: "+err.message);}
  e.target.value="";
};
$("newProjectBtn").onclick=()=>{
  if(!confirm("Start a new project? Unsaved changes will be lost."))return;
  stop();frames=[basePose()];current=0;$("codeEditor").value=starterCode;updateGutter();render();notify("New project created");
};
$("exportBtn").onclick=()=>{
  if(!window.MediaRecorder||!canvas.captureStream){notify("Video export is not supported in this browser");return;}
  stop();setMode("visual");
  const fps=Math.max(1,Math.min(30,Number($("fpsInput").value)||12));
  const stream=canvas.captureStream(fps);let recorder;
  try{recorder=new MediaRecorder(stream,{mimeType:"video/webm"});}catch{recorder=new MediaRecorder(stream);}
  const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  recorder.onstop=()=>{
    const blob=new Blob(chunks,{type:"video/webm"}),url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="studio-animasi.webm";a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);stream.getTracks().forEach(t=>t.stop());notify("Video exported");
  };
  recorder.start();let i=0;
  const timer=setInterval(()=>{current=(current+1)%frames.length;render();if(++i>=frames.length*2){clearInterval(timer);recorder.stop();}},1000/fps);
};
$("codeEditor").addEventListener("keydown",e=>{
  if(e.key==="Tab"){e.preventDefault();const el=e.target,start=el.selectionStart,end=el.selectionEnd;el.setRangeText("  ",start,end,"end");updateGutter();}
});
window.addEventListener("keydown",e=>{
  if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return;
  if(e.key.toLowerCase()==="o")$("onionToggle").click();
  if(e.key.toLowerCase()==="g")$("gridToggle").click();
  if(e.code==="Space"){e.preventDefault();play();}
});
try {
  const saved=JSON.parse(localStorage.getItem("studio-animasi-project"));
  if(saved?.frames?.length){frames=saved.frames;$("fpsInput").value=saved.fps||12;if(typeof saved.code==="string")$("codeEditor").value=saved.code;updateGutter();}
} catch {}
render();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
