/* 拆解（由上往下的樹狀圖）：一個字 → 它的解釋用到的字 → 那些字的解釋用到的字 … 一直到第0層。
   flashcards.html 和 index.html 共用。用法：WordTree.open("palace", {byWord, layers, ...}) */
(function(){
"use strict";
var BOXKEY="engd-core-fc:boxes";
var COL=[["#1565c0","#e8f1fc"],["#c2570c","#fdeee1"],["#2e7d32","#e6f4e7"],["#7b3fa0","#f1e7f7"],["#ad1457","#fbe4ee"]];
function col(n){n=Number(n)||0;return COL[((n%COL.length)+COL.length)%COL.length];}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];});}

/* 這個字的定義用到哪些字（小寫、不重複）。有 uses 就用 uses；沒有就從 def 推。 */
function usesOf(e,byWord){
  var out=[], seen={};
  function add(w){w=String(w).toLowerCase();if(!w||seen[w]||w===String(e.word).toLowerCase())return;seen[w]=1;out.push(w);}
  if(e.uses&&e.uses.length){e.uses.forEach(add);return out;}
  if(e.def&&byWord){
    var forms=e.forms||{};
    String(e.def).replace(/[A-Za-z]+(?:'[A-Za-z]+)?/g,function(tok){
      var low=tok.toLowerCase(), base=forms[low]||low;
      if(byWord[base]) add(base);
      return tok;
    });
  }
  return out;
}
function loadBoxes(){try{var o=JSON.parse(localStorage.getItem(BOXKEY)||"{}");return o&&typeof o==="object"?o:{};}catch(e){return {};}}
function studiedIn(boxes,w){
  var v=boxes[String(w).toLowerCase()], b;
  if(v==null) return false;
  b=typeof v==="object"?Number(v.b!=null?v.b:v.box):Number(v);
  return b>=1;
}
/* ⭐ 我的字：和 Leitner 盒子分開存 */
var STARKEY="engd-core-fc:starred";
function loadStarred(){
  var o=null;
  try{o=JSON.parse(localStorage.getItem(STARKEY)||"{}");}catch(e){o=null;}
  var out={};
  if(Array.isArray(o)) o.forEach(function(w){if(w) out[String(w).toLowerCase()]=1;});
  else if(o&&typeof o==="object") Object.keys(o).forEach(function(w){if(o[w]) out[String(w).toLowerCase()]=1;});
  return out;
}
function toggleStarred(w){
  var st=loadStarred(), k=String(w).toLowerCase();
  if(st[k]) delete st[k]; else st[k]=1;
  try{localStorage.setItem(STARKEY,JSON.stringify(st));}catch(e){}
  return !!st[k];
}
function paintWtStar(b,on){
  b.textContent=on?"⭐ 已在我的字":"☆ 加入我的字";
  b.classList.toggle("on",on);
  b.setAttribute("aria-pressed",on?"true":"false");
}
function speakText(text){
  if(!text||!("speechSynthesis" in window)) return;
  try{
    speechSynthesis.cancel();
    var u=new SpeechSynthesisUtterance(String(text));
    u.lang="en-US"; u.rate=(function(){ /* 跟單字卡同一組速度設定 */
      try{ var v=Number(localStorage.getItem("engd-core-fc:speech-rate")); if(isFinite(v)&&v>=0.5&&v<=2) return v; }catch(e){}
      return 0.8; })(); u.onerror=function(){};
    speechSynthesis.speak(u);
  }catch(e){}
}

