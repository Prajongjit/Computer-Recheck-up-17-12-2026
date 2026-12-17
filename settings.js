/* settings.js - แผงตั้งค่า + นาฬิกาสด (แยกจากโค้ดหลัก)
   วางไฟล์นี้ไว้โฟลเดอร์เดียวกับ index.html และมี <script src="settings.js"></script> ท้าย body
   ทำงานโดยตั้งค่า CSS variables บน <html> และเก็บค่าใน localStorage (ไม่แตะข้อมูลคอมพิวเตอร์) */
(function (root) {
"use strict";
var KEY = "computer_manager_settings_v1";

/* ---------- ค่าพื้นฐาน ---------- */
var BASE_LIGHT = {primary:"#1d4ed8",nav:"#1d4ed8",bg:"#f4f6f9",card:"#ffffff",text:"#1f2937",head:"#1f2937",thBg:"#eef2f7",thFg:"#1f2937",alt:"#f8fafc",line:"#e5e7eb"};
var BASE_DARK  = {primary:"#60a5fa",nav:"#1e3a8a",bg:"#0f172a",card:"#1e293b",text:"#e5e7eb",head:"#e5e7eb",thBg:"#273449",thFg:"#e5e7eb",alt:"#192437",line:"#334155"};
var COLOR_KEYS = Object.keys(BASE_LIGHT);
var GLOBAL_COLORS = [["primary","สีหลัก"],["nav","สีแถบเมนู"],["bg","สีพื้นหลัง"],["card","สีการ์ด"],["text","สีตัวอักษร"],["head","สีตัวอักษรหัวข้อ"]];
var TBL_COLORS = [["fg","สีตัวอักษร","--tbl-fg"],["thBg","สีพื้นหัวตาราง","--th-bg"],["thFg","สีตัวอักษรหัวตาราง","--th-fg"],["alt","สีแถวสลับ","--row-alt"],["line","สีเส้น","--tbl-line"]];
var TABLES = [["sum","สรุปผลรวม"],["dept","สรุปตามแผนก"],["machines","รายการเครื่อง"],["users","รายชื่อผู้ใช้งาน"]];
var VIEWS = {
  modern :{n:"Modern", r:12,sh:"0 1px 3px rgba(0,0,0,.12)", g:14,py:9, px:12,vl:0},
  soft   :{n:"Soft",   r:20,sh:"0 8px 24px rgba(0,0,0,.12)",g:18,py:11,px:14,vl:0},
  flat   :{n:"Flat",   r:4, sh:"none",                      g:12,py:9, px:12,vl:0},
  compact:{n:"Compact",r:6, sh:"none",                      g:8, py:4, px:8, vl:0},
  grid   :{n:"Grid",   r:0, sh:"none",                      g:12,py:8, px:10,vl:1}
};
var FONTS = ["Sarabun","IBM Plex Sans Thai","Noto Sans Thai","Tahoma","Segoe UI","Calibri","Cambria","TH Sarabun New","Angsana New","Arial","Georgia","Consolas"];

function mixHex(a,b,t){var x=rgb(a),y=rgb(b);return hex([0,1,2].map(function(i){return x[i]+(y[i]-x[i])*t;}));}
function rgb(h){return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];}
function hex(a){return "#"+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?"0":"")+v.toString(16);}).join("");}
function lum(h){var c=rgb(h).map(function(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
function isHex(v){return typeof v==="string"&&/^#[0-9a-fA-F]{6}$/.test(v);}
function cleanFont(s){return String(s==null?"":s).replace(/[^A-Za-z0-9 \-_\u0E00-\u0E7F]/g,"").replace(/\s+/g," ").trim().slice(0,60);}
function num(v,lo,hi,def){v=parseFloat(v);return isFinite(v)?Math.max(lo,Math.min(hi,v)):def;}

/* ---------- เทมเพลตธีม 10 แบบ ---------- */
function T(id,name,view,font,L,extra){return {id:id,name:name,view:view,font:font,light:L,extra:extra||{}};}
function L(primary,nav,bg,card,text,head,thBg,thFg,alt,line){return {primary:primary,nav:nav,bg:bg,card:card,text:text,head:head,thBg:thBg,thFg:thFg,alt:alt,line:line};}
var TEMPLATES = [
  T("classic","Classic","modern","Sarabun",L("#1d4ed8","#1d4ed8","#f4f6f9","#ffffff","#1f2937","#1f2937","#eef2f7","#1f2937","#f8fafc","#e5e7eb")),
  T("ocean","Ocean","soft","Sarabun",L("#0e7490","#155e75","#ecfeff","#ffffff","#164e63","#155e75","#cffafe","#164e63","#f0fdff","#a5f3fc")),
  T("forest","Forest","modern","Sarabun",L("#15803d","#166534","#f0fdf4","#ffffff","#14532d","#166534","#dcfce7","#14532d","#f7fef9","#bbf7d0")),
  T("sunset","Sunset","soft","Sarabun",L("#ea580c","#c2410c","#fff7ed","#ffffff","#431407","#9a3412","#fed7aa","#431407","#fffaf5","#fdba74")),
  T("rose","Rose","soft","Sarabun",L("#e11d48","#be123c","#fff1f2","#ffffff","#4c0519","#9f1239","#fecdd3","#4c0519","#fff7f8","#fda4af")),
  T("excel","Excel Sheet","grid","Calibri",L("#217346","#217346","#ffffff","#ffffff","#000000","#217346","#d9d9d9","#000000","#ffffff","#bfbfbf"),{size:11,tblFs:11}),
  T("word","Word Document","flat","Cambria",L("#2b579a","#2b579a","#e5e5e5","#ffffff","#222222","#2b579a","#2b579a","#ffffff","#f3f6fb","#c8d1e0"),{size:11}),
  T("midnight","Midnight","modern","Sarabun",L("#4f46e5","#3730a3","#f5f5ff","#ffffff","#1e1b4b","#3730a3","#e0e7ff","#1e1b4b","#f5f7ff","#c7d2fe"),
     {dark:{primary:"#818cf8",nav:"#1e1b4b",bg:"#0b1020",card:"#151b2e",text:"#e2e8f0",head:"#a5b4fc",thBg:"#1f2745",thFg:"#c7d2fe",alt:"#111830",line:"#2a3358"},forceDark:true}),
  T("slate","Mono Slate","flat","Sarabun",L("#334155","#1e293b","#f1f5f9","#ffffff","#0f172a","#0f172a","#e2e8f0","#0f172a","#f8fafc","#cbd5e1")),
  T("data","Compact Data","compact","Tahoma",L("#2563eb","#1e3a8a","#f8fafc","#ffffff","#111827","#111827","#e5e7eb","#111827","#f3f4f6","#d1d5db"),{size:10,tblFs:10})
];
function deriveDark(l){return {primary:mixHex(l.primary,"#ffffff",0.35),nav:mixHex(l.primary,"#000000",0.55),bg:"#0f172a",card:"#1e293b",text:"#e5e7eb",head:"#e5e7eb",thBg:"#273449",thFg:"#e5e7eb",alt:"#192437",line:"#334155"};}

/* ---------- โครงสร้างค่าตั้งค่า ---------- */
function defaults(){
  return {mode:"system",view:"modern",template:"classic",autoDark:false,
    colors:{light:Object.assign({},BASE_LIGHT),dark:Object.assign({},BASE_DARK)},
    font:{family:"Sarabun",size:11,h:12,stat:27},
    icon:{mode:"multi",color:"#1d4ed8",size:44,shape:"rounded"},
    tbl:{all:{},per:{}},
    clock:{show:true,sec:true,h24:true},
    gfonts:[],files:[],mine:[]};
}
function sanitizeTbl(o){
  var out={};if(!o||typeof o!=="object")return out;
  if(isFinite(parseFloat(o.fs)))out.fs=num(o.fs,6,24,11);
  if(isFinite(parseFloat(o.pad)))out.pad=num(o.pad,0,30,8);
  if(o.vlines===0||o.vlines===1)out.vlines=o.vlines;
  if(o.hlines===0||o.hlines===1)out.hlines=o.hlines;
  if(isFinite(parseFloat(o.lw)))out.lw=num(o.lw,0.5,5,1);
  TBL_COLORS.forEach(function(f){var src=o[f[0]];if(!src||typeof src!=="object")return;
    ["light","dark"].forEach(function(m){if(isHex(src[m])){out[f[0]]=out[f[0]]||{};out[f[0]][m]=src[m];}});});
  return out;
}
function sanitize(o,depth){
  var s=defaults();if(!o||typeof o!=="object")return s;
  if(["system","dark","light"].indexOf(o.mode)>=0)s.mode=o.mode;
  if(typeof o.view==="string"&&VIEWS.hasOwnProperty(o.view))s.view=o.view;
  s.template=(typeof o.template==="string"&&/^[\w-]{0,40}$/.test(o.template))?o.template:"";
  s.autoDark=o.autoDark===true;
  ["light","dark"].forEach(function(m){COLOR_KEYS.forEach(function(k){var v=o.colors&&o.colors[m]&&o.colors[m][k];if(isHex(v))s.colors[m][k]=v;});});
  if(o.font&&typeof o.font==="object"){var f=cleanFont(o.font.family);if(f)s.font.family=f;
    s.font.size=num(o.font.size,8,20,11);s.font.h=num(o.font.h,8,30,12);s.font.stat=num(o.font.stat,12,60,27);}
  if(o.icon&&typeof o.icon==="object"){
    if(o.icon.mode==="mono"||o.icon.mode==="multi")s.icon.mode=o.icon.mode;
    if(isHex(o.icon.color))s.icon.color=o.icon.color;
    s.icon.size=num(o.icon.size,24,80,44);
    if(["rounded","circle","square"].indexOf(o.icon.shape)>=0)s.icon.shape=o.icon.shape;}
  if(o.tbl&&typeof o.tbl==="object"){
    s.tbl.all=sanitizeTbl(o.tbl.all);
    TABLES.forEach(function(t){if(o.tbl.per&&o.tbl.per[t[0]])s.tbl.per[t[0]]=sanitizeTbl(o.tbl.per[t[0]]);});}
  if(o.clock&&typeof o.clock==="object"){s.clock.show=o.clock.show!==false;s.clock.sec=o.clock.sec!==false;s.clock.h24=o.clock.h24!==false;}
  if(Array.isArray(o.gfonts))s.gfonts=o.gfonts.filter(function(n){return typeof n==="string"&&/^[A-Za-z0-9 ]{1,60}$/.test(n);}).slice(0,10);
  if(Array.isArray(o.files))s.files=o.files.filter(function(f){return f&&typeof f.name==="string"&&cleanFont(f.name)&&typeof f.data==="string"&&/^data:[\w\/.+\-]+;base64,[A-Za-z0-9+\/=]+$/.test(f.data);}).slice(0,5).map(function(f){return {name:cleanFont(f.name),data:f.data};});
  if(!depth&&Array.isArray(o.mine))s.mine=o.mine.filter(function(m){return m&&typeof m.name==="string"&&m.snap&&typeof m.snap==="object";}).slice(0,20).map(function(m){
    var sn=sanitize(m.snap,1);return {name:String(m.name).slice(0,40),snap:{view:sn.view,colors:sn.colors,font:sn.font,icon:sn.icon,tbl:sn.tbl}};});
  return s;
}

/* ---------- คำนวณตัวแปร CSS (ฟังก์ชันล้วน ทดสอบได้) ---------- */
function effMode(S,sysDark){return S.mode==="system"?(sysDark?"dark":"light"):S.mode;}
function palette(S,m){return Object.assign({},m==="dark"?BASE_DARK:BASE_LIGHT,S.colors[m]);}
function computeVars(S,m){
  var c=palette(S,m),v=VIEWS[S.view]||VIEWS.modern,d={};
  d["--bg"]=c.bg;d["--card"]=c.card;d["--text"]=c.text;d["--primary"]=c.primary;
  d["--primary-d"]=m==="dark"?mixHex(c.primary,"#ffffff",0.25):mixHex(c.primary,"#000000",0.2);
  d["--nav"]=c.nav;d["--nav-fg"]=lum(c.nav)>0.5?"#111827":"#ffffff";
  d["--head-text"]=c.head;d["--head"]=mixHex(c.card,c.text,0.07);
  d["--th-bg"]=c.thBg;d["--th-fg"]=c.thFg;d["--row-alt"]=c.alt;d["--line"]=c.line;d["--tbl-line"]=c.line;
  d["--muted"]=mixHex(c.text,c.card,0.45);
  if(m==="dark"){d["--ok"]="#4ade80";d["--ok-bg"]="#14532d";d["--warn"]="#fbbf24";d["--warn-bg"]="#422006";d["--danger"]="#f87171";}
  else{d["--ok"]="#15803d";d["--ok-bg"]="#dcfce7";d["--warn"]="#b45309";d["--warn-bg"]="#fef3c7";d["--danger"]="#b91c1c";}
  d["--radius"]=v.r+"px";d["--shadow"]=v.sh;d["--gap"]=v.g+"px";d["--pad-y"]=v.py+"px";d["--pad-x"]=v.px+"px";d["--v-on"]=String(v.vl);d["--h-on"]="1";d["--lw"]="1px";
  d["--font"]='"'+cleanFont(S.font.family)+'", "Sarabun", "Tahoma", "Segoe UI", sans-serif';
  d["--fs-base"]=S.font.size+"pt";d["--fs-h"]=S.font.h+"pt";d["--fs-stat"]=S.font.stat+"pt";
  d["--ico"]=S.icon.size+"px";d["--ico-mono"]=S.icon.color;
  d["--ico-r"]=S.icon.shape==="circle"?"50%":S.icon.shape==="square"?"0":"12px";
  return d;
}
function tblCss(S,m){
  var out="";
  function rule(sel,o){
    var d=[];
    if(o.fs)d.push("--tbl-fs:"+o.fs+"pt");
    if(o.pad!=null)d.push("--pad-y:"+o.pad+"px");
    if(o.vlines===0||o.vlines===1)d.push("--v-on:"+o.vlines);
    if(o.hlines===0||o.hlines===1)d.push("--h-on:"+o.hlines);
    if(o.lw)d.push("--lw:"+o.lw+"px");
    TBL_COLORS.forEach(function(f){var x=(o[f[0]]||{})[m];if(isHex(x))d.push(f[2]+":"+x);});
    if(d.length)out+=sel+"{"+d.join(";")+"}\n";
  }
  rule("[data-tbl]",S.tbl.all||{});
  TABLES.forEach(function(t){rule('[data-tbl="'+t[0]+'"]',(S.tbl.per||{})[t[0]]||{});});
  return out;
}
function applyTemplate(S,id){
  var t=TEMPLATES.filter(function(x){return x.id===id;})[0];if(!t)return S;
  var e=t.extra;
  S.colors.light=Object.assign({},BASE_LIGHT,t.light);
  S.colors.dark=Object.assign({},BASE_DARK,e.dark||deriveDark(t.light));
  S.view=t.view;S.font.family=t.font;S.font.size=e.size||11;S.font.h=12;S.font.stat=27;
  S.tbl={all:e.tblFs?{fs:e.tblFs}:{},per:{}};
  S.template=id;
  if(e.forceDark){S.mode="dark";S.autoDark=true;}
  else if(S.autoDark){S.mode="light";S.autoDark=false;}
  return S;
}

/* ===== ส่วนทดสอบ (Node) ===== */
var api={sanitize:sanitize,defaults:defaults,computeVars:computeVars,tblCss:tblCss,applyTemplate:applyTemplate,TEMPLATES:TEMPLATES,mixHex:mixHex,lum:lum};
if(typeof document==="undefined"){root.__stg=api;return;}

/* ================== ส่วนหน้าจอ ================== */
var S,scope="all",openSec={mode:true},statusMsg="";
var mq=root.matchMedia?root.matchMedia("(prefers-color-scheme: dark)"):null;
function sysDark(){return !!(mq&&mq.matches);}
function mode(){return effMode(S,sysDark());}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function load(){try{var t=localStorage.getItem(KEY);if(t)return sanitize(JSON.parse(t));}catch(e){}return applyTemplate(defaults(),"classic");}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(S));}
  catch(e){
    try{var f=S.files;S.files=[];localStorage.setItem(KEY,JSON.stringify(S));S.files=f;statusMsg="ไฟล์ฟอนต์ใหญ่เกินที่เบราว์เซอร์เก็บได้ จึงใช้ได้เฉพาะรอบนี้";}
    catch(e2){statusMsg="ไม่สามารถบันทึกการตั้งค่าในเบราว์เซอร์นี้ได้";}
  }
}
function getPath(o,p){return p.split(".").reduce(function(a,k){return a==null?undefined:a[k];},o);}
function setPath(o,p,v){var ks=p.split("."),i;for(i=0;i<ks.length-1;i++){if(ks[i]==="__proto__"||ks[i]==="constructor")return;if(typeof o[ks[i]]!=="object"||o[ks[i]]===null)o[ks[i]]={};o=o[ks[i]];}o[ks[ks.length-1]]=v;}
function delPath(o,p){var ks=p.split("."),i;for(i=0;i<ks.length-1;i++){o=o[ks[i]];if(!o)return;}delete o[ks[ks.length-1]];}
function resolve(k){return k.replace(/@/g,mode()).replace(/\$/g,scope==="all"?"tbl.all":"tbl.per."+scope);}

var rootEl=document.documentElement,styleTag,fontTag,gLinks={};
function apply(){
  var m=mode(),vars=computeVars(S,m),k;
  rootEl.setAttribute("data-mode",m);rootEl.style.colorScheme=m;
  rootEl.setAttribute("data-ico",S.icon.mode);
  for(k in vars)rootEl.style.setProperty(k,vars[k]);
  styleTag.textContent=tblCss(S,m);
  var css="";S.files.forEach(function(f){css+='@font-face{font-family:"'+f.name+'";src:url("'+f.data+'");font-display:swap}\n';});
  fontTag.textContent=css;
  S.gfonts.forEach(function(n){
    if(gLinks[n])return;var l=document.createElement("link");l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family="+encodeURIComponent(n).replace(/%20/g,"+")+"&display=swap";
    document.head.appendChild(l);gLinks[n]=l;});
  clockEl.style.display=S.clock.show?"":"none";
  tick();
  if(!quickBusy)renderQuick();
}

/* ---------- นาฬิกา ---------- */
var clockEl,btnEl;
function tick(){
  if(!S.clock.show)return;
  var d=new Date(),date,time;
  try{
    date=d.toLocaleDateString("th-TH-u-ca-buddhist",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    var o={hour:"2-digit",minute:"2-digit"};if(S.clock.sec)o.second="2-digit";
    if(S.clock.h24)o.hourCycle="h23";else o.hour12=true;
    time=d.toLocaleTimeString("th-TH",o);
  }catch(e){date=d.toLocaleDateString();time=d.toLocaleTimeString();}
  clockEl.innerHTML='<span class="stg-date">'+esc(date)+'</span><b class="stg-time">'+esc(time)+(S.clock.h24?" น.":"")+'</b>';
}

/* ---------- แผง ---------- */
var panel,backdrop;
function tblEff(key){ // ค่าสีที่ใช้อยู่จริงของตารางในขอบเขตที่เลือก
  var m=mode(),c=palette(S,m);
  var per=scope==="all"?{}:(S.tbl.per[scope]||{}),all=S.tbl.all||{};
  var base={fg:c.text,thBg:c.thBg,thFg:c.thFg,alt:c.alt,line:c.line}[key];
  return (per[key]&&per[key][m])||(all[key]&&all[key][m])||base;
}
function field(label,inner){return '<label class="stg-f"><span>'+label+'</span>'+inner+'</label>';}
function rng(k,min,max,step,val,unit){return '<div class="stg-r"><input type="range" data-k="'+k+'" data-t="num" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><b data-v="'+k+'">'+val+unit+'</b></div>';}
function colorIn(k,v,clearable){return '<div class="stg-c"><input type="color" data-k="'+k+'" data-t="color" value="'+v+'">'+(clearable?'<button type="button" data-act="clr" data-k="'+k+'" title="ใช้ค่าเริ่มต้น">×</button>':'')+'</div>';}
function sec(id,title,body){return '<details data-sec="'+id+'"'+(openSec[id]?' open':'')+'><summary>'+title+'</summary><div class="stg-b">'+body+'</div></details>';}
function radios(k,opts,cur){return '<div class="stg-seg">'+opts.map(function(o){return '<label><input type="radio" name="'+k+'" data-k="'+k+'" data-t="str" data-rb="1" value="'+o[0]+'"'+(cur===o[0]?' checked':'')+'><span>'+o[1]+'</span></label>';}).join("")+'</div>';}

function render(){
  var m=mode(),c=palette(S,m);
  var tcur=scope==="all"?S.tbl.all:(S.tbl.per[scope]||{});
  var h="";
  h+=sec("mode","โหมดสี & สไตล์",
    radios("mode",[["system","System"],["dark","Dark"],["light","Light"]],S.mode)+
    '<p class="stg-n">ตอนนี้แสดงโหมด: '+(m==="dark"?"มืด":"สว่าง")+'</p>'+
    field("Style View",'<select data-k="view" data-t="str" data-rb="1">'+Object.keys(VIEWS).map(function(k){return '<option value="'+k+'"'+(S.view===k?' selected':'')+'>'+VIEWS[k].n+'</option>';}).join("")+'</select>'));
  h+=sec("tpl","เทมเพลตธีม",
    '<div class="stg-tpl">'+TEMPLATES.map(function(t){return '<button type="button" data-act="tpl" data-id="'+t.id+'" class="'+(S.template===t.id?'on':'')+'"><i style="background:'+t.light.primary+'"></i><i style="background:'+t.light.thBg+'"></i><i style="background:'+t.light.bg+'"></i>'+esc(t.name)+'</button>';}).join("")+'</div>'+
    (S.mine.length?'<div class="stg-sub">เทมเพลตของฉัน</div>'+S.mine.map(function(t,i){return '<div class="stg-mine"><button type="button" data-act="mine" data-i="'+i+'">'+esc(t.name)+'</button><button type="button" data-act="delmine" data-i="'+i+'" title="ลบ">🗑</button></div>';}).join(""):"")+
    '<button type="button" class="stg-wide" data-act="savetpl">บันทึกการตั้งค่านี้เป็นเทมเพลตของฉัน</button>');
  h+=sec("color","สี ("+(m==="dark"?"โหมดมืด":"โหมดสว่าง")+")",
    '<p class="stg-n">สีของโหมดมืดและสว่างเก็บแยกกัน แก้ในโหมดไหนก็เก็บเฉพาะโหมดนั้น</p>'+
    GLOBAL_COLORS.map(function(f){return field(f[1],colorIn("colors.@."+f[0],c[f[0]],false));}).join(""));
  h+=sec("font","ฟอนต์ & ขนาด",
    field("ฟอนต์",'<input type="text" list="stgFonts" data-k="font.family" data-t="font" value="'+esc(S.font.family)+'" placeholder="ชื่อฟอนต์">')+
    '<datalist id="stgFonts">'+FONTS.concat(S.gfonts,S.files.map(function(f){return f.name;})).map(function(n){return '<option value="'+esc(n)+'">';}).join("")+'</datalist>'+
    '<p class="stg-n">Calibri, Cambria, TH Sarabun New ใช้ได้เมื่อติดตั้งในเครื่องนั้น ถ้าไม่มีจะใช้ Sarabun / Tahoma แทน</p>'+
    field("เนื้อหา (pt)",rng("font.size",8,20,0.5,S.font.size," pt"))+
    field("หัวเรื่อง (pt)",rng("font.h",8,30,0.5,S.font.h," pt"))+
    field("ตัวเลขการ์ดสรุป (pt)",rng("font.stat",12,60,1,S.font.stat," pt"))+
    '<div class="stg-sub">นำเข้าฟอนต์</div>'+
    '<div class="stg-row"><input type="text" id="stgG" placeholder="ชื่อใน Google Fonts เช่น Prompt"><button type="button" data-act="addg">เพิ่ม</button></div>'+
    S.gfonts.map(function(n,i){return '<div class="stg-mine"><span>🌐 '+esc(n)+'</span><button type="button" data-act="delg" data-i="'+i+'">✕</button></div>';}).join("")+
    '<div class="stg-row"><input type="file" id="stgFile" accept=".ttf,.otf,.woff,.woff2"></div>'+
    S.files.map(function(f,i){return '<div class="stg-mine"><span>📄 '+esc(f.name)+'</span><button type="button" data-act="delf" data-i="'+i+'">✕</button></div>';}).join(""));
  h+=sec("icon","ไอคอน",
    radios("icon.mode",[["multi","หลายสี"],["mono","สีเดียว"]],S.icon.mode)+
    (S.icon.mode==="mono"?field("สีไอคอน",colorIn("icon.color",S.icon.color,false)):"")+
    field("ขนาด",rng("icon.size",24,80,2,S.icon.size," px"))+
    field("รูปทรง",'<select data-k="icon.shape" data-t="str" data-rb="1">'+[["rounded","มนเล็กน้อย"],["circle","วงกลม"],["square","เหลี่ยม"]].map(function(o){return '<option value="'+o[0]+'"'+(S.icon.shape===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join("")+'</select>'));
  h+=sec("tbl","ตาราง",
    field("ปรับกับ",'<select data-act="scope">'+[["all","ทุกตาราง"]].concat(TABLES).map(function(t){return '<option value="'+t[0]+'"'+(scope===t[0]?' selected':'')+'>'+t[1]+'</option>';}).join("")+'</select>')+
    field("ขนาดตัวอักษร (pt)",'<input type="number" min="6" max="24" step="0.5" data-k="$.fs" data-t="numopt" value="'+(tcur.fs||"")+'" placeholder="ค่าเริ่มต้น">')+
    field("ความสูงแถว (padding px)",'<input type="number" min="0" max="30" step="1" data-k="$.pad" data-t="numopt" value="'+(tcur.pad!=null?tcur.pad:"")+'" placeholder="ตามสไตล์">')+
    field("เส้นแบ่งแนวตั้ง",'<select data-k="$.vlines" data-t="tri"><option value=""'+(tcur.vlines==null?" selected":"")+'>ตามสไตล์</option><option value="1"'+(tcur.vlines===1?" selected":"")+'>เปิด</option><option value="0"'+(tcur.vlines===0?" selected":"")+'>ปิด</option></select>')+
    field("เส้นแบ่งแนวนอน",'<select data-k="$.hlines" data-t="tri"><option value=""'+(tcur.hlines==null?" selected":"")+'>ตามสไตล์ (เปิด)</option><option value="1"'+(tcur.hlines===1?" selected":"")+'>เปิด</option><option value="0"'+(tcur.hlines===0?" selected":"")+'>ปิด</option></select>')+
    field("ความหนาเส้น (px)",'<input type="number" min="0.5" max="5" step="0.5" data-k="$.lw" data-t="numopt" value="'+(tcur.lw||"")+'" placeholder="1">')+
    TBL_COLORS.map(function(f){return field(f[1],colorIn("$."+f[0]+".@",tblEff(f[0]),true));}).join("")+
    '<button type="button" class="stg-wide" data-act="clrtbl">ล้างค่าเฉพาะ'+(scope==="all"?"ทุกตาราง":"ตารางนี้")+'</button>');
  h+=sec("clock","วันที่และเวลา",
    '<label class="stg-ck"><input type="checkbox" data-k="clock.show" data-t="bool"'+(S.clock.show?" checked":"")+'> แสดงนาฬิกา</label>'+
    '<label class="stg-ck"><input type="checkbox" data-k="clock.sec" data-t="bool"'+(S.clock.sec?" checked":"")+'> แสดงวินาที</label>'+
    '<label class="stg-ck"><input type="checkbox" data-k="clock.h24" data-t="bool"'+(S.clock.h24?" checked":"")+'> รูปแบบ 24 ชั่วโมง</label>');
  h+=sec("io","ส่งออก / นำเข้า / รีเซ็ต",
    '<div class="stg-row"><button type="button" data-act="export">ส่งออกไฟล์ตั้งค่า (JSON)</button><button type="button" data-act="import">นำเข้าไฟล์ตั้งค่า</button></div>'+
    '<input type="file" id="stgImp" accept=".json,application/json" hidden>'+
    '<button type="button" class="stg-wide stg-danger" data-act="reset">รีเซ็ตการตั้งค่า (ไม่กระทบข้อมูลคอมพิวเตอร์)</button>');
  panel.querySelector(".stg-body").innerHTML=h;
  panel.querySelector(".stg-status").textContent=statusMsg;
  renderQuick();
}

var quick,quickBusy=false;
function renderQuick(){
  if(!quick)return;
  var m=mode(),c=palette(S,m);
  quick.innerHTML='<div class="stg-q"><b>🎨 ปรับแต่งสีหัวข้อ</b>'+
    '<label>สีตัวอักษรหัวข้อ <input type="color" data-q="head" value="'+c.head+'"></label>'+
    '<label>สีพื้นหัวตาราง <input type="color" data-q="thBg" value="'+tblQ("thBg",c)+'"></label>'+
    '<label>สีตัวอักษรหัวตาราง <input type="color" data-q="thFg" value="'+tblQ("thFg",c)+'"></label>'+
    '<button type="button" data-q-reset="1">คืนค่าเดิม</button>'+
    '<span class="stg-n">ใช้กับโหมด'+(m==="dark"?"มืด":"สว่าง")+' · ค่านี้เก็บในเบราว์เซอร์</span></div>';
}
function tblQ(k,c){var a=S.tbl.all&&S.tbl.all[k];return (a&&a[mode()])||c[k];}
function quickSet(k,v){
  var m=mode();if(!isHex(v))return;
  S.colors[m][k]=v;
  if(S.tbl.all&&S.tbl.all[k]){delete S.tbl.all[k][m];}
  S.template="";quickBusy=true;apply();save();quickBusy=false;
}
function quickReset(){
  var m=mode(),tpl=TEMPLATES.filter(function(x){return x.id===S.template;})[0];
  var base=tpl?(m==="dark"?Object.assign({},BASE_DARK,tpl.extra.dark||deriveDark(tpl.light)):Object.assign({},BASE_LIGHT,tpl.light)):(m==="dark"?BASE_DARK:BASE_LIGHT);
  ["head","thBg","thFg"].forEach(function(k){S.colors[m][k]=base[k];if(S.tbl.all&&S.tbl.all[k])delete S.tbl.all[k][m];});
  apply();save();renderQuick();
}
function openPanel(){render();panel.classList.add("open");backdrop.classList.add("open");btnEl.setAttribute("aria-expanded","true");}
function closePanel(){panel.classList.remove("open");backdrop.classList.remove("open");btnEl.setAttribute("aria-expanded","false");}
function commit(rb,keepTpl){if(!keepTpl)S.template="";apply();save();if(rb)render();else panel.querySelector(".stg-status").textContent=statusMsg;}

function onInput(ev){
  var t=ev.target,k=t.getAttribute&&t.getAttribute("data-k");if(!k)return;
  var type=t.getAttribute("data-t"),isChoice=t.tagName==="SELECT"||t.type==="checkbox"||t.type==="radio";
  if(ev.type==="input"&&isChoice)return;
  if(ev.type==="change"&&!isChoice)return;
  var v,path=resolve(k);
  if(type==="num"){v=parseFloat(t.value);var lab=panel.querySelector('[data-v="'+k+'"]');if(lab)lab.textContent=v+(lab.textContent.replace(/^[\d.]+/,""));}
  else if(type==="bool")v=t.checked;
  else if(type==="color"){if(!isHex(t.value))return;v=t.value;}
  else if(type==="font"){v=cleanFont(t.value);if(!v)return;}
  else if(type==="numopt"){if(t.value===""){delPath(S,path);commit(false);return;}v=parseFloat(t.value);if(!isFinite(v))return;}
  else if(type==="tri"){if(t.value===""){delPath(S,path);commit(false);return;}v=parseInt(t.value,10);}
  else v=t.value;
  if(k==="mode"){S.autoDark=false;}
  setPath(S,path,v);
  commit(!!t.getAttribute("data-rb"),k==="mode");
}

function download(name,text,type){var b=new Blob([text],{type:type}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(a.href);},1000);}

function onClick(ev){
  var b=ev.target.closest&&ev.target.closest("[data-act]");if(!b||b.tagName==="SELECT")return;
  var a=b.getAttribute("data-act"),i=parseInt(b.getAttribute("data-i"),10);
  statusMsg="";
  if(a==="close")closePanel();
  else if(a==="tpl"){applyTemplate(S,b.getAttribute("data-id"));apply();save();render();}
  else if(a==="mine"){var t=S.mine[i];if(t){var sn=sanitize(t.snap,1);S.view=sn.view;S.colors=sn.colors;S.font=sn.font;S.icon=sn.icon;S.tbl=sn.tbl;S.template="";apply();save();render();}}
  else if(a==="delmine"){S.mine.splice(i,1);save();render();}
  else if(a==="savetpl"){
    var n=root.prompt?root.prompt("ตั้งชื่อเทมเพลต","เทมเพลตของฉัน"):null;
    if(n&&n.trim()){S.mine.push({name:n.trim().slice(0,40),snap:JSON.parse(JSON.stringify({view:S.view,colors:S.colors,font:S.font,icon:S.icon,tbl:S.tbl}))});statusMsg="บันทึกเทมเพลตแล้ว";save();render();}
  }
  else if(a==="clr"){delPath(S,resolve(b.getAttribute("data-k")));commit(true);}
  else if(a==="clrtbl"){if(scope==="all")S.tbl.all={};else delete S.tbl.per[scope];commit(true);}
  else if(a==="addg"){var g=document.getElementById("stgG").value.trim();
    if(!/^[A-Za-z0-9 ]{1,60}$/.test(g)){statusMsg="ชื่อ Google Fonts ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข และเว้นวรรค";render();return;}
    if(S.gfonts.indexOf(g)<0)S.gfonts.push(g);S.font.family=g;S.template="";statusMsg="เพิ่ม "+g+" แล้ว (ต้องออนไลน์จึงจะโหลดฟอนต์ได้)";apply();save();render();}
  else if(a==="delg"){var gn=S.gfonts.splice(i,1)[0];if(gLinks[gn]){gLinks[gn].remove();delete gLinks[gn];}apply();save();render();}
  else if(a==="delf"){S.files.splice(i,1);apply();save();render();}
  else if(a==="export"){download("computer-manager-settings.json",JSON.stringify(S,null,2),"application/json");}
  else if(a==="import"){document.getElementById("stgImp").click();}
  else if(a==="reset"){if(root.confirm("รีเซ็ตการตั้งค่าทั้งหมดกลับเป็นค่าเริ่มต้น? (ข้อมูลคอมพิวเตอร์ไม่ถูกลบ)")){S=applyTemplate(defaults(),"classic");scope="all";apply();save();render();}}
}
function onChangeFile(ev){
  var t=ev.target,f=t.files&&t.files[0];if(!f)return;
  if(t.id==="stgFile"){
    if(f.size>5*1024*1024){statusMsg="ไฟล์ฟอนต์ใหญ่เกิน 5 MB";render();t.value="";return;}
    var r=new FileReader();r.onload=function(){
      var name=cleanFont(f.name.replace(/\.[^.]+$/,""))||"CustomFont";
      if(!/^data:[\w\/.+\-]+;base64,/.test(r.result)){statusMsg="อ่านไฟล์ฟอนต์ไม่สำเร็จ";render();return;}
      S.files=S.files.filter(function(x){return x.name!==name;});S.files.push({name:name,data:r.result});S.files=S.files.slice(-5);
      S.font.family=name;S.template="";statusMsg="นำเข้าฟอนต์ "+name+" แล้ว";apply();save();render();};
    r.onerror=function(){statusMsg="อ่านไฟล์ฟอนต์ไม่สำเร็จ";render();};r.readAsDataURL(f);
  }else if(t.id==="stgImp"){
    var r2=new FileReader();r2.onload=function(){
      try{S=sanitize(JSON.parse(r2.result));statusMsg="นำเข้าการตั้งค่าแล้ว";apply();save();render();}
      catch(e){statusMsg="ไฟล์ตั้งค่าไม่ถูกต้อง";render();}};
    r2.readAsText(f);t.value="";
  }
}

function css(){return ""+
".stg-bar{display:flex;align-items:center;gap:12px;flex-wrap:wrap}"+
".stg-clock{display:flex;flex-direction:column;align-items:flex-end;line-height:1.25;font-size:.9em}.stg-time{font-size:1.25em;font-variant-numeric:tabular-nums}"+
".stg-btn{font:inherit;cursor:pointer;border-radius:8px;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.15);color:inherit;padding:7px 14px}.stg-btn:hover{background:rgba(255,255,255,.28)}"+
".stg-back{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:999;display:none}.stg-back.open{display:block}"+
".stg-panel{position:fixed;top:0;left:0;height:100%;width:min(420px,100vw);background:var(--card);color:var(--text);z-index:1000;box-shadow:8px 0 30px rgba(0,0,0,.3);display:flex;flex-direction:column;transform:translateX(-105%);transition:transform .2s;font-size:14px}"+
".stg-panel.open{transform:none}"+
".stg-head{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:var(--nav);color:var(--nav-fg)}.stg-head b{font-size:16px}"+
".stg-head button{font:inherit;cursor:pointer;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px;padding:3px 10px}"+
".stg-body{overflow:auto;flex:1;padding:6px 0}.stg-status{padding:6px 16px;min-height:28px;font-size:13px;color:var(--warn);border-top:1px solid var(--line)}"+
".stg-panel details{border-bottom:1px solid var(--line)}.stg-panel summary{cursor:pointer;padding:11px 16px;font-weight:600;color:var(--head-text)}"+
".stg-b{padding:4px 16px 14px}.stg-n{margin:4px 0 10px;color:var(--muted);font-size:12.5px}"+
".stg-f{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0}.stg-f>span{flex:0 0 42%;color:var(--text)}.stg-f>*:last-child{flex:1}"+
".stg-panel input[type=text],.stg-panel input[type=number],.stg-panel select{font:inherit;width:100%;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--text)}"+
".stg-panel input[type=color]{width:42px;height:30px;padding:0;border:1px solid var(--line);border-radius:6px;background:none}"+
".stg-c{display:flex;gap:6px;align-items:center}.stg-c button{font:inherit;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:6px;width:26px;height:26px}"+
".stg-r{display:flex;align-items:center;gap:8px}.stg-r input{flex:1}.stg-r b{min-width:48px;text-align:right;font-weight:600}"+
".stg-seg{display:flex;gap:6px;margin:4px 0 8px}.stg-seg label{flex:1}.stg-seg input{position:absolute;opacity:0}.stg-seg span{display:block;text-align:center;padding:7px;border:1px solid var(--line);border-radius:8px;cursor:pointer}.stg-seg input:checked+span{background:var(--primary);color:#fff;border-color:var(--primary)}.stg-seg input:focus-visible+span{outline:2px solid var(--primary);outline-offset:2px}"+
".stg-tpl{display:grid;grid-template-columns:1fr 1fr;gap:8px}.stg-tpl button{font:inherit;cursor:pointer;display:flex;align-items:center;gap:4px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--text);text-align:left}.stg-tpl button.on{border-color:var(--primary);box-shadow:0 0 0 2px var(--primary) inset}.stg-tpl i{display:inline-block;width:12px;height:12px;border-radius:50%;border:1px solid var(--line)}.stg-tpl button i:last-of-type{margin-right:4px}"+
".stg-sub{margin:12px 0 4px;font-weight:600}.stg-row{display:flex;gap:8px;margin:6px 0}.stg-row button,.stg-wide,.stg-mine button{font:inherit;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:8px;padding:6px 12px}"+
".stg-wide{width:100%;margin-top:10px}.stg-danger{color:var(--danger)}.stg-mine{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:4px 0}.stg-mine>button:first-child{flex:1;text-align:left}"+
".stg-ck{display:flex;align-items:center;gap:8px;margin:8px 0}"+
".stg-q{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;padding:12px 18px;border-top:1px solid var(--line)}.stg-q b{color:var(--head-text)}.stg-q label{display:flex;align-items:center;gap:6px}"+
".stg-q input[type=color]{width:40px;height:28px;padding:0;border:1px solid var(--line);border-radius:6px;background:none}.stg-q button{font:inherit;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--text);border-radius:8px;padding:4px 10px}.stg-q .stg-n{margin:0}"+
"@media print{.stg-bar,.stg-panel,.stg-back{display:none!important}}";}

function init(){
  S=load();
  var st=document.createElement("style");st.textContent=css();document.head.appendChild(st);
  styleTag=document.createElement("style");document.head.appendChild(styleTag);
  fontTag=document.createElement("style");document.head.appendChild(fontTag);
  var bar=document.createElement("div");bar.className="stg-bar";
  clockEl=document.createElement("div");clockEl.className="stg-clock";clockEl.setAttribute("aria-label","วันที่และเวลาปัจจุบัน");
  btnEl=document.createElement("button");btnEl.type="button";btnEl.className="stg-btn";btnEl.textContent="⚙ ตั้งค่า";btnEl.setAttribute("aria-haspopup","dialog");btnEl.setAttribute("aria-expanded","false");
  bar.appendChild(clockEl);bar.appendChild(btnEl);
  var hd=document.querySelector("header");(hd||document.body).appendChild(bar);
  backdrop=document.createElement("div");backdrop.className="stg-back";
  panel=document.createElement("aside");panel.className="stg-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","ตั้งค่า");
  panel.innerHTML='<div class="stg-head"><b>⚙ ตั้งค่า</b><button type="button" data-act="close">ปิด</button></div><div class="stg-body"></div><div class="stg-status" role="status" aria-live="polite"></div>';
  document.body.appendChild(backdrop);document.body.appendChild(panel);
  quick=document.getElementById("quickColors");
  if(quick){
    quick.addEventListener("input",function(e){var q=e.target.getAttribute&&e.target.getAttribute("data-q");if(q)quickSet(q,e.target.value);});
    quick.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-q-reset]"))quickReset();});
  }
  btnEl.addEventListener("click",openPanel);
  backdrop.addEventListener("click",closePanel);
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closePanel();});
  panel.addEventListener("input",onInput);panel.addEventListener("change",function(ev){
    var t=ev.target;
    if(t.getAttribute&&t.getAttribute("data-act")==="scope"){scope=t.value;render();return;}
    if(t.type==="file"){onChangeFile(ev);return;}
    if(t.closest&&t.closest("details")===null)return;
    onInput(ev);});
  panel.addEventListener("click",onClick);
  panel.addEventListener("toggle",function(ev){var d=ev.target;if(d.getAttribute&&d.getAttribute("data-sec"))openSec[d.getAttribute("data-sec")]=d.open;},true);
  if(mq){var f=function(){if(S.mode==="system"){apply();if(panel.classList.contains("open"))render();}};if(mq.addEventListener)mq.addEventListener("change",f);else if(mq.addListener)mq.addListener(f);}
  apply();renderQuick();setInterval(tick,1000);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})(typeof window!=="undefined"?window:globalThis);
