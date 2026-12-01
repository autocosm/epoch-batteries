/* =====================================================================
   CUSTOMER HELP CENTER — renders the same shared data as the Support Desk.
   Deterministic: no generative AI at runtime. Search is local keyword
   matching over verified content, so it runs on any static web server.
   ===================================================================== */
const $=(s,el=document)=>el.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const volt=p=>Math.round(p.v/12.8)*12;
const seriesLabel=s=>["Golf","Rack","Recertified","Other"].includes(s)?(s==="Other"?"Epoch":s):s+" Series";
const fmt$=n=>n==null?null:"$"+n.toLocaleString();
const seriesColor=s=>({Eco:"var(--s-eco)",Essential:"var(--s-ess)",Pro:"var(--s-pro)",Elite:"var(--s-elite)",Golf:"var(--s-golf)",Rack:"var(--s-rack)"}[s]||"var(--ink-3)");
const verified=(k,also)=>{const a=SOURCES[k],b=also&&SOURCES[also];return `<div class="verified">Verified from <a href="${a.url}" target="_blank" rel="noopener">${esc(a.label)}</a>${b?` and <a href="${b.url}" target="_blank" rel="noopener">${esc(b.label)}</a>`:""}</div>`;};
const pnote=(t)=>`<div class="pnote"><b>Prototype note</b>${t}</div>`;

function battSVG(p,size=56){
  const c=seriesColor(p.series),h=Math.round(size*.78),fill=Math.min(1,p.kwh/6.4);
  return `<svg width="${size}" height="${h}" viewBox="0 0 64 50" aria-hidden="true" style="flex:none"><rect x="12" y="2" width="9" height="6" rx="1.5" fill="${c}"/><rect x="43" y="2" width="9" height="6" rx="1.5" fill="${c}"/><rect x="3" y="7" width="58" height="40" rx="6" fill="none" stroke="${c}" stroke-width="3"/><rect x="8" y="${12+30*(1-fill)}" width="48" height="${30*fill}" rx="3" fill="${c}" opacity=".18"/><text x="32" y="33" text-anchor="middle" font-size="12" font-weight="700" fill="${c}" font-family="system-ui">${volt(p)}V</text></svg>`;
}