var CSS=[
".wt-overlay{position:fixed;inset:0;z-index:1000;background:#f5f7fa;display:flex;flex-direction:column;color:#1d2733;font:16px/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans TC','PingFang TC','Microsoft JhengHei',Roboto,sans-serif}",
".wt-overlay *{box-sizing:border-box}",
".wt-overlay button{font:inherit;color:inherit}",
".wt-head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#1f6f5c;color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2)}",
".wt-head h2{margin:0;flex:1;min-width:0;font-size:17px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
".wt-x{min-width:44px;min-height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.7);background:transparent;color:#fff!important;font-size:20px;cursor:pointer}",
".wt-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px;max-width:820px;width:100%;margin:0 auto}",
".wt-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}",
".wt-tb{min-height:44px;padding:6px 14px;border-radius:999px;border:1px solid #1f6f5c;background:#fff;color:#1f6f5c!important;font-weight:700;cursor:pointer}",
".wt-sum{font-size:14px;color:#66727f;margin:0 0 6px}",
".wt-legend{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12px;color:#66727f;margin:0 0 10px;align-items:center}",
".wt-sw{display:inline-block;padding:0 8px;border-radius:6px;font-weight:700;border:1px solid}",
".wt-tree,.wt-tree ul{list-style:none;margin:0;padding:0}",
".wt-tree ul{margin-left:12px;padding-left:10px;border-left:2px solid #dde3ea}",
".wt-li{margin:2px 0}",
".wt-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-height:44px}",
".wt-tog,.wt-sp{flex:0 0 36px;width:36px;min-height:44px;border:none;background:transparent;padding:0}",
".wt-tog{cursor:pointer;font-size:16px;color:#1f6f5c!important}",
".wt-node{display:inline-flex;align-items:baseline;gap:6px;max-width:100%;min-height:40px;padding:4px 12px;border-radius:999px;border:2px solid;cursor:pointer;text-align:left}",
".wt-node b{font-size:17px}",
".wt-node .wt-zh{font-size:13px;opacity:.85}",
".wt-node .wt-st{font-size:12px;font-weight:800}",
".wt-node.new{border-style:dashed;background:#fff!important}",
".wt-rep{min-height:36px;padding:2px 10px;border-radius:999px;border:1px dashed #66727f;background:#fff;color:#66727f!important;font-size:12px;cursor:pointer}",
".wt-li.closed>ul{display:none}",
".wt-detail{margin:2px 0 6px 36px;background:#fff;border:1px solid #dde3ea;border-radius:12px;padding:10px 12px}",
".wt-detail[hidden]{display:none}",
".wt-star.on{background:#fff4cc;border-color:#b8860b;color:#8a6100!important}",
".wt-star-mark{font-size:14px}",
".wt-dh{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline}",
".wt-dh b{font-size:20px}",
".wt-chip{display:inline-block;padding:1px 8px;border-radius:999px;font-size:12px;background:#eef1f4;color:#47535f}",
".wt-detail p{margin:6px 0 0;overflow-wrap:anywhere}",
".wt-da{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}",
".wt-da .wt-tb,.wt-da a.wt-tb{display:inline-flex;align-items:center;text-decoration:none;font-size:14px}",
".wt-li.hl>.wt-row .wt-node{animation:wthl 1.8s ease-out}",
"@keyframes wthl{0%,30%{box-shadow:0 0 0 4px #ffd54f}100%{box-shadow:none}}",
"@media(max-width:520px){.wt-tree ul{margin-left:8px;padding-left:6px}.wt-detail{margin-left:12px}}"
].join("\n");
function ensureStyle(){
  if(document.getElementById("wt-style")) return;
  var s=document.createElement("style"); s.id="wt-style"; s.textContent=CSS; document.head.appendChild(s);
}

var overlay=null, lastFocus=null, keyHandler=null;
function close(){
  if(!overlay) return;
  try{ if("speechSynthesis" in window) speechSynthesis.cancel(); }catch(e){}
  overlay.parentNode&&overlay.parentNode.removeChild(overlay);
  overlay=null;
  document.body.style.overflow=overlay_prevOverflow;
  if(keyHandler){document.removeEventListener("keydown",keyHandler,true);keyHandler=null;}
  try{lastFocus&&lastFocus.focus&&lastFocus.focus();}catch(e){}
}
var overlay_prevOverflow="";

/* 建樹：第一次出現的字展開；之後再出現的（而且它自己有子字）只標「已展開過」 */
function buildTree(rootWord,byWord){
  var seen={}, nodes=[], uniq={};
  function make(w,parent,depth){
    var e=byWord[w];
    var n={id:nodes.length,word:w,e:e,parent:parent,depth:depth,children:[],repeat:false,first:null};
    nodes.push(n); uniq[w]=1;
    if(!e) return n;
    var kids=usesOf(e,byWord).filter(function(k){return byWord[k];});
    if(!kids.length) return n;
    if(seen[w]){n.repeat=true;n.first=seen[w];return n;}
    seen[w]=n;
    kids.forEach(function(k){n.children.push(make(k,n,depth+1));});
    return n;
  }
  var root=make(String(rootWord).toLowerCase(),null,0);
  return {root:root,nodes:nodes,unique:Object.keys(uniq)};
}

