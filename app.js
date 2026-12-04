(() => {
"use strict";
const $=id=>document.getElementById(id), canvas=$("stage"),ctx=canvas.getContext("2d");
const BASE_W=960,BASE_H=540;
const uid=()=>Math.random().toString(36).slice(2,9);
const presets={person:{name:"Alex",color:"#e0a36b",label:"Human"},robot:{name:"Robo",color:"#8eabb9",label:"Robot"},cat:{name:"Milo",color:"#d1a875",label:"Cat"},dog:{name:"Buddy",color:"#bd956e",label:"Dog"},fox:{name:"Foxy",color:"#d9874d",label:"Fox"},rabbit:{name:"Luna",color:"#c7b5ad",label:"Rabbit"},alien:{name:"Zeno",color:"#85ad91",label:"Alien"},knight:{name:"Arden",color:"#9ba4b1",label:"Knight"}};
const defaultRig=()=>({leftArm:-35,rightArm:35,leftLeg:-15,rightLeg:15,head:0});
const makeCharacter=(type="person",index=0)=>({id:uid(),name:presets[type].name+(index? " "+(index+1):""),type,color:presets[type].color,x:480+(index%3-1)*145,y:390,scale:1,expression:"happy",rig:defaultRig()});
const makeScene=(name="Scene 01")=>{const c=makeCharacter("person");return {id:uid(),name,ratio:"16:9",background:"paper",characters:[c],frames:[{characters:[{...c}]}]};};
let project={name:"Untitled film",fps:12,scenes:[makeScene()]},sceneIndex=0,frameIndex=0,selectedId=null,selectedKind="scene",playing=false,timer=null,drag=null,grid=true,onion=true,toastTimer;
const scene=()=>project.scenes[sceneIndex],frame=()=>scene().frames[frameIndex],currentCharacters=()=>frame().characters;
const clone=v=>JSON.parse(JSON.stringify(v));

let projectCollection=[],activeProjectId=null;
function persistProject(){if(!activeProjectId)return;const item=projectCollection.find(p=>p.id===activeProjectId);if(!item)return;item.data=clone(project);item.name=project.name;item.updatedAt=Date.now();localStorage.setItem("studio-animasi-projects",JSON.stringify(projectCollection));}
function loadProjectCollection(){try{projectCollection=JSON.parse(localStorage.getItem("studio-animasi-projects"))||[];}catch{projectCollection=[];}if(!Array.isArray(projectCollection))projectCollection=[];if(!projectCollection.length){try{const old=JSON.parse(localStorage.getItem("studio-animasi-project"));if(old?.scenes?.length)projectCollection.push({id:uid(),name:old.name||"Project Lama",data:old,createdAt:Date.now(),updatedAt:Date.now()});}catch{}if(!projectCollection.length){const first=clone(project);projectCollection.push({id:uid(),name:"Animasi Pertama",data:first,createdAt:Date.now(),updatedAt:Date.now()});}localStorage.setItem("studio-animasi-projects",JSON.stringify(projectCollection));}}
function showProjectHome(){stop();persistProject();$("editorShell").hidden=true;$("projectHome").hidden=false;renderProjectCards();}
function openProject(id){const item=projectCollection.find(p=>p.id===id);if(!item)return;activeProjectId=id;project=clone(item.data);project.name=item.name||project.name||"Untitled film";if(!project.scenes?.length)project.scenes=[makeScene()];sceneIndex=0;frameIndex=0;selectedId=null;selectedKind="scene";$("fps").value=project.fps||12;$("saveState").textContent="Saved on device";$("projectName").textContent=project.name;$("projectHome").hidden=true;$("editorShell").hidden=false;$("ratioSelect").value=scene().ratio;resizeCanvas();render();}
function createProject(){const name=prompt("Nama project animasi:","Project Baru");if(name===null)return;const clean=name.trim();if(!clean){toast("Nama project belum diisi");return;}const data={name:clean,fps:12,scenes:[makeScene()]};const item={id:uid(),name:clean,data,createdAt:Date.now(),updatedAt:Date.now()};projectCollection.unshift(item);localStorage.setItem("studio-animasi-projects",JSON.stringify(projectCollection));openProject(item.id);}
function renameProject(id){const item=projectCollection.find(p=>p.id===id);if(!item)return;const name=prompt("Ubah nama project:",item.name);if(name===null)return;const clean=name.trim();if(!clean){toast("Nama project tidak boleh kosong");return;}item.name=clean;item.data.name=clean;item.updatedAt=Date.now();localStorage.setItem("studio-animasi-projects",JSON.stringify(projectCollection));renderProjectCards();}
function deleteProject(id){const item=projectCollection.find(p=>p.id===id);if(!item)return;if(!confirm('Hapus project "'+item.name+'"? Tindakan ini tidak bisa dibatalkan.'))return;projectCollection=projectCollection.filter(p=>p.id!==id);localStorage.setItem("studio-animasi-projects",JSON.stringify(projectCollection));if(activeProjectId===id)activeProjectId=null;renderProjectCards();toast("Project dihapus");}
function renderProjectCards(){const grid=$("projectGrid");grid.replaceChildren();$("projectCount").textContent=projectCollection.length+" PROJECT"+(projectCollection.length===1?"":"S");$("emptyProjects").hidden=projectCollection.length!==0;projectCollection.forEach(item=>{const card=document.createElement("article");card.className="project-card";const preview=document.createElement("div");preview.className="project-preview";const cv=document.createElement("canvas");cv.width=480;cv.height=270;const c=cv.getContext("2d");const first=item.data?.scenes?.[0];c.fillStyle=first?.background==="night"?"#272d3c":first?.background==="sky"?"#b9d4df":first?.background==="white"?"#fff":"#eeeae2";c.fillRect(0,0,480,270);const character=first?.frames?.[0]?.characters?.[0];if(character){c.fillStyle=character.color||"#aaa";c.beginPath();c.arc(240,105,17,0,Math.PI*2);c.fill();c.strokeStyle=character.color||"#aaa";c.lineWidth=11;c.lineCap="round";c.beginPath();c.moveTo(240,123);c.lineTo(240,178);c.moveTo(240,140);c.lineTo(215,160);c.moveTo(240,140);c.lineTo(265,160);c.moveTo(240,178);c.lineTo(222,220);c.moveTo(240,178);c.lineTo(258,220);c.stroke();}else{const empty=document.createElement("span");empty.className="preview-empty";empty.textContent="NO PREVIEW";preview.append(empty);}preview.append(cv);const body=document.createElement("div");body.className="project-card-body";const title=document.createElement("div");title.className="project-card-title";title.textContent=item.name;const meta=document.createElement("div");meta.className="project-card-meta";const scenes=item.data?.scenes?.length||0;const frames=item.data?.scenes?.reduce((n,s)=>n+(s.frames?.length||0),0)||0;meta.textContent=scenes+" scene · "+frames+" frame";const actions=document.createElement("div");actions.className="project-card-actions";const edit=document.createElement("button");edit.className="btn primary";edit.textContent="Buka / Edit";edit.onclick=()=>openProject(item.id);const rename=document.createElement("button");rename.className="btn";rename.textContent="Ubah nama";rename.onclick=()=>renameProject(item.id);const del=document.createElement("button");del.className="btn delete-project";del.textContent="×";del.title="Hapus project";del.setAttribute("aria-label","Hapus project "+item.name);del.onclick=()=>deleteProject(item.id);actions.append(edit,rename,del);body.append(title,meta,actions);card.append(preview,body);grid.append(card);});}

function toast(s){const el=$("toast");el.textContent=s;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2100);}
function dimensions(ratio){return ratio==="9:16"?[540,960]:ratio==="1:1"?[720,720]:[960,540];}
function resizeCanvas(){const [w,h]=dimensions(scene().ratio);canvas.width=w;canvas.height=h;render();}
function fitPoint(x,y){return [x/BASE_W*canvas.width,y/BASE_H*canvas.height];}
function drawCharacter(c,alpha=1){
 const [sx,sy]=fitPoint(c.x,c.y),scale=c.scale*(canvas.width/BASE_W),rig={...defaultRig(),...(c.rig||{})};
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(sx,sy);ctx.scale(scale,scale);
 const col=c.color,dark="#303136",line=(a,b)=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();};
 const limb=(origin,length,angle,width)=>{ctx.lineWidth=width;const r=angle*Math.PI/180;line(origin,[origin[0]+Math.sin(r)*length,origin[1]+Math.cos(r)*length]);};
 ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=dark;ctx.fillStyle=col;
 ctx.strokeStyle=col;limb([0,-7],62,rig.leftLeg-180,13);limb([0,-7],62,rig.rightLeg+180,13);
 ctx.lineWidth=18;line([0,-92],[0,-8]);limb([0,-75],52,rig.leftArm-90,12);limb([0,-75],52,rig.rightArm+90,12);
 ctx.fillStyle=col;ctx.strokeStyle=dark;ctx.lineWidth=3;
 if(c.type==="robot"){ctx.fillRect(-27,-151,54,48);ctx.strokeRect(-27,-151,54,48);ctx.fillRect(-8,-164,16,13);ctx.strokeStyle=col;ctx.lineWidth=4;line([0,-164],[0,-174]);}
 else if(["cat","dog","fox","rabbit","alien"].includes(c.type)){
  ctx.beginPath();ctx.ellipse(0,-124,31,27,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();
  if(c.type==="rabbit"){ctx.ellipse(-15,-160,9,25,-.15,0,7);ctx.ellipse(15,-160,9,25,.15,0,7);}
  else if(c.type==="alien"){ctx.ellipse(0,-159,17,28,0,0,7);}
  else{ctx.moveTo(-23,-142);ctx.lineTo(-36,-174);ctx.lineTo(-5,-149);ctx.closePath();ctx.moveTo(23,-142);ctx.lineTo(36,-174);ctx.lineTo(5,-149);ctx.closePath();}
  ctx.fill();ctx.stroke();
 }else{ctx.beginPath();ctx.arc(0,-124,27,0,Math.PI*2);ctx.fill();ctx.stroke();}
 if(c.type==="knight"){ctx.fillStyle="#aeb5bf";ctx.fillRect(-31,-151,62,16);ctx.strokeRect(-31,-151,62,16);}
 ctx.fillStyle=c.type==="alien"?"#203a35":"#242528";
 if(c.type==="robot"){ctx.fillRect(-16,-135,9,9);ctx.fillRect(7,-135,9,9);}
 else{ctx.beginPath();ctx.ellipse(-10,-127,3,4,0,0,7);ctx.ellipse(10,-127,3,4,0,0,7);ctx.fill();}
 ctx.restore();
 if(c.id===selectedId){ctx.save();ctx.strokeStyle="#8caed8";ctx.lineWidth=1.5;ctx.setLineDash([5,4]);const [x,y]=fitPoint(c.x,c.y);ctx.beginPath();ctx.ellipse(x,y-60*(canvas.width/BASE_W),43*scale,100*scale,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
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
function renderInspector(){const isChar=selectedKind==="character"&&currentCharacters().some(c=>c.id===selectedId);$("sceneInspector").hidden=isChar;$("characterInspector").hidden=!isChar;$("inspectorTitle").textContent=isChar?"Character properties":"Scene properties";if(isChar){const c=currentCharacters().find(x=>x.id===selectedId),rig={...defaultRig(),...(c.rig||{})};$("characterName").value=c.name;$("characterType").value=c.type;$("characterColor").value=c.color;$("characterScale").value=c.scale;["leftArm","rightArm","leftLeg","rightLeg"].forEach(k=>$("rig"+k[0].toUpperCase()+k.slice(1)).value=rig[k]);}else{$("sceneName").value=scene().name;$("background").value=scene().background;}}
function render(){draw();renderLists();renderTimeline();renderInspector();persistProject();$("sceneLabel").textContent="SCENE "+String(sceneIndex+1).padStart(2,"0")+" · "+scene().name.toUpperCase();$("frameLabel").textContent="FRAME "+String(frameIndex+1).padStart(3,"0")+" / "+String(scene().frames.length).padStart(3,"0");$("duration").textContent=scene().frames.length+" frame"+(scene().frames.length===1?"":"s");$("timelineInfo").textContent="Frame "+(frameIndex+1)+" selected";}
function switchScene(i){stop();sceneIndex=i;frameIndex=0;selectedId=null;selectedKind="scene";$("ratioSelect").value=scene().ratio;resizeCanvas();}
function selectCharacter(id){selectedId=id;selectedKind="character";render();}
function syncFrameCharacters(){scene().frames.forEach(f=>{f.characters=f.characters.filter(c=>scene().characters.some(base=>base.id===c.id));});}
function addCharacter(type="person",template=null){const c=template?{...clone(template),id:uid(),x:480+(scene().characters.length%3-1)*145,y:390,rig:{...defaultRig(),...(template.rig||{})}}:makeCharacter(type,scene().characters.length);scene().characters.push(c);scene().frames.forEach(f=>f.characters.push(clone(c)));selectedId=c.id;selectedKind="character";closeLibrary();render();toast(c.name+" added to scene");}
function addFrame(duplicate=false){const f=duplicate?clone(frame()):clone(frame());if(!duplicate)f.characters.forEach((c,i)=>{c.x+=i%2?12:-12;c.y+=i%2?-4:4;});scene().frames.splice(frameIndex+1,0,f);frameIndex++;render();}
function stop(){playing=false;clearInterval(timer);$("play").textContent="▶";}
function play(){if(playing){stop();return;}playing=true;$("play").textContent="Ⅱ";const fps=Math.max(1,Math.min(30,+$("fps").value||12));timer=setInterval(()=>{frameIndex=(frameIndex+1)%scene().frames.length;render();},1000/fps);}
function updateCharacter(key,value){const c=currentCharacters().find(x=>x.id===selectedId);if(!c)return;c[key]=value;const base=scene().characters.find(x=>x.id===selectedId);if(base)base[key]=value;if(["name","type","color","scale"].includes(key)){scene().frames.forEach(f=>{const item=f.characters.find(x=>x.id===selectedId);if(item)item[key]=value;});}render();}
function updateRig(key,value){const c=currentCharacters().find(x=>x.id===selectedId);if(!c)return;c.rig={...defaultRig(),...(c.rig||{}),[key]:value};draw();persistProject();}
let savedCharacterLibrary=[];
function loadCharacterLibrary(){try{savedCharacterLibrary=JSON.parse(localStorage.getItem("studio-animasi-character-library"))||[];}catch{savedCharacterLibrary=[];}if(!Array.isArray(savedCharacterLibrary))savedCharacterLibrary=[];}
function saveCharacterToLibrary(){const c=currentCharacters().find(x=>x.id===selectedId);if(!c)return;const item={name:c.name,type:c.type,color:c.color,scale:c.scale,rig:{...defaultRig(),...(c.rig||{})}};const idx=savedCharacterLibrary.findIndex(x=>x.name===item.name&&x.type===item.type);if(idx>=0)savedCharacterLibrary[idx]=item;else savedCharacterLibrary.push(item);localStorage.setItem("studio-animasi-character-library",JSON.stringify(savedCharacterLibrary));toast("Karakter disimpan ke Library");}
function closeLibrary(){$("characterLibrary").hidden=true;}
function openLibrary(){loadCharacterLibrary();const root=$("libraryGrid");root.replaceChildren();const all=Object.entries(presets).map(([type,p])=>({name:p.name,type,color:p.color,scale:1,rig:defaultRig(),label:p.label})).concat(savedCharacterLibrary.map(x=>({...x,saved:true,label:"Saved character"})));$("savedLibraryCount").textContent=savedCharacterLibrary.length+" SAVED";all.forEach(item=>{const b=document.createElement("button");b.className="library-item";const art=document.createElement("div");art.className="library-art";const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 80 90");const head=document.createElementNS("http://www.w3.org/2000/svg","circle");head.setAttribute("cx","40");head.setAttribute("cy","22");head.setAttribute("r",item.type==="robot"?"16":"14");head.setAttribute("fill",item.color);head.setAttribute("stroke","#242528");head.setAttribute("stroke-width","2");svg.append(head);const body=document.createElementNS("http://www.w3.org/2000/svg","path");body.setAttribute("d","M40 38 L40 64 M40 44 L24 58 M40 44 L56 58 M40 64 L28 84 M40 64 L52 84");body.setAttribute("stroke",item.color);body.setAttribute("stroke-width","8");body.setAttribute("stroke-linecap","round");body.setAttribute("fill","none");svg.append(body);art.append(svg);const title=document.createElement("strong");title.textContent=item.name;const sub=document.createElement("small");sub.textContent=item.label||"Saved character";b.append(art,title,sub);b.onclick=()=>addCharacter(item.type,item);root.append(b);});$("characterLibrary").hidden=false;}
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
function save(){project.fps=+$("fps").value||12;localStorage.setItem("studio-animasi-project",JSON.stringify(project));persistProject();$("saveState").textContent="Saved on device";toast("Project saved locally");}
function downloadJSON(){const blob=new Blob([JSON.stringify(project,null,2)],{type:"application/json"});downloadBlob(blob,"studio-animasi-project.json");}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function exportVideo(){if(!canvas.captureStream||!window.MediaRecorder){toast("Browser ini belum mendukung ekspor video");return;}stop();switchMode(false);const fps=Math.max(1,Math.min(30,+$("fps").value||12));const frames=clone(scene().frames),original=frameIndex,stream=canvas.captureStream(fps);let recorder;try{recorder=new MediaRecorder(stream,{mimeType:"video/webm"});}catch{try{recorder=new MediaRecorder(stream);}catch(e){toast("Perekam video tidak tersedia");return;}}
 const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onerror=()=>toast("Gagal merekam video");recorder.onstop=()=>{downloadBlob(new Blob(chunks,{type:recorder.mimeType||"video/webm"}),"studio-animasi.webm");stream.getTracks().forEach(t=>t.stop());frameIndex=original;render();toast("Video WebM selesai dibuat");};let i=0;render();recorder.start();const tick=()=>{frameIndex=i;render();i++;if(i<frames.length)setTimeout(tick,1000/fps);else setTimeout(()=>recorder.stop(),1000/fps);};tick();}
$("addScene").onclick=()=>{project.scenes.push(makeScene("Scene "+String(project.scenes.length+1).padStart(2,"0")));switchScene(project.scenes.length-1);};
$("addCharacter").onclick=openLibrary;
$("closeLibrary").onclick=closeLibrary;$("cancelLibrary").onclick=closeLibrary;$("characterLibrary").addEventListener("click",e=>{if(e.target===$("characterLibrary"))closeLibrary();});
$("saveCharacterLibrary").onclick=saveCharacterToLibrary;
["leftArm","rightArm","leftLeg","rightLeg"].forEach(k=>$("rig"+k[0].toUpperCase()+k.slice(1)).oninput=e=>updateRig(k,+e.target.value));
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
$("saveProject").onclick=save;$("exportVideo").onclick=exportVideo;
$("newProject").onclick=()=>showProjectHome();
window.addEventListener("keydown",e=>{if(e.target.matches("input,textarea,select"))return;if(e.code==="Space"&&!$("editorShell").hidden){e.preventDefault();play();}if(e.key.toLowerCase()==="g"&&!$("editorShell").hidden)$("gridToggle").click();if(e.key.toLowerCase()==="o"&&!$("editorShell").hidden)$("onionToggle").click();});
loadProjectCollection();loadCharacterLibrary();
$("createProject").onclick=createProject;$("emptyCreate").onclick=createProject;
showProjectHome();
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();