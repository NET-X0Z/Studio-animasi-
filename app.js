(() => {
"use strict";
const $=id=>document.getElementById(id), canvas=$("stage"),ctx=canvas.getContext("2d");
const BASE_W=960,BASE_H=540;
const uid=()=>Math.random().toString(36).slice(2,9);
const presets={person:{name:"Alex",color:"#e0a36b"},robot:{name:"Robo",color:"#8eabb9"},cat:{name:"Milo",color:"#d1a875"},dog:{name:"Buddy",color:"#bd956e"}};
const makeCharacter=(type="person",index=0)=>({id:uid(),name:presets[type].name+(index? " "+(index+1):""),type,color:presets[type].color,x:480+(index%3-1)*145,y:390,scale:1,expression:"happy"});
const makeScene=(name="Scene 01")=>{const c=makeCharacter("person");return {id:uid(),name,ratio:"16:9",background:"paper",characters:[c],frames:[{characters:[{...c}]}]};};
let project={name:"Untitled film",fps:12,scenes:[makeScene()]},sceneIndex=0,frameIndex=0,selectedId=null,selectedKind="scene",playing=false,timer=null,drag=null,grid=true,onion=true,toastTimer;
const scene=()=>project.scenes[sceneIndex],frame=()=>scene().frames[frameIndex],currentCharacters=()=>frame().characters;
const clone=v=>JSON.parse(JSON.stringify(v));
function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2100);}
function dimensions(ratio){return ratio==="9:16"?[540,960]:ratio==="1:1"?[720,720]:[960,540];}
function resizeCanvas(){const [w,h]=dimensions(scene().ratio);canvas.width=w;canvas.height=h;render();}
function fitPoint(x,y){return [x/BASE_W*canvas.width,y/BASE_H*canvas.height];}
function drawCharacter(c,alpha=1){const [sx,sy]=fitPoint(c.x,c.y),scale=c.scale*(canvas.width/BASE_W);ctx.save();ctx.globalAlpha=alpha;ctx.translate(sx,sy);ctx.scale(scale,scale);ctx.lineWidth=7;ctx.lineCap="round";ctx.lineJoin="round";const col=c.color;
 const line=(a,b)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();};
 ctx.strokeStyle="#303136";ctx.fillStyle=col;
 if(c.type==="person"){
  ctx.beginPath();ctx.arc(0,-118,27,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=17;line([0,-88],[0,-5]);line([0,-70],[-38,-30]);line([0,-70],[38,-30]);line([0,-5],[-27,54]);line([0,-5],[27,54]);
  ctx.fillStyle="#27282b";ctx.beginPath();ctx.arc(-9,-121,2.5,0,7);ctx.arc(9,-121,2.5,0,7);ctx.fill();
 }else if(c.type==="robot"){
  ctx.fillStyle=col;ctx.fillRect(-26,-146,52,46);ctx.strokeRect(-26,-146,52,46);ctx.fillStyle="#252629";ctx.fillRect(-15,-132,8,8);ctx.fillRect(7,-132,8,8);
  ctx.strokeStyle=col;ctx.lineWidth=14;line([0,-100],[0,-12]);line([0,-82],[-42,-53]);line([0,-82],[42,-53]);line([0,-12],[-27,54]);line([0,-12],[27,54]);ctx.fillRect(-8,-159,16,13);line([0,-159],[0,-170]);
 }else{
  ctx.fillStyle=col;ctx.strokeStyle="#303136";ctx.beginPath();ctx.ellipse(0,-120,32,26,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-24,-137);ctx.lineTo(-35,-170);ctx.lineTo(-7,-147);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(24,-137);ctx.lineTo(35,-170);ctx.lineTo(7,-147);ctx.fill();ctx.stroke();
  ctx.strokeStyle=col;ctx.lineWidth=13;line([0,-94],[0,-8]);line([0,-78],[-35,-49]);line([0,-78],[35,-49]);line([0,-8],[-24,48]);line([0,-8],[24,48]);
  ctx.fillStyle="#28292c";ctx.beginPath();ctx.arc(-10,-122,3,0,7);ctx.arc(10,-122,3,0,7);ctx.fill();
 }
 ctx.restore();
 if(c.id===selectedId){ctx.save();ctx.strokeStyle="#2878d0";ctx.lineWidth=1.5;ctx.setLineDash([5,4]);const [x,y]=fitPoint(c.x,c.y);ctx.beginPath();ctx.ellipse(x,y-60*(canvas.width/BASE_W),43*scale,100*scale,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
function draw(){const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);const bg=scene().background;ctx.fillStyle=bg==="sky"?"#b9d4df":bg==="night"?"#272d3c":bg==="white"?"#fff":"#eeeae2";ctx.fillRect(0,0,w,h);
 if(bg==="sky"){ctx.fillStyle="#e8d6a8";ctx.fillRect(0,h*.78,w,h*.22);ctx.fillStyle="#f1e1ae";ctx.beginPath();ctx.arc(w*.82,h*.17,34,0,7);ctx.fill();}
 if(bg==="night"){ctx.fillStyle="#e8e0bc";ctx.beginPath();ctx.arc(w*.82,h*.17,24,0,7);ctx.fill();}
 if(grid){ctx.save();ctx.strokeStyle=bg==="night"?"#ffffff12":"#55555514";ctx.lineWidth=1;for(let x=0;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}ctx.restore();}
 if(onion&&scene().frames.length>1){const prev=scene().frames[frameIndex-1];if(prev)prev.characters.forEach(c=>drawCharacter(c,.16));}
 currentCharacters().forEach(c=>drawCharacter(c,1));
}
function renderLists(){const sl=$("sceneList");sl.replaceChildren();project.scenes.forEach((s,i)=>{const b=document.createElement("button");b.className="scene-item"+(i===sceneIndex?" active":"");b.innerHTML='<span class="scene-index">'+String(i+1).padStart(2,"0")+'</span><span></span>';b.lastChild.textContent=s.name;b.onclick=()=>switchScene(i);sl.append(b);});
 const cl=$("characterList");cl.replaceChildren();currentCharacters().forEach(c=>{const b=document.createElement("button");b.className="character-item"+(c.id===selectedId?" active":"");const sw=document.createElement("i");sw.className="character-swatch";sw.style.setProperty("--swatch",c.color);const name=document.createElement("span");name.textContent=c.name;b.append(sw,name);b.onclick=()=>selectCharacter(c.id);cl.append(b);});}
function renderTimeline(){const root=$("timelineTracks");root.replaceChildren();scene().frames.forEach((f,i)=>{const b=document.createElement("button");b.className="frame-tile"+(i===frameIndex?" active":"");const preview=document.createElement("span");preview.className="frame-preview";const shape=document.createElement("i");shape.style.borderColor=f.characters[0]?.color||"#aaa";preview.append(shape);const label=document.createElement("span");label.textContent=String(i+1).padStart(3,"0");b.append(preview,label);b.onclick=()=>{stop();frameIndex=i;selectedKind="scene";render();};root.append(b);});}
function renderInspector(){const isChar=selectedKind==="character"&&currentCharacters().some(c=>c.id===selectedId);$("sceneInspector").hidden=isChar;$("characterInspector").hidden=!isChar;$("inspectorTitle").textContent=isChar?"Character properties":"Scene properties";if(isChar){const c=currentCharacters().find(x=>x.id===selectedId);$("characterName").value=c.name;$("characterType").value=c.type;$("characterColor").value=c.color;$("characterScale").value=c.scale;}else{$("sceneName").value=scene().name;$("background").value=scene().background;}}
function render(){draw();renderLists();renderTimeline();renderInspector();$("sceneLabel").textContent="SCENE "+String(sceneIndex+1).padStart(2,"0")+" · "+scene().name.toUpperCase();$("frameLabel").textContent="FRAME "+String(frameIndex+1).padStart(3,"0")+" / "+String(scene().frames.length).padStart(3,"0");$("duration").textContent=scene().frames.length+" frame"+(scene().frames.length===1?"":"s");$("timelineInfo").textContent="Frame "+(frameIndex+1)+" selected";}
function switchScene(i){stop();sceneIndex=i;frameIndex=0;selectedId=null;selectedKind="scene";$("ratioSelect").value=scene().ratio;resizeCanvas();}
function selectCharacter(id){selectedId=id;selectedKind="character";render();}
function syncFrameCharacters(){scene().frames.forEach(f=>{f.characters=f.characters.filter(c=>scene().characters.some(base=>base.id===c.id));});}
function addCharacter(type="person"){const c=makeCharacter(type,scene().characters.length);scene().characters.push(c);scene().frames.forEach(f=>f.characters.push(clone(c)));selectedId=c.id;selectedKind="character";render();toast(c.name+" added");}
function addFrame(duplicate=false){const f=duplicate?clone(frame()):clone(frame());if(!duplicate)f.characters.forEach((c,i)=>{c.x+=i%2?12:-12;c.y+=i%2?-4:4;});scene().frames.splice(frameIndex+1,0,f);frameIndex++;render();}
function stop(){playing=false;clearInterval(timer);$("play").textContent="▶";}
function play(){if(playing){stop();return;}playing=true;$("play").textContent="Ⅱ";const fps=Math.max(1,Math.min(30,+$("fps").value||12));timer=setInterval(()=>{frameIndex=(frameIndex+1)%scene().frames.length;render();},1000/fps);}
function updateCharacter(key,value){const c=currentCharacters().find(x=>x.id===selectedId);if(!c)return;c[key]=value;const base=scene().characters.find(x=>x.id===selectedId);if(base)base[key]=value;if(["name","type","color","scale"].includes(key)){scene().frames.forEach(f=>{const item=f.characters.find(x=>x.id===selectedId);if(item)item[key]=value;});}render();}
function pos(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];}
canvas.addEventListener("pointerdown",e=>{const [x,y]=pos(e);let best=null,dist=70*(canvas.width/BASE_W);for(const c of currentCharacters()){const [cx,cy]=fitPoint(c.x,c.y-55);const d=Math.hypot(x-cx,y-cy);if(d<dist){dist=d;best=c;}}if(best){stop();selectedId=best.id;selectedKind="character";drag={id:best.id,point:pos(e)};canvas.setPointerCapture(e.pointerId);render();}});
canvas.addEventListener("pointermove",e=>{if(!drag)return;const p=pos(e),c=currentCharacters().find(x=>x.id===drag.id);if(!c)return;const dx=(p[0]-drag.point[0])/canvas.width*BASE_W,dy=(p[1]-drag.point[1])/canvas.height*BASE_H;c.x=Math.max(35,Math.min(BASE_W-35,c.x+dx));c.y=Math.max(160,Math.min(BASE_H-8,c.y+dy));const base=scene().characters.find(x=>x.id===c.id);if(base){base.x=c.x;base.y=c.y;}drag.point=p;draw();});
canvas.addEventListener("pointerup",()=>{drag=null;renderInspector();renderLists();});canvas.addEventListener("pointercancel",()=>drag=null);
function switchMode(code){$("visualPanel").hidden=code;$("codePanel").hidden=!code;$("visualMode").classList.toggle("active",!code);$("codeMode").classList.toggle("active",code);}
const starter=`// Move every character from left to right.
// The script creates 24 animation frames.
const cast = api.characters;
api.repeat(24, (frameIndex) => {
  const t = frameIndex / 23;
  const pose = api.clone(cast);
  pose.forEach((character, i) => {
    character.x = 180 + t * 560 + i * 80;
    character.y = 390;
  });
  api.frame(pose);
});
`;
function runCode(){try{const generated=[];const api={characters:clone(frame().characters),clone,frame(chars){if(!Array.isArray(chars)||chars.length>30)throw Error("Data karakter tidak valid");generated.push({characters:clone(chars)});if(generated.length>300)throw Error("Maksimal 300 frame per skrip");},repeat(n,fn){for(let i=0;i<Math.max(0,Math.min(300,Math.floor(n)));i++)fn(i);}};new Function("api",'"use strict";\n'+$("code").value)(api);if(!generated.length)throw Error("Gunakan api.frame(characters) untuk membuat frame.");scene().frames=generated;frameIndex=0;render();switchMode(false);$("codeStatus").textContent="Script completed · "+generated.length+" frames";toast("Script rendered");}catch(e){$("codeStatus").textContent="Error: "+e.message;toast("Code error: "+e.message);}}
function save(){project.fps=+$("fps").value||12;localStorage.setItem("studio-animasi-project",JSON.stringify(project));$("saveState").textContent="Saved on device";toast("Project saved locally");}
function downloadJSON(){const blob=new Blob([JSON.stringify(project,null,2)],{type:"application/json"});downloadBlob(blob,"studio-animasi-project.json");}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function exportVideo(){if(!canvas.captureStream||!window.MediaRecorder){toast("Browser ini belum mendukung ekspor video");return;}stop();switchMode(false);const fps=Math.max(1,Math.min(30,+$("fps").value||12));const frames=clone(scene().frames),original=frameIndex,stream=canvas.captureStream(fps);let recorder;try{recorder=new MediaRecorder(stream,{mimeType:"video/webm"});}catch{try{recorder=new MediaRecorder(stream);}catch(e){toast("Perekam video tidak tersedia");return;}}
 const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onerror=()=>toast("Gagal merekam video");recorder.onstop=()=>{downloadBlob(new Blob(chunks,{type:recorder.mimeType||"video/webm"}),"studio-animasi.webm");stream.getTracks().forEach(t=>t.stop());frameIndex=original;render();toast("Video WebM selesai dibuat");};let i=0;render();recorder.start();const tick=()=>{frameIndex=i;render();i++;if(i<frames.length)setTimeout(tick,1000/fps);else setTimeout(()=>recorder.stop(),1000/fps);};tick();}
$("addScene").onclick=()=>{project.scenes.push(makeScene("Scene "+String(project.scenes.length+1).padStart(2,"0")));switchScene(project.scenes.length-1);};
$("addCharacter").onclick=()=>addCharacter("person");
$("addFrame").onclick=()=>addFrame(false);$("duplicateFrame").onclick=()=>addFrame(true);
$("deleteFrame").onclick=()=>{if(scene().frames.length===1){toast("Minimal satu frame");return;}scene().frames.splice(frameIndex,1);frameIndex=Math.max(0,frameIndex-1);render();};
$("play").onclick=play;$("firstFrame").onclick=()=>{stop();frameIndex=0;render();};$("lastFrame").onclick=()=>{stop();frameIndex=scene().frames.length-1;render();};
$("visualMode").onclick=()=>switchMode(false);$("codeMode").onclick=()=>switchMode(true);$("runCode").onclick=runCode;
$("code").value=starter;$("code").addEventListener("input",()=>{$("lineNumbers").textContent=Array.from({length:$("code").value.split("\n").length},(_,i)=>i+1).join("\n");});
$("ratioSelect").onchange=e=>{scene().ratio=e.target.value;resizeCanvas();};
$("gridToggle").onclick=()=>{grid=!grid;$("gridToggle").setAttribute("aria-pressed",String(grid));draw();};$("onionToggle").onclick=()=>{onion=!onion;$("onionToggle").setAttribute("aria-pressed",String(onion));draw();};
$("sceneName").onchange=e=>{scene().name=e.target.value||"Untitled scene";render();};$("background").onchange=e=>{scene().background=e.target.value;draw();};
$("characterName").onchange=e=>updateCharacter("name",e.target.value||"Character");$("characterType").onchange=e=>updateCharacter("type",e.target.value);$("characterColor").oninput=e=>updateCharacter("color",e.target.value);$("characterScale").oninput=e=>updateCharacter("scale",+e.target.value);
$("removeCharacter").onclick=()=>{if(!selectedId)return;scene().characters=scene().characters.filter(c=>c.id!==selectedId);scene().frames.forEach(f=>f.characters=f.characters.filter(c=>c.id!==selectedId));selectedId=null;selectedKind="scene";render();};
$("saveProject").onclick=save;$("exportVideo").onclick=exportVideo;$("newProject").onclick=()=>{if(!confirm("Buat proyek baru? Perubahan yang belum disimpan akan hilang."))return;project={name:"Untitled film",fps:12,scenes:[makeScene()]};sceneIndex=0;frameIndex=0;selectedId=null;selectedKind="scene";$("saveState").textContent="Unsaved";resizeCanvas();};
window.addEventListener("keydown",e=>{if(e.target.matches("input,textarea,select"))return;if(e.code==="Space"){e.preventDefault();play();}if(e.key.toLowerCase()==="g")$("gridToggle").click();if(e.key.toLowerCase()==="o")$("onionToggle").click();});
try{const saved=JSON.parse(localStorage.getItem("studio-animasi-project"));if(saved?.scenes?.length){project=saved;$("fps").value=saved.fps||12;}}catch{}
$("ratioSelect").value=scene().ratio;resizeCanvas();render();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();