function open(word,ctx){
  ctx=ctx||{};
  var byWord=ctx.byWord||{}, w=String(word).toLowerCase(), e=byWord[w];
  if(!e) return;
  if(overlay) close();
  ensureStyle();
  var layers=ctx.layers||[];
  var boxes=ctx.studied?null:loadBoxes();
  function isStudied(x){return ctx.studied?!!ctx.studied(x):studiedIn(boxes,x);}
  function layerName(n){
    for(var i=0;i<layers.length;i++) if(String(layers[i].id)===String(n)) return layers[i].name||("第"+n+"層");
    return "第"+n+"層";
  }
  var tree=buildTree(w,byWord);
  var studiedCount=0;
  tree.unique.forEach(function(x){if(isStudied(x)) studiedCount++;});

  function liHtml(n){
    var e2=n.e||{word:n.word,zh:"",layer:0}, c=col(e2.layer), st=isStudied(n.word);
    var h='<li class="wt-li" data-id="'+n.id+'">';
    h+='<div class="wt-row">';
    if(n.children.length) h+='<button type="button" class="wt-tog" data-act="tog" aria-expanded="true" aria-label="展開或收合 '+esc(e2.word)+'">▾</button>';
    else h+='<span class="wt-sp"></span>';
    h+='<button type="button" class="wt-node'+(st?"":" new")+'" data-act="info" style="color:'+c[0]+';background:'+c[1]+';border-color:'+c[0]+'" aria-label="'+esc(e2.word)+' '+esc(e2.zh)+(st?"，學過":"，還沒學")+'">'+
      '<b>'+esc(e2.word)+'</b><span class="wt-zh">'+esc(e2.zh)+'</span><span class="wt-st">'+(st?"✓":"○")+'</span><span class="wt-star-mark" data-star-mark="'+esc(String(n.word).toLowerCase())+'">'+(loadStarred()[String(n.word).toLowerCase()]?"⭐":"")+'</span></button>';
    if(n.repeat) h+='<button type="button" class="wt-rep" data-act="goto">已展開過 ↗</button>';
    h+='</div><div class="wt-detail" hidden></div>';
    if(n.children.length) h+='<ul>'+n.children.map(liHtml).join("")+'</ul>';
    h+='</li>';
    return h;
  }

  var ov=document.createElement("div");
  ov.className="wt-overlay"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-label","拆解 "+e.word);
  var legend='<div class="wt-legend"><span>顏色＝層：</span>';
  var usedLayers={}; tree.nodes.forEach(function(n){if(n.e) usedLayers[n.e.layer]=1;});
  Object.keys(usedLayers).sort(function(a,b){return a-b;}).forEach(function(L){var c=col(L);legend+='<span class="wt-sw" style="color:'+c[0]+';background:'+c[1]+';border-color:'+c[0]+'">'+esc(layerName(L))+'</span>';});
  legend+='<span>✓ 學過　○ 還沒學（虛線）</span></div>';
  ov.innerHTML='<div class="wt-head"><h2>🌳 拆解：'+esc(e.word)+'</h2><button type="button" class="wt-x" data-act="close" aria-label="關閉">✕</button></div>'+
    '<div class="wt-body"><div class="wt-tools"><button type="button" class="wt-tb" data-act="expall">全部展開</button><button type="button" class="wt-tb" data-act="colall">全部收合</button></div>'+
    '<p class="wt-sum">'+esc(e.word)+'（'+esc(e.zh)+'）用到 '+Math.max(0,tree.unique.length-1)+' 個不同的字，其中 '+(function(){var c=0;tree.unique.forEach(function(x){if(x!==w&&isStudied(x))c++;});return c;})()+' 個你已學過。點字看解釋，點 ▾ 收合。</p>'+
    legend+
    (tree.root.children.length?'':'<p class="wt-sum">這個字是核心字，不再用別的字解釋，所以沒有下一層。</p>')+
    '<ul class="wt-tree">'+liHtml(tree.root)+'</ul></div>';
  lastFocus=document.activeElement;
  overlay_prevOverflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  document.body.appendChild(ov);
  overlay=ov;

  function liOf(n){return ov.querySelector('.wt-li[data-id="'+n.id+'"]');}
  function setOpen(li,open){
    li.classList.toggle("closed",!open);
    var t=li.querySelector(":scope > .wt-row > .wt-tog");
    if(t){t.textContent=open?"▾":"▸";t.setAttribute("aria-expanded",open?"true":"false");}
  }
  function showDetail(li,n){
    var box=li.querySelector(":scope > .wt-detail"), was=!box.hidden;
    ov.querySelectorAll(".wt-detail").forEach(function(d){d.hidden=true;});
    if(was) return;
    var e2=n.e; if(!e2) return;
    var c=col(e2.layer), st=isStudied(n.word), uses=usesOf(e2,byWord);
    var h='<div class="wt-dh"><b style="color:'+c[0]+'">'+esc(e2.word)+'</b><span>'+esc(e2.zh)+'</span><span class="wt-chip" style="color:'+c[0]+';background:'+c[1]+'">'+esc(layerName(e2.layer))+'</span><span class="wt-chip">'+(st?"✓ 學過":"○ 還沒學")+'</span></div>';
    h+=e2.def?'<p>'+esc(e2.def)+'</p>':'<p>核心字：不再用別的字解釋。</p>';
    var starredNow=!!loadStarred()[String(n.word).toLowerCase()];
    h+='<div class="wt-da"><button type="button" class="wt-tb wt-star'+(starredNow?" on":"")+'" data-act="star" aria-pressed="'+(starredNow?"true":"false")+'">'+(starredNow?"⭐ 已在我的字":"☆ 加入我的字")+'</button>';
    h+='<button type="button" class="wt-tb" data-act="say">🔊 朗讀</button>';
    if(uses.length&&n.depth>0){
      if(ctx.onPath) h+='<button type="button" class="wt-tb" data-act="path">🧭 從這個字開始學習路徑</button>';
      else if(ctx.pathHref) h+='<a class="wt-tb" href="'+esc(ctx.pathHref(e2.word))+'">🧭 從這個字開始學習路徑</a>';
    }
    if(uses.length&&n.depth>0) h+='<button type="button" class="wt-tb" data-act="retree">🌳 以它為中心拆解</button>';
    h+='</div>';
    box.innerHTML=h; box.hidden=false;
  }
  function nodeOf(el){var li=el.closest(".wt-li");return li?{li:li,n:tree.nodes[Number(li.getAttribute("data-id"))]}:null;}
  ov.addEventListener("click",function(ev){
    var b=ev.target.closest("[data-act]"); if(!b) return;
    var act=b.getAttribute("data-act");
    if(act==="close"){close();return;}
    if(act==="expall"){ov.querySelectorAll(".wt-li").forEach(function(li){if(li.querySelector(":scope > ul")) setOpen(li,true);});return;}
    if(act==="colall"){
      ov.querySelectorAll(".wt-li").forEach(function(li){if(li.querySelector(":scope > ul")) setOpen(li,false);});
      var r=ov.querySelector(".wt-li"); if(r&&r.querySelector(":scope > ul")) setOpen(r,true);
      return;
    }
    var o=nodeOf(b); if(!o) return;
    if(act==="tog"){setOpen(o.li,o.li.classList.contains("closed"));return;}
    if(act==="info"){showDetail(o.li,o.n);return;}
    if(act==="say"){speakText(o.n.word);return;}
    if(act==="star"){
      var on=toggleStarred(o.n.word), kw=String(o.n.word).toLowerCase();
      ov.querySelectorAll('.wt-star[data-act="star"]').forEach(function(b){
        var li=b.closest(".wt-li"), nn=li?tree.nodes[Number(li.getAttribute("data-id"))]:null;
        if(nn&&String(nn.word).toLowerCase()===kw) paintWtStar(b,on);
      });
      ov.querySelectorAll('.wt-star-mark[data-star-mark]').forEach(function(m){if(m.getAttribute("data-star-mark")===kw) m.textContent=on?"⭐":"";});
      try{window.dispatchEvent(new CustomEvent("engd-star-changed"));}catch(e){}
      return;
    }
    if(act==="path"){var t=o.n.word;close();ctx.onPath(t);return;}
    if(act==="retree"){var t2=o.n.word;close();open(t2,ctx);return;}
    if(act==="goto"){
      var f=o.n.first; if(!f) return;
      var p=f.parent; while(p){setOpen(liOf(p),true);p=p.parent;}
      var target=liOf(f);
      target.scrollIntoView({block:"center",behavior:"smooth"});
      target.classList.remove("hl"); void target.offsetWidth; target.classList.add("hl");
    }
  });
  keyHandler=function(ev){if(ev.key==="Escape"){ev.stopPropagation();close();}};
  document.addEventListener("keydown",keyHandler,true);
  var x=ov.querySelector(".wt-x"); if(x) x.focus();
}

window.WordTree={open:open,close:close,usesOf:usesOf,studiedFromStorage:function(w){return studiedIn(loadBoxes(),w);}};
})();