/* ---------- icon set (stroke icons, inherit currentColor) ---------- */
const ICONS={
 battery:'<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
 shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 anchor:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 11h8"/>',
 fish:'<path d="M3 12c3-4 7-6 11-6 3 0 5 2 7 6-2 4-4 6-7 6-4 0-8-2-11-6zM3 12l-1-3M3 12l-1 3"/><circle cx="16" cy="11" r=".8" fill="currentColor"/>',
 van:'<path d="M3 16V7a2 2 0 0 1 2-2h10l5 5v6"/><path d="M3 16h18M15 5v5h5"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
 flag:'<path d="M6 21V4l10 4-10 4"/><ellipse cx="11" cy="20" rx="7" ry="1.5"/>',
 home:'<path d="M3 11 12 4l9 7v9H3z"/><path d="M14 20v-5h-4v5M17 3v3"/>',
 clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 snow:'<path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5M9 4l3 2 3-2M9 20l3-2 3 2"/>',
 link:'<rect x="2" y="8" width="8" height="8" rx="2"/><rect x="14" y="8" width="8" height="8" rx="2"/><path d="M10 12h4"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
 call:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 file:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
 leaf:'<path d="M5 21c0-9 6-15 15-16-1 9-7 15-15 16Z"/><path d="M5 21 14 12"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'
};
const icon=(n,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* What each battery is for (customer language) */
const USES={
 marine:{short:"boats",label:"Boat & marine", ic:"anchor", skus:["C12460A","C12460A-A","DP12300H","12172A-DP","12105A-H","1250A-ES","C24230A","C24230A-A","C48100A-A","B24100A-C","DP12120H","24230A-H","B24100H-R","C12460C"]},
 trolling:{short:"trolling motors",label:"Trolling motor", ic:"fish", skus:["1250A-ES","12105A-H","DP2460H","3650A-H","B36100A-A","B1250B","B24100A-C","B24100H-R","DP12120H"]},
 rv:{short:"RVs and vans",label:"RV, van & camper", ic:"van", skus:["C12460A","C12460A-A","12460A-H","12300A-H","12334A-MC","12105A-H","12314-ECO","12100-ECO","C24230A","C24230A-A","12334A-H","24230A-H","B24100H-R","C12460C"]},
 golf:{short:"golf carts",label:"Golf cart", ic:"flag", skus:["BB51105A-Kit","BB5165A-Kit-1","BB51150A-Kit-1","BB51230A-Kit-1","BB51105A_MINI-kit-1","BB51160A-Kit","BB51105A","BB38100A-Kit","BB72105A-Kit","GC2-R-B4830","48V-60Ah-GC2-Kit","48V-90Ah-GC2-Kit","48V-120Ah-GC2-Kit","BB51105A-mini"]},
 mower:{short:"electric lawn mowers",label:"Lawn mower", ic:"leaf", skus:["Ryobi-48V-30Ah-Kit","Ryobi-48V-60Ah-Kit"]},
 home:{short:"home and off-grid solar",label:"Solar & home backup", ic:"home", skus:["SR48100H","48125A-COMM","C48100A","C48100A-A","C24230A","24230A-H","12334A-H","C12460C"]}
};
function purpose(p){
  if(p.series==="Golf") return /kit/i.test(p.sku)?`A complete lithium conversion kit for ${volt(p)}V golf carts.`:`A ${volt(p)}V lithium golf cart battery${p.sku.startsWith("GC2")?" module":""}, sold without a charger.`;
  if(p.series==="Rack") return "An indoor, stackable server-rack battery for home and off-grid solar systems.";
  const u=Object.entries(USES).filter(([k,x])=>x.skus.includes(p.sku)).map(([k,x])=>x.short);
  let s=`A ${volt(p)}V deep-cycle battery${u.length?" for "+u.join(", ").replace(/, ([^,]*)$/," and $1"):""}.`;
  if(p.crank) s+=" It can also start an engine.";
  return s;
}
function relatedFaqs(p){
  const ids=["which-app","match-before","storage"];
  if(p.heat!=null) ids.unshift("cold-charge");
  if(p.victron||volt(p)>=24) ids.splice(1,0,"inverter-shutoff");
  ids.splice(0,0, p.crank?"crank":"charge-voltage-12");
  if(p.series==="Golf") ids.splice(0,ids.length,"golf-kit","golf-12v","golf-voltage","warranty-length");
  return [...new Set(ids)].map(id=>FAQS.find(f=>f.id===id)).filter(Boolean).slice(0,5);
}

/* ---------- routing ---------- */
let route={view:"home",arg:null};
const NAV=[["find","Find my battery"],["faq","FAQ"],["fix","Fix a problem"],["warranty","Warranty"],["contact","Contact"]];
function go(view,arg=null){route={view,arg};render();window.scrollTo(0,0);try{history.replaceState(null,"","#"+view+(arg?"/"+arg:""))}catch(e){}}
function fromHash(){const h=(location.hash||"").slice(1);const [v,...a]=h.split("/");if(V[v])route={view:v,arg:a.length?decodeURIComponent(a.join("/")):null};render();}

/* ---------- search (local, deterministic) ---------- */
const SYN={dead:"wake no output",freezing:"cold winter",frozen:"cold",snow:"cold",solar:"rv solar",boat:"marine",fishing:"trolling",camper:"rv",van:"rv",trip:"shut off",shuts:"shut off",dies:"shut off wake",charger:"charge charger",rma:"claim",return:"claim",broken:"claim",bluetooth:"app"};
function search(q){
  let l=q.trim().toLowerCase(); if(!l) return [];
  l+=" "+l.split(/\s+/).map(w=>SYN[w]||"").join(" ");
  const words=[...new Set(l.split(/\s+/).filter(w=>w.length>1&&!["my","the","is","it","a","an","do","i","to","for","of","and","can","how","what","why","does","with","on","in"].includes(w)))];
  const score=h=>words.reduce((s,w)=>s+(h.includes(w)?1:0),0);
  const out=[];
  PRODUCTS.forEach(p=>{const h=(p.sku+" "+p.name+" "+p.series+" "+volt(p)+"v "+p.ah+"ah "+(p.heat?"heated":"")+" "+(p.crank?"cranking start":"")).toLowerCase();let s=score(h);if(l.includes(p.sku.toLowerCase()))s+=5;if(s)out.push({g:"Batteries",s,t:p.name,d:`${p.sku} · ${p.kwh} kWh · ${seriesLabel(p.series)}`,go:["product",p.sku]});});
  FAQS.forEach(f=>{const s=score((f.q+" "+f.tags.join(" ")).toLowerCase())*1.3+score(f.a.toLowerCase())*.3;if(s>=1)out.push({g:"Answers",s,t:f.q,d:f.a.slice(0,96)+"…",go:["faq",f.id]});});
  Object.entries(FLOWS).forEach(([k,f])=>{const s=score((f.title+" "+f.tags.join(" ")).toLowerCase());if(s)out.push({g:"Step-by-step fixes",s:s+.4,t:f.title,d:f.blurb,go:["fix",k]});});
  return out.sort((a,b)=>b.s-a.s).slice(0,10);
}
let results=[],hl=-1;
function showResults(input){
  const box=input.parentElement.querySelector(".results");results=search(input.value);hl=-1;
  if(!input.value.trim()){box.classList.remove("open");return;}
  const groups={};results.forEach((r,i)=>(groups[r.g]=groups[r.g]||[]).push([r,i]));
  box.innerHTML=results.length?Object.entries(groups).map(([g,rs])=>`<h6>${g}</h6>${rs.map(([r,i])=>`<button data-ri="${i}"><div class="t">${esc(r.t)}</div><div class="d">${esc(r.d)}</div></button>`).join("")}`).join("")
   :`<div style="padding:16px" class="muted">No match yet. Try a model number from your battery's label, or <a href="#" data-go="contact">contact support</a>.</div>`;
  box.classList.add("open");
  fitResults(box);
}
/* Keep the results list inside the visible area, above the phone keyboard. */
function fitResults(box){
  if(!box||!box.classList.contains("open"))return;
  const vv=window.visualViewport, visBottom=vv?vv.offsetTop+vv.height:innerHeight;
  const top=box.getBoundingClientRect().top;
  box.style.maxHeight=Math.max(140,Math.min(visBottom-top-12,innerHeight*.62))+"px";
}
function liftSearch(input){
  // On small screens, move the search box up under the header so the list has room above the keyboard.
  if(innerWidth>720)return;
  const hdr=document.querySelector("header.bar"), off=(hdr?hdr.getBoundingClientRect().height:0)+8;
  const y=input.getBoundingClientRect().top-off;
  if(Math.abs(y)>4)scrollBy({top:y,behavior:"smooth"});
}
const refit=()=>document.querySelectorAll(".results.open").forEach(fitResults);
if(window.visualViewport){visualViewport.addEventListener("resize",refit);visualViewport.addEventListener("scroll",refit);}
addEventListener("scroll",refit,{passive:true});
document.addEventListener("focusin",e=>{if(e.target.classList&&e.target.classList.contains("q")){liftSearch(e.target);setTimeout(()=>{liftSearch(e.target);refit();},350);}});
const searchBox=(big,ph)=>`<div class="search ${big?"":"small"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input class="q" autocomplete="off" placeholder="${ph}" aria-label="Search help"><div class="results"></div></div>`;

/* ---------- views ---------- */
const V={};
V.home=()=>{
  $("#hero").innerHTML=`<section class="hero"><div class="wrap"><div class="hero-eyebrow"><span class="dot"></span>Epoch Help Center</div><h1>How can we help?</h1><p>Answers, specs and step-by-step fixes for your Epoch battery, checked against Epoch's own datasheets.</p>
  ${searchBox(true,"Search a question or your model number, e.g. “won't charge in cold” or “C12460A”")}
  <div class="popular">${["Which app do I need?","Why won't my battery charge in the cold?","My battery shuts off the moment I connect my inverter. Why?","How long is the warranty?"].map(q=>{const f=FAQS.find(x=>x.q===q);return `<button data-faq="${f.id}">${esc(q)}</button>`;}).join("")}</div>
  ${pnote("Search runs entirely in the browser over verified content. No chatbot and no external AI service, so the whole Help Center can be hosted on Epoch's own servers as static files.")}</div></section>`;
  return `<div class="grid g4" style="margin-top:6px">
    ${[["find","battery","Find my battery","Specs, charger settings and manuals for your model"],["faq","chat","Common questions",FAQS.length+" verified answers"],["fix","wrench","Fix a problem","Step-by-step guides for shut-offs, cold charging and more"],["warranty","shield","Check my warranty","See what's covered and how to claim"]].map(([g,ic,t,d])=>`<button class="tile" data-go="${g}"><div class="ic">${icon(ic,22)}</div><b>${t}</b><span>${d}</span></button>`).join("")}
  </div>
  <h2>Shop by what you're powering</h2>
  <div class="grid g3">${Object.entries(USES).map(([k,u])=>`<button class="tile" data-use="${k}"><div class="ic">${icon(u.ic,22)}</div><b>${u.label}</b><span>${u.skus.length} batter${u.skus.length>1?"ies":"y"}</span></button>`).join("")}</div>
  <h2>Most-asked questions</h2>
  ${["first-charge","charge-voltage-12","cold-charge","match-before","register"].map(id=>faqItem(FAQS.find(f=>f.id===id))).join("")}`;
};

let use="all",vfilter="all";
V.find=(arg)=>{ if(arg&&USES[arg]) use=arg;
  const list=PRODUCTS.filter(p=>(use==="all"||USES[use].skus.includes(p.sku))&&(vfilter==="all"||volt(p)==+vfilter));
  return `<h1 class="page">Find my battery</h1><p class="lead">Type the model number from your battery's label, or narrow it down by what you're powering.</p>
  <div style="max-width:520px;margin-bottom:22px">${searchBox(false,"Model number, e.g. 12105A-H")}</div>
  <div class="seg"><button data-use="all" aria-pressed="${use==="all"}">Everything</button>${Object.entries(USES).map(([k,u])=>`<button data-use="${k}" aria-pressed="${use===k}">${u.label}</button>`).join("")}</div>
  <div class="seg">${["all","12","24","36","48","72"].map(v=>`<button data-volt="${v}" aria-pressed="${vfilter===v}">${v==="all"?"Any voltage":v+"V"}</button>`).join("")}</div>
  <div class="grid g2">${list.map(p=>`<button class="prod" data-prod="${p.sku}">${battSVG(p)}<div style="min-width:0"><div class="nm">${esc(p.name)}</div><div class="meta">${p.sku} · ${p.kwh} kWh${p.lb?` · ${p.lb} lb`:""}</div><div class="chips" style="margin-top:6px">${p.heat?'<span class="chip on">Heated</span>':""}${p.bt?'<span class="chip info">App</span>':""}${p.crank?'<span class="chip warn">Starts engines</span>':""}</div></div></button>`).join("")||'<p class="muted">No batteries match. Try "Everything".</p>'}</div>
  ${pnote("Only "+PRODUCTS.length+" of Epoch's ~130 products are loaded in this prototype. The full build would load the whole catalog from the same data file the support team uses.")}`;
};

let runW=500;
V.product=(sku)=>{
  const p=PRODUCTS.find(x=>x.sku===sku); if(!p) return `<p>We couldn't find that model. <a href="#" data-go="find">Browse all batteries</a></p>`;
  const w=WARRANTY[p.war];
  const facts=[[p.ah+" Ah",`${p.kwh} kWh stored`],[p.cont?p.cont+" A":"—","continuous output"],[p.lb?p.lb+" lb":"—","weight"],[p.ip||"—",p.ip==="IP67"?"dust-tight, splash & brief immersion":p.ip==="IP65"?"dust-tight, water jets":p.ip==="IP54"?"splash-resistant":p.ip==="IP21"||p.ip==="IP20"?"dry indoor use only":"enclosure"]];
  const hours=runW>0?(p.kwh*0.8*1000/runW):0;
  const c=p.charging;
  const maxS=p.maxS===0?"Not allowed. Connect in parallel only.":p.maxS==null?null:`Up to ${p.maxS} (makes ${(p.v*p.maxS).toFixed(1)} V)`;
  const maxP=p.maxP==null?null:`Up to ${p.maxP} (makes ${(p.ah*p.maxP).toLocaleString()} Ah)`;
  const appLine = p.series==="Elite"?`Use the <b>Epoch Cloud</b> app. Some V2 units connect through the included battery gauge with <b>Epoch Li-Ion</b> instead.`:p.app==null?"Epoch hasn't published app details for this model yet.":p.app==="None"?"This model has no Bluetooth app.":p.app.startsWith("None")?"No phone app. It talks to your inverter over CAN or RS485.":`Use the <b>${esc(p.app.replace(/\s*\(.*\)/,"").split(" · ")[0].replace(" / "," or "))}</b> app.`;
  return `<button class="back" data-go="find">← All batteries</button>
  <div class="phead"><div class="art">${battSVG(p,80)}</div><div style="min-width:0"><div class="sku">${p.sku} · ${seriesLabel(p.series)}</div><h1>${esc(p.name)}</h1><div class="muted">${esc(purpose(p))}</div>
  <div class="chips" style="margin-top:8px">${p.heat?'<span class="chip on">Self-heating</span>':p.heat===false?'<span class="chip">Not heated</span>':""}${p.bt?'<span class="chip info">Bluetooth app</span>':""}${p.victron?'<span class="chip">Victron compatible</span>':""}${p.crank?'<span class="chip warn">Starts engines</span>':""}</div></div></div>
  <div class="facts">${facts.map(([v,l])=>`<div class="fact"><div class="v">${esc(v)}</div><div class="l">${esc(l)}</div></div>`).join("")}</div>
  ${verified(p.src)}

  <section class="block"><h2><span class="hic">${icon("clock")}</span>How long will it run?</h2><div class="calc-panel">
    <div class="calc"><span>If I'm powering about</span><input id="runw" type="number" min="1" step="50" value="${runW}" aria-label="Watts"><span>watts, it lasts about</span><span class="out" id="runout">${hours>=1?hours.toFixed(1):(hours*60).toFixed(0)} ${hours>=1?"hours":"minutes"}</span></div>
    <p class="small muted" style="margin:10px 0 0">Uses Epoch's own planning rule: 80% of stored energy, at a steady load. Typical loads: LED lights 20 W · fridge 60–150 W · TV 100 W · coffee maker 1,000 W · air conditioner 1,500 W.</p></div></section>

  <section class="block"><h2><span class="hic">${icon("bolt")}</span>Charging</h2>
  ${c?`<div class="panel-t"><table class="kv">
    <tr><td>Set your charger's bulk/absorption to</td><td>${esc(c.bulk)}</td></tr>
    <tr><td>Absorption time</td><td>${esc(c.absorb)}</td></tr>
    <tr><td>Float</td><td>${esc(c.float)}</td></tr>
    <tr><td>Restart charging (re-bulk) at</td><td>${esc(c.rebulk)}</td></tr>
    <tr><td>Equalization</td><td>${esc(c.eq)}</td></tr>
    <tr><td>Temperature compensation</td><td>${esc(c.tc)}</td></tr>
    <tr><td>Never go above</td><td>${esc(c.max.replace(" (BMS cutoff)",""))}</td></tr>
    ${p.chg?`<tr><td>Maximum charge current</td><td>${p.chg} A${p.chgRec&&p.chgRec!==p.chg?` (best: ${p.chgRec} A)`:""}</td></tr>`:""}
  </table></div>${verified(c.src)}
  ${p.sku==="C12460A"?pnote("Epoch's FAQ suggests 13.8–13.9 V for Victron and solar, while this datasheet says 14.2 V. A customer page should show one value. Under the proposal, engineering signs off on the correct number before it's published, and every page updates at once."):""}`
  :`<div class="card pad"><p style="margin:0 0 10px">${p.chg?`Maximum charge current is <b>${p.chg} A</b>${p.chgRec&&p.chgRec!==p.chg?` (best: ${p.chgRec} A)`:""}. `:""}Use a LiFePO4 charge profile and never exceed ${(3.65*Math.round(p.v/3.2)).toFixed(1)} V. Your model's exact charger settings are in its datasheet.</p><a class="btn ghost" href="${CDN+p.ds}" target="_blank" rel="noopener">Open charger settings (datasheet PDF) ↗</a></div>
  ${pnote("In the full build this table is filled for every model, so customers never have to dig through a PDF. Here only the C12460A and 12105A-H have been extracted.")}`}
  </section>

  <section class="block"><h2><span class="hic">${icon("snow")}</span>Cold weather</h2><div class="callout ${p.heat?"ok":"info"}"><span>${p.heat?"✓":"ℹ"}</span><div>${p.heat==null?"Cold-weather details for this kit are in its manual.":p.heat?`<b>This battery heats itself.</b> Below 0 °C (32 °F) it pauses charging and warms its cells, then charges normally from 5 °C (41 °F). The heater runs on charger current, so a charger must be connected.`:`<b>This battery isn't heated.</b> It won't charge below 0 °C (32 °F) and resumes once it warms up. You can still use it in the cold.`}</div></div></section>

  <section class="block"><h2><span class="hic">${icon("link")}</span>Connecting more than one</h2><div class="panel-t"><table class="kv">
    <tr><td>In series (to raise voltage)</td><td>${maxS?esc(maxS):'<span class="muted" style="font-weight:400">See manual</span>'}</td></tr>
    <tr><td>In parallel (to add capacity)</td><td>${maxP?esc(maxP):'<span class="muted" style="font-weight:400">See manual</span>'}</td></tr>
    <tr><td>Before connecting</td><td>Same model and age, each fully charged, voltages matched within ${volt(p)===12?"0.05":volt(p)===24?"0.10":"0.20"} V</td></tr>
  </table></div><div class="row" style="margin-top:10px"><button class="btn ghost" data-fix="parallel">Bank shuts off at startup?</button>${p.victron||volt(p)>=24||p.sku.includes("460")?`<button class="btn ghost" data-fix="inverter">Shuts off when inverter connects?</button>`:""}</div></section>

  <section class="block"><h2><span class="hic">${icon("phone")}</span>App</h2><div class="calc-panel">${appLine} <a href="#" data-fix="app">Download links and help →</a></div></section>

  <section class="block"><h2><span class="hic">${icon("shield")}</span>Warranty</h2><div class="calc-panel">
    <p style="margin:0 0 10px"><b>${w.free} years</b> free ${p.war==="5yr"?"repair or replacement":"replacement"}${w.total>w.free?`, then one replacement at <b>40% off</b> through year ${w.total}`:""}.</p>
    <div class="meter"><i style="width:${w.free/11*100}%;background:var(--accent)"></i><i style="width:${(w.total-w.free)/11*100}%;background:var(--warn)"></i></div>
    <div class="row" style="margin-top:12px"><button class="btn" data-go="warranty" data-wgrp="${p.war}">Check my coverage</button></div>
    ${verified("war")}</div></section>

  <section class="block"><h2><span class="hic">${icon("file")}</span>Documents</h2><div class="grid g3">
    <a class="tile" href="${CDN+p.manual}" target="_blank" rel="noopener"><div class="ic">${icon("file",22)}</div><b>User manual</b><span>PDF ↗</span></a>
    <a class="tile" href="${CDN+p.ds}" target="_blank" rel="noopener"><div class="ic">${icon("bolt",22)}</div><b>Datasheet</b><span>Full specs, PDF ↗</span></a>
    <a class="tile" href="${CDN}Epoch_Safety_Data_Sheet_LiFePO4.pdf" target="_blank" rel="noopener"><div class="ic">${icon("shield",22)}</div><b>Safety data sheet</b><span>PDF ↗</span></a>
  </div></section>

  <section class="block"><h2><span class="hic">${icon("help")}</span>Questions about this battery</h2>${relatedFaqs(p).map(f=>faqItem(f)).join("")}</section>`;
};

function faqItem(f,open=false){
  return `<details class="faq" id="faq-${f.id}" ${open?"open":""}><summary>${esc(f.q)}</summary><div class="body"><p style="margin:0 0 6px">${esc(f.a)}</p>
  ${f.flow||f.tool?`<div class="row" style="margin:10px 0 4px">${f.flow?`<button class="btn ghost" data-fix="${f.flow}">Step-by-step guide →</button>`:""}${f.tool?`<button class="btn ghost" data-go="${f.tool}">Check my warranty →</button>`:""}</div>`:""}
  ${verified(f.src,f.also)}</div></details>`;
}
let fcat="all";
V.faq=(arg)=>{
  const target=arg&&FAQS.find(f=>f.id===arg);
  if(target) fcat=target.cat; else if(arg&&FAQ_CATS.some(c=>c[0]===arg)) fcat=arg;
  const list=FAQS.filter(f=>fcat==="all"||f.cat===fcat);
  if(target) setTimeout(()=>{const el=document.getElementById("faq-"+target.id);el?.scrollIntoView({block:"center"});el?.classList.add("flash");setTimeout(()=>el?.classList.remove("flash"),1600);},40);
  return `<h1 class="page">Common questions</h1><p class="lead">Every answer is checked against Epoch's datasheets, manuals and warranty terms, and shows its source.</p>
  <div style="max-width:560px;margin-bottom:22px">${searchBox(false,"Search questions")}</div>
  <div class="faqlayout"><div class="catnav"><button data-fcat="all" aria-current="${fcat==="all"}">All questions</button>${FAQ_CATS.map(([k,l])=>`<button data-fcat="${k}" aria-current="${fcat===k}">${l}</button>`).join("")}</div>
  <div>${list.map(f=>faqItem(f,target&&f.id===target.id)).join("")}
  ${pnote("Answers are written once, checked against the source document, and shared word-for-word with the internal Support Desk, so customers and reps always see the same answer.")}</div></div>`;
};

let fs={id:null,node:"start",trail:[]};
V.fix=(arg)=>{
  if(arg&&FLOWS[arg]&&fs.id!==arg) fs={id:arg,node:"start",trail:[]};
  if(!fs.id||!FLOWS[fs.id]){
    return `<h1 class="page">Fix a problem</h1><p class="lead">Answer a few questions and we'll walk you through the fix, or tell you exactly what to send support.</p>
    <div class="grid g3">${Object.entries(FLOWS).map(([k,f])=>`<button class="tile" data-fix="${k}"><b>${esc(f.title)}</b><span>${esc(f.blurb)}</span></button>`).join("")}</div>`;
  }
  const f=FLOWS[fs.id], key=fs.id+"."+fs.node, n=Object.assign({},f.nodes[fs.node],CUST[key]||{});
  let inner;
  const tbl=t=>t==="tolerance"?`<div class="panel-t" style="margin-top:12px"><table class="kv"><tr><td><b>Battery voltage</b></td><td>Match within</td></tr>${TOLERANCE.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table></div>`
    : t==="precharge"?`<div class="panel-t" style="margin-top:12px"><table class="kv"><tr><td><b>System (Epoch's tested examples)</b></td><td>Resistor · hold time</td></tr>${PRODUCTS.filter(p=>p.precharge).map(p=>`<tr><td>${p.sku} with ${esc(p.precharge.with)}</td><td>${esc(p.precharge.r)} · ${esc(p.precharge.hold)}</td></tr>`).join("")}</table></div><p class="small muted">Have a qualified installer fit the pre-charge circuit. These are examples for specific systems, not universal values.</p>`:"";
  if(n.q){
    inner=`<h2 style="margin:0 0 6px">${esc(n.q)}</h2>${n.help?`<p class="muted">${esc(n.help)}</p>`:""}${n.table?tbl(n.table):""}<div class="opts">${n.o.map(([l,nx])=>`<button data-next="${nx}" data-label="${esc(l)}">${esc(l)}</button>`).join("")}</div>`;
  } else {
    const esc_=n.result==="esc";
    const summary=`Battery problem: ${f.title}\nWhat I checked: ${fs.trail.join(" › ")}\nModel: \nSerial number: \n`;
    inner=`<div class="callout ${esc_?"info":n.result==="warn"?"warn":"ok"}"><span>${esc_?icon("call",14):"✓"}</span><div><b style="font-size:18px">${esc(n.title)}</b></div></div>
    <p>${esc(n.body)}</p>${n.steps?`<ol class="steps">${n.steps.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>`:""}${n.table?tbl(n.table):""}
    ${n.note?`<p class="small muted">${esc(n.note)}</p>`:""}
    ${esc_?`<div class="card pad" style="margin-top:12px"><b>Contact Epoch support</b><p class="small muted" style="margin:4px 0 10px">${SUPPORT.hours}. Your answers above are included so you won't have to repeat them.</p>
      <div class="row"><a class="btn" href="mailto:${SUPPORT.email}?subject=${encodeURIComponent("Help: "+f.title)}&body=${encodeURIComponent(summary)}">Email support</a><a class="btn ghost" href="tel:${SUPPORT.phone.replace(/-/g,"")}">Call ${SUPPORT.phone}</a></div></div>
      ${pnote("Escalations carry the customer's answers into the email, so the rep starts with the model, symptom and steps already tried instead of asking again.")}`:""}
    <div class="row" style="margin-top:16px">${n.next?`<button class="btn" data-next="${n.next}" data-label="Measured">Continue</button>`:""}<button class="btn ghost" data-restart="1">Start over</button><button class="btn ghost" data-go="fix" data-clear="1">Other problems</button></div>`;
  }
  return `<button class="back" data-go="fix" data-clear="1">← All guides</button>
  <h1 class="page" style="margin-bottom:20px">${esc(f.title)}</h1>
  <div class="card pad" style="max-width:820px">${fs.trail.length?`<div class="trail">${fs.trail.map(t=>`<span>✓ ${esc(t)}</span>`).join("<span>›</span>")}</div>`:""}${inner}
  <div class="verified" style="margin-top:18px">Based on ${f.src.filter(k=>k!=="panbo").map(k=>`<a href="${SOURCES[k].url}" target="_blank" rel="noopener">${esc(SOURCES[k].label)}</a>`).join(", ")}</div></div>`;
};

let wf={grp:"3yr",date:"2024-05-15",proof:"receipt"};
V.warranty=()=>{
  const w=WARRANTY[wf.grp],start=new Date(wf.date+"T00:00:00"),now=new Date();
  const months=(now.getFullYear()-start.getFullYear())*12+(now.getMonth()-start.getMonth())-(now.getDate()<start.getDate()?1:0);
  const add=m=>{const d=new Date(start);d.setMonth(d.getMonth()+m);return d.toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"});};
  let msg,cls;
  if(isNaN(months)||months<0){msg="Enter the date you bought your battery.";cls="info";}
  else if(months<w.free*12){msg=`<b>You're in your free coverage period</b>until ${add(w.free*12)}. If something goes wrong, Epoch will ${wf.grp==="5yr"?"repair or replace":"replace"} it at no cost.`;cls="ok";}
  else if(months<w.total*12){msg=`<b>Your free period ended on ${add(w.free*12)}</b>You can still get one replacement at 40% off list price until ${add(w.total*12)}.`;cls="warn";}
  else {msg=`<b>Your warranty ended on ${add(w.total*12)}</b>Contact support if you'd like to discuss options.`;cls="bad";}
  const groups={"3yr":"Essential, Pro, server rack and most other batteries","5yr":"Elite (V2 / V2-T) and Big Box golf cart batteries","eco":"Eco Series batteries","recert":"Recertified batteries","charger":"Epoch chargers","acc":"Accessories (cables, gauges, brackets…)"};
  return `<h1 class="page">Check my warranty</h1><p class="lead">Find out where you stand in about ten seconds.</p>
  <div class="grid g2" style="align-items:start">
    <div class="card pad grid">
      <label class="f">What did you buy?<select id="w-grp">${Object.entries(groups).map(([k,l])=>`<option value="${k}" ${k===wf.grp?"selected":""}>${l}</option>`).join("")}</select></label>
      <label class="f">When did you buy it?<input id="w-date" type="date" value="${wf.date}"></label>
      <label class="f">Do you have proof of purchase?<select id="w-proof"><option value="reg" ${wf.proof==="reg"?"selected":""}>I registered it within 90 days</option><option value="receipt" ${wf.proof==="receipt"?"selected":""}>I have a receipt or invoice</option><option value="none" ${wf.proof==="none"?"selected":""}>Neither</option></select></label>
    </div>
    <div class="grid">
      <div class="callout ${cls}"><span>${cls==="ok"?"✓":cls==="bad"?"✕":"!"}</span><div>${msg}</div></div>
      ${wf.proof==="none"?`<div class="callout info"><span>ℹ</span><div>Without registration or a receipt, coverage counts from your battery's manufacturing date, which may be earlier than when you bought it. <a href="${SITE}/pages/product-registration" target="_blank" rel="noopener">Register now ↗</a></div></div>`:""}
      ${start<new Date("2026-10-17")?`<div class="callout info"><span>ℹ</span><div>You bought before October 17, 2026. If your original warranty gave you a longer free period, you keep it.</div></div>`:""}
      <div class="card pad"><h3>Not covered</h3><ul class="small" style="margin:6px 0 0;padding-left:18px">${EXCLUSIONS.slice(0,6).map(e=>`<li>${esc(e)}</li>`).join("")}</ul>${verified("war")}</div>
      <div class="card pad"><h3>How to claim</h3><ol class="small steps" style="margin:6px 0 10px">${CLAIM.slice(0,4).map(e=>`<li>${esc(e)}</li>`).join("")}</ol><a class="btn" href="${SITE}/warranty-claim" target="_blank" rel="noopener">Start a claim ↗</a></div>
    </div></div>`;
};

V.contact=()=>`<h1 class="page">Contact support</h1><p class="lead">Epoch's U.S.-based support team is in Marietta, Georgia. Have your model and serial number ready (they're on the battery's label).</p>
  <div class="contact"><a class="tile" href="tel:${SUPPORT.phone.replace(/-/g,"")}"><div class="ic">${icon("call",22)}</div><b>${SUPPORT.phone}</b><span>${SUPPORT.hours}</span></a>
  <a class="tile" href="mailto:${SUPPORT.email}"><div class="ic">${icon("mail",22)}</div><b>${SUPPORT.email}</b><span>Include model, serial and app screenshots</span></a>
  <button class="tile" data-go="fix"><div class="ic">${icon("wrench",22)}</div><b>Try a guided fix first</b><span>Most shut-off and charging issues are solved in a few steps</span></button></div>`;

/* ---------- render + events ---------- */
function render(){
  const v=V[route.view]?route.view:"home";
  if(v!=="home") $("#hero").innerHTML="";
  $("#view").innerHTML=V[v](route.arg);
  $("#topnav").innerHTML=NAV.map(([k,l])=>`<button data-go="${k}" ${v===k||(k==="find"&&v==="product")?'aria-current="page"':""}>${l}</button>`).join("");
}
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-go],[data-prod],[data-faq],[data-fix],[data-use],[data-volt],[data-fcat],[data-next],[data-restart],[data-ri],#theme,#notes-toggle");
  if(!t){document.querySelectorAll(".results.open").forEach(r=>{if(!r.parentElement.contains(e.target))r.classList.remove("open")});return;}
  if(t.tagName==="A"&&!t.getAttribute("href").startsWith("#")&&!t.dataset.go&&!t.dataset.fix) return;
  if(t.tagName==="A") e.preventDefault();
  if(t.id==="theme"){const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("ehc-theme",r.dataset.theme)}catch(_){}return;}
  if(t.id==="notes-toggle"){document.body.classList.toggle("notes");t.lastChild.textContent=document.body.classList.contains("notes")?"Hide prototype notes":"Show prototype notes";return;}
  if(t.dataset.ri!==undefined){const r=results[+t.dataset.ri];if(r){document.querySelectorAll(".results").forEach(x=>x.classList.remove("open"));go(...r.go);}return;}
  if(t.dataset.wgrp) wf.grp=t.dataset.wgrp;
  if(t.dataset.clear) fs={id:null,node:"start",trail:[]};
  if(t.dataset.go) return go(t.dataset.go);
  if(t.dataset.prod) return go("product",t.dataset.prod);
  if(t.dataset.faq) return go("faq",t.dataset.faq);
  if(t.dataset.fix){fs={id:t.dataset.fix,node:"start",trail:[]};return go("fix",t.dataset.fix);}
  if(t.dataset.use){use=t.dataset.use;vfilter="all";return go("find");}
  if(t.dataset.volt){vfilter=t.dataset.volt;return render();}
  if(t.dataset.fcat){fcat=t.dataset.fcat;return go("faq");}
  if(t.dataset.next){fs.trail.push(t.dataset.label);const nx=t.dataset.next;if(nx.startsWith("@")){fs={id:nx.slice(1),node:"start",trail:[]};return go("fix",fs.id);}fs.node=nx;return render();}
  if(t.dataset.restart){fs.node="start";fs.trail=[];return render();}
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.classList.contains("q")) return showResults(t);
  if(t.id==="runw"){runW=Math.max(0,+t.value||0);const p=PRODUCTS.find(x=>x.sku===route.arg);const h=runW>0?p.kwh*0.8*1000/runW:0;$("#runout").textContent=runW>0?(h>=1?h.toFixed(1)+" hours":(h*60).toFixed(0)+" minutes"):"—";return;}
  if(t.id.startsWith("w-")){wf[{"w-grp":"grp","w-date":"date","w-proof":"proof"}[t.id]]=t.value;return render();}
});
document.addEventListener("keydown",e=>{
  const t=document.activeElement;
  if(e.key==="/"&&!/INPUT|SELECT|TEXTAREA/.test(t.tagName)){const q=$(".q");if(q){e.preventDefault();q.focus();}return;}
  if(t&&t.classList.contains("q")){
    const btns=[...t.parentElement.querySelectorAll(".results button[data-ri]")];
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();hl=Math.max(0,Math.min(btns.length-1,hl+(e.key==="ArrowDown"?1:-1)));btns.forEach((b,i)=>b.classList.toggle("hl",i===hl));}
    if(e.key==="Enter"){e.preventDefault();(btns[hl>=0?hl:0])?.click();}
    if(e.key==="Escape"){t.parentElement.querySelector(".results").classList.remove("open");t.blur();}
  }
});
$("#f-phone").textContent=SUPPORT.phone;$("#f-email").textContent=SUPPORT.email;$("#f-hours").textContent=SUPPORT.hours;
try{const th=localStorage.getItem("ehc-theme");if(th)document.documentElement.dataset.theme=th;}catch(_){}
window.addEventListener("hashchange",fromHash);fromHash();
