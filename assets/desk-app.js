/* =====================================================================
   RENDERING
   ===================================================================== */
const $ = (s,el=document)=>el.querySelector(s);
const esc = s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt$ = n=>n==null?"—":"$"+n.toLocaleString();
const srcChip = k=>{const s=SOURCES[k]; return s?`<a class="src" href="${s.url}" target="_blank" rel="noopener">↗ ${esc(s.label)}</a>`:"";};
const pending = '<span class="pending">pending audit</span>';
const val = v=>v==null||v===""?pending:esc(v);
/* page citation for one value: "p.3" links straight to that page of the PDF */
const citeLink = c=>{ if(!c) return ""; const d=DOCS[c.doc]; if(!d) return "";
  const lbl = c.page?"p."+c.page:d.kind==="product-page"?"web":"doc";
  const tip = d.title+(d.revision?" "+d.revision:"")+(c.page?", page "+c.page:"")+(c.printed?' — printed: "'+c.printed+'"':"");
  return ` <a class="cite" href="${d.url}${c.page&&d.url.includes(".pdf")?"#page="+c.page:""}" target="_blank" rel="noopener" title="${esc(tip)}">${lbl}</a>`; };
const pageOf = s=>s&&s.page?`<span class="muted small">p.${s.page} · </span>`:"";
const seriesColor = s=>({Eco:"var(--s-eco)",Essential:"var(--s-ess)",Pro:"var(--s-pro)",Elite:"var(--s-elite)",Golf:"var(--s-golf)",Rack:"var(--s-rack)"}[s]||"var(--ink-3)");

function battSVG(p,size=56){
  const c=seriesColor(p.series), w=size, h=Math.round(size*.78);
  const fill = Math.min(1,p.kwh/6.4);
  return `<svg style="flex:none" width="${w}" height="${h}" viewBox="0 0 64 50" aria-hidden="true">
    <rect x="12" y="2" width="9" height="6" rx="1.5" fill="${c}"/><rect x="43" y="2" width="9" height="6" rx="1.5" fill="${c}"/>
    <rect x="3" y="7" width="58" height="40" rx="6" fill="none" stroke="${c}" stroke-width="3"/>
    <rect x="8" y="${12+ (30*(1-fill))}" width="48" height="${30*fill}" rx="3" fill="${c}" opacity=".18"/>
    <text x="32" y="33" text-anchor="middle" font-size="12" font-weight="700" fill="${c}" font-family="system-ui">${Math.round(p.v/12.8)*12}V</text>
  </svg>`;
}

const NAV = [
 ["home","Overview",'<path d="M3 11 12 4l9 7v9H3z"/>'],
 ["catalog","Products",'<rect x="4" y="6" width="16" height="13" rx="2"/><path d="M8 3v3M16 3v3"/>'],
 ["troubleshoot","Troubleshoot",'<path d="M14 7a4 4 0 1 1-5 5L4 17l3 3 5-5a4 4 0 0 1 2-8z"/>'],
 ["builder","Bank builder",'<rect x="3" y="7" width="7" height="10" rx="1"/><rect x="14" y="7" width="7" height="10" rx="1"/><path d="M10 12h4"/>'],
 ["warranty","Warranty check",'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'],
 ["answers","Verified answers",'<path d="M4 5h16v11H8l-4 4z"/>'],
 ["health","Doc health",'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>'],
 ["notes","Call notes",'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>']
];
let route = {view:"home", arg:null};
function go(view,arg=null){route={view,arg};render();window.scrollTo(0,0);try{history.replaceState(null,"","#"+view+(arg?"/"+arg:""))}catch(e){}}

function renderNav(){
  const html = NAV.map(([k,l,ic])=>`<button data-go="${k}" ${route.view===k||(k==="catalog"&&route.view==="product")?'aria-current="page"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>${l}${k==="health"?`<span class="n">${ISSUES.length}</span>`:""}</button>`).join("");
  $("#sidenav").innerHTML = `<div class="brand"><div class="mark">ε</div><div><b>Epoch Support Desk</b><small>Prototype · real product data</small></div></div>${html}<a class="custlink" href="${HELP}" target="_blank" rel="noopener">Customer Help Center ↗</a><div class="foot">Prototype by Mike Crowe.<br>Data read from epochbatteries.com on Nov 30, 2026. Not affiliated with or endorsed by Epoch Batteries.</div>`;
  $("#mobilenav").innerHTML = NAV.map(([k,l])=>`<button data-go="${k}" ${route.view===k?'aria-current="page"':""}>${l}</button>`).join("");
}

/* ---------- Views ---------- */
const V = {};
V.home = ()=>{
  const top = [...PRODUCTS].filter(p=>p.reviews).sort((a,b)=>b.reviews-a.reviews).slice(0,4);
  const hi = ISSUES.filter(i=>i.sev==="High").length;
  return `<h1>${(h=>h<12?"Good morning":h<17?"Good afternoon":"Good evening")(new Date().getHours())}. What's the customer calling about?</h1>
  <p class="sub">The internal side of one shared knowledgebase: specs, settings, troubleshooting, policy and known doc conflicts, cited back to the source revision. Customers see the same verified data in the <a href="${HELP}" target="_blank" rel="noopener">Help Center ↗</a>. Press <kbd>/</kbd> to search.</p>
  <div class="grid g4">
    <div class="card stat"><div class="v">${PRODUCTS.length}</div><div class="l">products structured (of ~130 SKUs)</div></div>
    <div class="card stat"><div class="v">${Object.keys(FLOWS).length}</div><div class="l">guided troubleshooting flows</div></div>
    <div class="card stat" style="cursor:pointer" data-go="answers"><div class="v">${FAQS.length}</div><div class="l">verified answers, shared with customers →</div></div>
    <div class="card stat" style="cursor:pointer" data-go="health"><div class="v" style="color:var(--bad)">${hi}</div><div class="l">high-impact doc conflicts found →</div></div>
  </div>
  <h2>Common calls</h2>
  <div class="grid g3">${Object.entries(FLOWS).map(([k,f])=>`<div class="card pad" style="cursor:pointer" data-flow="${k}"><h3>${esc(f.title)}</h3><div class="muted small">${esc(f.blurb)}</div></div>`).join("")}</div>
  <h2>Most-reviewed products</h2>
  <div class="grid g4">${top.map(prodCard).join("")}</div>`;
};

function prodCard(p){
  const ch=[];
  if(p.heat) ch.push('<span class="chip on">Heated</span>');
  if(p.bt) ch.push('<span class="chip info">Bluetooth</span>');
  if(p.victron) ch.push('<span class="chip">Victron CAN</span>');
  if(p.crank) ch.push('<span class="chip warn">Cranking</span>');
  return `<div class="card prod" data-prod="${p.sku}">
    <div class="hd">${battSVG(p)}<div><div class="sku">${p.sku} · ${p.series}</div><div class="nm">${esc(p.name)}</div></div></div>
    <div class="kv"><span><b>${p.kwh}</b>kWh</span><span><b>${p.cont??"—"}</b>A cont.</span><span><b>${p.ip??"—"}</b>rating</span><span><b>${fmt$(p.price)}</b>list</span></div>
    <div class="chips">${ch.join("")}</div></div>`;
}

let filt = {volt:"all", series:"all", feat:new Set()};
V.catalog = ()=>{
  const volts=["all","12","24","36","48","72"], series=["all","Eco","Essential","Pro","Elite","Golf","Rack","Recertified","Other"], feats=[["heat","Heated"],["bt","Bluetooth"],["victron","Victron"],["crank","Cranking"]];
  const list = PRODUCTS.filter(p=>(filt.volt==="all"||Math.round(p.v/12.8)*12==+filt.volt)&&(filt.series==="all"||p.series===filt.series)&&[...filt.feat].every(f=>p[f]));
  return `<h1>Products</h1><p class="sub">${PRODUCTS.length} batteries structured into one schema. Fields not yet extracted are marked <span class="pending">pending audit</span>. That gap list is part of the proposed audit.</p>
  <div class="filters">${volts.map(v=>`<button data-f="volt:${v}" aria-pressed="${filt.volt===v}">${v==="all"?"All voltages":v+"V"}</button>`).join("")}<span class="sep"></span>
  ${series.map(v=>`<button data-f="series:${v}" aria-pressed="${filt.series===v}">${v==="all"?"All series":v}</button>`).join("")}<span class="sep"></span>
  ${feats.map(([k,l])=>`<button data-f="feat:${k}" aria-pressed="${filt.feat.has(k)}">${l}</button>`).join("")}</div>
  <div class="grid g3">${list.map(prodCard).join("")||'<div class="muted">No products match.</div>'}</div>`;
};

let ptab="overview";
V.product = (sku)=>{
  const p=PRODUCTS.find(x=>x.sku===sku); if(!p) return "Not found";
  const tabs=[["overview","Overview"],["charging","Charging"],["bms","BMS limits"],["bank","Bank & wiring"],["victron","Victron"],["warranty","Warranty"],["docs","Docs"]];
  const related = ISSUES.filter(i=>i.tags.some(t=>t.toLowerCase()===p.sku.toLowerCase()||(p.sku.includes("460")&&t==="460")));
  let body="";
  if(ptab==="overview"){
    body=`<table class="spec"><tr><th>Field</th><th>Value</th></tr>
    ${[["Nominal voltage",p.v+" V","v"],["Capacity",p.ah+" Ah","ah"],["Energy",p.kwh+" kWh","kwh"],["Continuous discharge",p.cont&&p.cont+" A","cont"],["Peak discharge",p.peak,"peak"],["Max charge current",p.chg&&p.chg+" A","chg"],["Recommended charge",p.chgRec&&p.chgRec+" A","chgRec"],["Cycle life",p.cycles,"cycles"],["Enclosure",p.ip],["Weight",p.lb&&p.lb+" lb","lb"],["Dimensions",p.dims,"dims"],["Case size",p.group],["App",p.app],["Engine cranking",p.crank?"Yes, rated":"No. Deep cycle only"],["List price (Nov 30 2026)",p.price&&fmt$(p.price)]].map(([k,v,c])=>`<tr><td>${k}</td><td class="val">${val(v)}${v!=null&&v!==""&&c?citeLink(p.cite[c]):""}</td></tr>`).join("")}
    </table><div style="margin-top:8px">${srcChip(p.src)} ${srcChip("coll")}</div>
    <p class="muted small" style="margin-top:6px">Page links open the cited page of the PDF. Record status: <b>${esc(p.status)}</b>${p.openConflicts.length?` · open conflicts ${p.openConflicts.map(id=>`<a href="#" data-go="health">${id}</a>`).join(", ")}`:""}.</p>
    ${p.note?`<div class="callout info" style="margin-top:14px"><span>ℹ</span><div>${esc(p.note)}</div></div>`:""}`;
  } else if(ptab==="charging"){
    const c=p.charging;
    body = c?`<table class="spec"><tr><th>Charger setting</th><th>Value</th></tr>${[["Bulk / absorption",c.bulk,"bulkAbsorbVoltage"],["Absorption time / end",c.absorb,"absorption"],["Float",c.float,"float"],["Re-bulk",c.rebulk,"rebulkVoltage"],["Equalization",c.eq,"equalization"],["Temperature compensation",c.tc,"temperatureCompensation"],["Never exceed",c.max,"maxVoltage"]].map(([k,v,ck])=>`<tr><td>${k}</td><td class="val">${esc(v)}${citeLink(c.cite[ck])}</td></tr>`).join("")}</table><div style="margin-top:8px">${srcChip(c.src)}</div>
    ${p.sku==="C12460A"?`<div class="callout bad" style="margin-top:14px"><span>⚠</span><div><b>Conflicting guidance</b>The FAQ tells 12V Victron/solar users to set 13.8–13.9 V max and 13.4–13.5 V float. This datasheet says 14.2 V / 13.5 V. Confirm with engineering before quoting. <a href="#" data-go="health">See Doc health I1</a></div></div>`:""}
    <div class="callout warn" style="margin-top:12px"><span>!</span><div>No lead-acid, AGM or gel profiles. Program <i>every</i> charge source (inverter/charger, solar, DC-DC, shore) to the same values.</div></div>`
    : `<div class="callout warn"><span>!</span><div><b>Charger profile not yet structured for ${p.sku}.</b> The values exist in the datasheet PDF, but a rep has to open it and find them during the call. In the full build every product gets this table. <a href="${CDN+p.ds}" target="_blank" rel="noopener">Open datasheet ↗</a></div></div>
    <p class="muted small" style="margin-top:12px">Generic 12V guidance from the FAQ: max 14.6 V; initial charge at 0.05C in a warm place; "High Voltage" alerts while charging are normal.</p>`;
  } else if(ptab==="bms"){
    const b=p.bms;
    body = b?`<table class="spec"><tr><th>Protection</th><th>Threshold</th></tr>${[["Over-voltage (charge)",b.ov],["Under-voltage (discharge)",b.uv],["Charge over-current",b.occ],["Discharge over-current",b.ocd],["Short circuit",b.sc],["Internal fuse",b.fuse],["Charge temperature",b.tchg],["Discharge temperature",b.tdis],["Heater",b.heater]].map(([k,v])=>`<tr><td>${k}</td><td class="val">${esc(v)}</td></tr>`).join("")}</table><div style="margin-top:8px">${srcChip(b.src)}</div><p class="muted small">Protection thresholds are safety limits, not operating targets.</p>`
    : `<div class="callout warn"><span>!</span><div><b>BMS thresholds pending audit for ${p.sku}.</b> ${p.heat?"Heated model: charging is blocked below 0 °C until the heater warms the cells.":p.heat===false?"No heater: charging is blocked below 0 °C.":""}</div></div>`;
  } else if(ptab==="bank"){
    const s = p.maxS===0?"Not allowed (parallel only)":p.maxS==null?null:"Up to "+p.maxS+" in series ("+(p.v*p.maxS).toFixed(1)+" V)";
    body = `<table class="spec"><tr><th>Rule</th><th>Value</th></tr>
      <tr><td>Series</td><td class="val">${val(s)}</td></tr>
      <tr><td>Parallel</td><td class="val">${val(p.maxP&&"Up to "+p.maxP+" ("+(p.ah*p.maxP).toLocaleString()+" Ah · "+(p.kwh*p.maxP).toFixed(2)+" kWh)")}</td></tr>
      <tr><td>Voltage match before connecting</td><td class="val">${TOLERANCE.find(t=>t[0].startsWith(String(Math.round(p.v/12.8)*12)))?.[1]||"See article"} at rest, at the terminals</td></tr>
      <tr><td>Mixing</td><td class="val">Same model, age, capacity and SOC only. Never with lead-acid.</td></tr>
      ${p.precharge?`<tr><td>Inverter pre-charge (TSB example)</td><td class="val">${esc(p.precharge.r)}, hold ${esc(p.precharge.hold)} · ${esc(p.precharge.with)}</td></tr>`:""}
    </table><div style="margin-top:8px">${srcChip(p.src)} ${srcChip("par")} ${p.precharge?srcChip("inv"):""}</div>
    <div class="row" style="margin-top:14px"><button class="btn" data-build="${p.sku}">Open in Bank builder</button></div>`;
  } else if(ptab==="victron"){
    body = !p.victron?`<div class="callout info"><span>ℹ</span><div>${p.sku} has no Victron CAN communication. Use a SmartShunt for SOC and program Victron chargers manually to the charging values.</div></div>`
      : p.victronSteps?`<ol>${p.victronSteps.map(s=>`<li style="margin-bottom:8px">${esc(s)}</li>`).join("")}</ol><div>${srcChip(p.src)}</div>`
      : `<div class="callout warn"><span>!</span><div><b>Victron commissioning steps pending audit for ${p.sku}.</b> Epoch's resources page has no Victron setup guide; steps live only in individual datasheets. ${p.note?esc(p.note):""}</div></div>`;
  } else if(ptab==="warranty"){
    const w=WARRANTY[p.war];
    body = `<div class="card pad" style="box-shadow:none"><h3>${w.label}</h3><p class="muted">Years 1–${w.free}: free ${p.war==="5yr"?"repair or replacement":"replacement"}. ${w.total>w.free?`Years ${w.free+1}–${w.total}: one replacement at 40% off MSRP.`:""}</p>
    <div class="meter" style="margin:10px 0"><i style="width:${w.free/11*100}%;background:var(--accent)"></i><i style="width:${(w.total-w.free)/11*100}%;background:var(--warn)"></i></div>
    <div class="row small muted"><span>■ free</span><span style="color:var(--warn)">■ 40% off</span><span>scale: 11 years</span></div></div>
    <div class="row" style="margin-top:12px"><button class="btn" data-go="warranty">Check a specific purchase</button>${srcChip("war")}</div>`;
  } else if(ptab==="docs"){
    body = `<table class="spec"><tr><th>Document</th><th>Link</th></tr>
      <tr><td>Product page</td><td><a href="${SITE}/products/${p.slug}" target="_blank" rel="noopener">${p.slug} ↗</a></td></tr>
      ${p.docs.filter(d=>d.kind!=="product-page").map(d=>`<tr><td>${d.kind==="user-manual"?"User manual":d.kind==="spec-sheet"?"Spec sheet":"Datasheet"}${d.revision?" "+esc(d.revision):""}${d.issued?`<div class="muted small">issued ${d.issued}</div>`:""}</td><td><a href="${d.url}" target="_blank" rel="noopener">${esc(d.url.split("/").pop().split("?")[0])} ↗</a>${d.pages?`<div class="muted small">${d.pages} pages${d.sections?" · "+d.sections.length+" sections":""} · read ${d.retrieved}</div>`:""}</td></tr>`).join("")}
      <tr><td>Safety data sheet</td><td><a href="${CDN}Epoch_Safety_Data_Sheet_LiFePO4.pdf" target="_blank" rel="noopener">Shared generic SDS ↗</a> <span class="chip warn">not model-specific</span></td></tr></table>`;
  }
  return `<button class="back" data-go="catalog">← All products</button>
  <div class="detail-hd">${battSVG(p,84)}<div><div class="sku-line">${p.sku} · ${["Golf","Rack","Recertified","Other"].includes(p.series)?p.series:p.series+" Series"}</div><h1>${esc(p.name)}</h1>
  <div class="chips">${p.heat?'<span class="chip on">Heated</span>':""}${p.bt?'<span class="chip info">Bluetooth</span>':""}${p.victron?'<span class="chip">Victron CAN</span>':""}${p.crank?'<span class="chip warn">Cranking</span>':""}${p.reviews?`<span class="chip">${p.reviews} reviews</span>`:""}</div></div><span style="flex:1"></span><div class="row"><a class="btn ghost" href="${HELP}#product/${p.sku}" target="_blank" rel="noopener">Customer view ↗</a><button class="btn ghost" data-copylink="product/${p.sku}">Copy customer link</button></div></div>
  ${related.length?`<div class="callout bad" style="margin-top:14px"><span>⚠</span><div><b>${related.length} known doc conflict${related.length>1?"s":""} affect this product</b>${related.map(i=>esc(i.title)).join(" · ")}</div></div>`:""}
  <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" data-ptab="${k}" aria-selected="${ptab===k}">${l}</button>`).join("")}</div>
  <div class="card pad" style="border-top-left-radius:0;border-top-right-radius:0;border-top:0">${body}</div>`;
};

/* ---------- Troubleshoot ---------- */
let flowState={id:"inverter", node:"start", trail:[]};
V.troubleshoot = (arg)=>{
  if(arg && FLOWS[arg] && flowState.id!==arg){flowState={id:arg,node:"start",trail:[]};}
  const f=FLOWS[flowState.id], n=f.nodes[flowState.node];
  let inner="";
  const tbl = (t)=>{
    if(t==="precharge"){const rows=PRODUCTS.filter(p=>p.precharge);return `<table class="spec" style="margin-top:12px"><tr><th>System</th><th>Inrush</th><th>Pre-charge resistor</th><th>Hold</th></tr>${rows.map(p=>`<tr><td>${p.sku} with ${esc(p.precharge.with)}</td><td>${esc(p.precharge.inrush)}</td><td class="val">${esc(p.precharge.r)}</td><td class="val">${esc(p.precharge.hold)}</td></tr>`).join("")}</table>`;}
    if(t==="tolerance") return `<table class="spec" style="margin-top:12px"><tr><th>Class</th><th>Match within</th><th>Note</th></tr>${TOLERANCE.map(r=>`<tr><td>${r[0]}</td><td class="val">${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`;
    return "";
  };
  if(n.q){
    inner=`<h3 style="font-size:17px">${esc(n.q)}</h3>${n.help?`<p class="muted">${esc(n.help)}</p>`:""}${n.table?tbl(n.table):""}
    <div class="opts">${n.o.map(([l,nx])=>`<button data-next="${nx}" data-label="${esc(l)}">${esc(l)}</button>`).join("")}</div>`;
  } else {
    const cls={ok:"ok",esc:"bad",info:"info",warn:"warn"}[n.result];
    const tag={ok:"Resolution",esc:"Escalate to Tier 2",info:"Next step",warn:"Resolution (with caveat)"}[n.result];
    inner=`<div class="callout ${cls}"><span>${n.result==="esc"?"↑":"✓"}</span><div><span class="small muted">${tag}</span><b style="font-size:16px">${esc(n.title)}</b></div></div>
    <p>${esc(n.body)}</p>
    ${n.steps?`<ol>${n.steps.map(s=>`<li style="margin-bottom:6px">${esc(s)}</li>`).join("")}</ol>`:""}
    ${n.table?tbl(n.table):""}
    ${n.note?`<p class="small muted">${esc(n.note)}</p>`:""}
    <div class="row" style="margin-top:14px">
      ${n.next?`<button class="btn" data-next="${n.next}" data-label="Measured">Continue</button>`:""}
      ${n.link?`<button class="btn ghost" data-link="${n.link}">Open related</button>`:""}
      <button class="btn ghost" data-tonotes="1">Add to call notes</button>
      <button class="btn ghost" data-copylink="fix/${flowState.id}">Copy customer guide link</button><button class="btn ghost" data-restart="1">Start over</button>
    </div>`;
  }
  return `<h1>Troubleshoot</h1><p class="sub">Decision trees built from Epoch's own FAQ, datasheets and technical bulletins. Today this knowledge sits in blog posts and PDFs; here it's one click deep.</p>
  <div class="grid" style="grid-template-columns:minmax(220px,300px) 1fr;align-items:start">
    <div class="card flowlist">${Object.entries(FLOWS).map(([k,x])=>`<button data-flow="${k}" aria-current="${k===flowState.id}"><b>${esc(x.title)}</b><div class="small muted">${esc(x.blurb)}</div></button>`).join("")}</div>
    <div class="card step">
      <div class="trail">${flowState.trail.map(t=>`<span>✓ ${esc(t)}</span>`).join('<span>›</span>')}</div>
      ${inner}
      <div style="margin-top:16px;border-top:1px solid var(--line);padding-top:10px" class="row small muted">Sources: ${f.src.map(srcChip).join(" ")}</div>
    </div>
  </div>`;
};

/* ---------- Bank builder ---------- */
let bank={sku:"C12460A", s:1, p:2, inv:true, load:1500};
V.builder = (arg)=>{
  if(arg) bank.sku=arg;
  const p=PRODUCTS.find(x=>x.sku===bank.sku);
  const issues=[];
  const sOK = p.maxS==null?null:(p.maxS===0?bank.s===1:bank.s<=p.maxS);
  const pOK = p.maxP==null?null:bank.p<=p.maxP;
  if(sOK===false) issues.push(["bad",p.maxS===0?`${p.sku} is parallel-only. Series strings are not allowed.`:`${p.sku} allows at most ${p.maxS} in series.`]);
  if(pOK===false) issues.push(["bad",`${p.sku} allows at most ${p.maxP} in parallel.`]);
  if(sOK==null||pOK==null) issues.push(["warn",`Bank limits for ${p.sku} are pending audit. Confirm with the datasheet before approving.`]);
  if(bank.s>1&&bank.p>1) issues.push(["warn","Series-parallel arrays aren't covered by published DIP settings. Contact Epoch engineering before designing one (C12460A datasheet)."]);
  const V_=+(p.v*bank.s).toFixed(1), Ah=p.ah*bank.p, kWh=+(p.kwh*bank.s*bank.p).toFixed(2);
  const contA = p.cont? p.cont*bank.p : null;
  const loadA = bank.load? bank.load/V_ : 0;
  if(contA && loadA>contA) issues.push(["bad",`Load draws ~${loadA.toFixed(0)} A, above the bank's ${contA} A continuous rating. Expect over-current shutdowns.`]);
  else if(contA && loadA>contA*.8) issues.push(["warn",`Load is ${(loadA/contA*100).toFixed(0)}% of continuous rating. Little headroom for inverter surge.`]);
  if(bank.inv) issues.push(["info", p.precharge?`Inverter on the bus: fit a pre-charge circuit. TSB example for ${p.sku}: ${p.precharge.r}, hold ${p.precharge.hold}.`:"Inverter on the bus: plan a pre-charge circuit to avoid capacitor-inrush BMS trips (see Troubleshoot → inverter)."]);
  if(bank.p>1||bank.s>1){const t=TOLERANCE.find(t=>t[0].startsWith(String(Math.round(p.v/12.8)*12)));issues.push(["info",`Before first connection, match every battery to ${t?t[1]:"tolerance"} at rest, at the terminals.`]);}
  if(!issues.some(i=>i[0]==="bad")&&sOK&&pOK) issues.unshift(["ok","Configuration is within published limits."]);
  const runtime = bank.load? (kWh*0.8*1000/bank.load):null;
  return `<h1>Bank builder</h1><p class="sub">Checks a proposed bank against the model's published limits and flags what usually turns into a callback.</p>
  <div class="grid" style="grid-template-columns:minmax(260px,340px) 1fr;align-items:start">
    <div class="card pad grid">
      <label class="f">Battery model<select id="b-sku">${PRODUCTS.filter(x=>x.series!=="Golf").map(x=>`<option value="${x.sku}" ${x.sku===bank.sku?"selected":""}>${x.sku} · ${esc(x.name)}</option>`).join("")}</select></label>
      <div class="grid g2"><label class="f">In series<input id="b-s" type="number" min="1" max="8" value="${bank.s}"></label><label class="f">In parallel<input id="b-p" type="number" min="1" max="40" value="${bank.p}"></label></div>
      <label class="f">Typical load (W)<input id="b-load" type="number" min="0" step="100" value="${bank.load}"></label>
      <label class="row small"><input id="b-inv" type="checkbox" ${bank.inv?"checked":""}> Inverter/charger on the DC bus</label>
    </div>
    <div class="grid">
      <div class="grid g4">
        <div class="card stat"><div class="v">${V_} V</div><div class="l">nominal</div></div>
        <div class="card stat"><div class="v">${Ah.toLocaleString()} Ah</div><div class="l">capacity</div></div>
        <div class="card stat"><div class="v">${kWh} kWh</div><div class="l">stored energy</div></div>
        <div class="card stat"><div class="v">${runtime?runtime.toFixed(1)+" h":"—"}</div><div class="l">runtime @ ${bank.load} W (80% basis)</div></div>
      </div>
      ${issues.map(([c,t])=>`<div class="callout ${c}"><span>${{ok:"✓",bad:"✕",warn:"!",info:"ℹ"}[c]}</span><div>${esc(t)}</div></div>`).join("")}
      <div class="small muted">Runtime uses Epoch's own 80%-of-nominal planning basis. Continuous rating ${contA?contA+" A":"pending audit"}. ${srcChip(p.src)} ${srcChip("par")}</div>
    </div>
  </div>`;
};

/* ---------- Warranty ---------- */
let wform={grp:"3yr", date:"2024-05-15", proof:"receipt", issue:""};
V.warranty = ()=>{
  const w=WARRANTY[wform.grp];
  const start=new Date(wform.date+"T00:00:00"), now=new Date("2026-11-30T00:00:00");
  const months = (now.getFullYear()-start.getFullYear())*12+(now.getMonth()-start.getMonth())-(now.getDate()<start.getDate()?1:0);
  const add=(m)=>{const d=new Date(start);d.setMonth(d.getMonth()+m);return d.toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});};
  let status,cls;
  if(isNaN(months)||months<0){status="Enter a valid purchase date.";cls="warn";}
  else if(months<w.free*12){status=`In free coverage: ${w.free*12-months} months left (until ${add(w.free*12)}).`;cls="ok";}
  else if(months<w.total*12){status=`Free period ended ${add(w.free*12)}. Eligible for one 40%-off-MSRP replacement until ${add(w.total*12)}.`;cls="warn";}
  else {status=`Out of warranty since ${add(w.total*12)}.`;cls="bad";}
  const proofNote = wform.proof==="none"?"No registration or receipt: coverage starts on the serial number's manufacturing date, which is likely earlier than the purchase date.":wform.proof==="reg"?"Registered within 90 days: coverage starts on the purchase date.":"Proof of purchase (invoice/receipt with product, date, seller) is sufficient.";
  const pre = start<new Date("2026-10-17")?'<div class="callout info"><span>ℹ</span><div>Bought before Oct 17, 2026: the customer keeps any longer free period from the warranty in effect at purchase. Check the old terms.</div></div>':"";
  return `<h1>Warranty check</h1><p class="sub">Encodes the 11-year limited warranty (effective Oct 17, 2026) so a rep can answer "am I covered?" in one step, and set expectations honestly.</p>
  <div class="grid" style="grid-template-columns:minmax(260px,340px) 1fr;align-items:start">
    <div class="card pad grid">
      <label class="f">Product group<select id="w-grp">${Object.entries(WARRANTY).map(([k,x])=>`<option value="${k}" ${k===wform.grp?"selected":""}>${x.label}: ${esc(x.who)}</option>`).join("")}</select></label>
      <label class="f">Purchase date<input id="w-date" type="date" value="${wform.date}"></label>
      <label class="f">Proof<select id="w-proof"><option value="reg" ${wform.proof==="reg"?"selected":""}>Registered within 90 days</option><option value="receipt" ${wform.proof==="receipt"?"selected":""}>Has receipt / invoice</option><option value="none" ${wform.proof==="none"?"selected":""}>Neither</option></select></label>
      <div class="small muted">Today: Nov 30, 2026 ${srcChip("war")}</div>
    </div>
    <div class="grid">
      <div class="callout ${cls}"><span>${cls==="ok"?"✓":cls==="bad"?"✕":"!"}</span><div><b>${esc(w.label)}</b>${esc(status)}</div></div>
      <div class="callout info"><span>ℹ</span><div>${esc(proofNote)}</div></div>${pre}
      <div class="card pad"><h3>Ask before promising anything</h3><ul class="small" style="margin:6px 0 0;padding-left:18px">${EXCLUSIONS.map(e=>`<li>${esc(e)}</li>`).join("")}</ul></div>
      <div class="card pad"><h3>Claim process</h3><ol class="small" style="margin:6px 0 0;padding-left:18px">${CLAIM.map(e=>`<li style="margin-bottom:4px">${esc(e)}</li>`).join("")}</ol>
      <p class="small muted">Shipping: customer pays to Epoch; Epoch pays return on approved free repair/replacement. No prepaid labels, freight-collect or COD.</p></div>
    </div>
  </div>`;
};

/* ---------- Verified answers (FAQ library for reps) ---------- */
const HELP="epoch-help-center.html";
let ansCat="all";
function copyText(txt,btn){const done=()=>{const o=btn.textContent;btn.textContent="Copied ✓";setTimeout(()=>btn.textContent=o,1400);};
  if(navigator.clipboard) navigator.clipboard.writeText(txt).then(done).catch(()=>prompt("Copy:",txt)); else prompt("Copy:",txt);}
function faqReply(f){return `${f.a}\n\nMore detail: ${location.origin&&location.origin!=="null"?location.origin+location.pathname.replace(/[^/]*$/,""):""}${HELP}#faq/${f.id}\nSource: ${SOURCES[f.src].label} (${SOURCES[f.src].url})`;}
V.answers = ()=>{
  const list=FAQS.filter(f=>ansCat==="all"||f.cat===ansCat);
  return `<h1>Verified answers</h1><p class="sub">The same signed-off answers customers see in the Help Center. Copy one into an email or chat reply, or send the customer the link, instead of rewriting it from memory. No generated text: every answer is written once, checked against the source, and reused.</p>
  <div class="filters"><button data-acat="all" aria-pressed="${ansCat==="all"}">All (${FAQS.length})</button>${FAQ_CATS.map(([k,l])=>`<button data-acat="${k}" aria-pressed="${ansCat===k}">${l}</button>`).join("")}</div>
  <div class="grid">${list.map(f=>`<div class="card pad" id="ans-${f.id}"><div class="row" style="justify-content:space-between;align-items:flex-start"><h3 style="flex:1">${esc(f.q)}</h3><span class="chip">${esc(FAQ_CATS.find(c=>c[0]===f.cat)[1])}</span></div>
    <p style="margin:6px 0 10px">${esc(f.a)}</p>
    <div class="row small">${srcChip(f.src)} ${f.also?srcChip(f.also):""}<span style="flex:1"></span>
    <button class="btn ghost" data-copyans="${f.id}">Copy reply</button><button class="btn ghost" data-copylink="faq/${f.id}">Copy customer link</button>${f.flow?`<button class="btn ghost" data-flow="${f.flow}">Guided flow</button>`:""}</div></div>`).join("")}</div>`;
};

/* ---------- Health ---------- */
V.health = ()=>`<h1>Doc health</h1><p class="sub">Conflicts and gaps found in one afternoon of reading Epoch's public documents. Each one is a likely support call or escalation. A full audit would cover all ~130 SKUs and the internal TSBs, and give engineering a sign-off list.</p>
  <div class="grid g3" style="margin-bottom:16px">${["High","Medium","Low"].map(s=>`<div class="card stat"><div class="v" style="color:${s==="High"?"var(--bad)":s==="Medium"?"var(--warn)":"var(--ink-2)"}">${ISSUES.filter(i=>i.sev===s).length}</div><div class="l">${s} impact</div></div>`).join("")}</div>
  <div class="grid">${ISSUES.map(i=>`<div class="card issue"><div><div class="sev" style="color:${i.sev==="High"?"var(--bad)":i.sev==="Medium"?"var(--warn)":"var(--ink-3)"}">${i.sev}</div><div class="src">${i.id}</div></div>
  <div><h3>${esc(i.title)}</h3><div class="muted small">${esc(i.impact)}</div>
  <div class="vs"><div>${srcChip(i.a.src)}${pageOf(i.a)}${esc(i.a.txt)}</div><div>${srcChip(i.b.src)}${pageOf(i.b)}${esc(i.b.txt)}</div></div></div></div>`).join("")}</div>`;

/* ---------- Notes ---------- */
let notes={name:"",sku:"",serial:"",app:"",symptom:"",tried:"",flow:""};
V.notes = ()=>{
  const p=PRODUCTS.find(x=>x.sku===notes.sku);
  const text = `CALL NOTE · ${new Date().toLocaleString()}
Customer: ${notes.name||"—"}
Product: ${p?p.sku+" ("+p.name+", "+p.series+")":"—"}
Serial: ${notes.serial||"—"}   App: ${notes.app||(p?p.app:"—")}
Warranty group: ${p?WARRANTY[p.war].label:"—"}

Symptom: ${notes.symptom||"—"}
Guided flow: ${notes.flow||"—"}
Steps tried: ${notes.tried||"—"}

Known doc conflicts for this product: ${p?(ISSUES.filter(i=>i.tags.includes(p.sku)).map(i=>i.id).join(", ")||"none"):"—"}
Refs: ${p?SITE+"/products/"+p.slug:"—"}`;
  return `<h1>Call notes</h1><p class="sub">Captures the facts reps otherwise ask for twice (model, serial, app, symptom) and produces a clean note to paste into the CRM ticket. Fields fill in from troubleshooting flows.</p>
  <div class="grid g2" style="align-items:start">
    <div class="card pad grid">
      <label class="f">Customer name<input data-n="name" value="${esc(notes.name)}"></label>
      <label class="f">Product<select data-n="sku"><option value="">Select…</option>${PRODUCTS.map(x=>`<option value="${x.sku}" ${x.sku===notes.sku?"selected":""}>${x.sku} · ${esc(x.name)}</option>`).join("")}</select></label>
      <label class="f">Serial number<input data-n="serial" value="${esc(notes.serial)}"></label>
      <label class="f">Symptom<textarea data-n="symptom" rows="2">${esc(notes.symptom)}</textarea></label>
      <label class="f">Steps tried<textarea data-n="tried" rows="3">${esc(notes.tried)}</textarea></label>
    </div>
    <div class="grid"><div class="out" id="noteout">${esc(text)}</div><div class="row"><button class="btn" id="copy">Copy note</button><span class="small muted" id="copied"></span></div></div>
  </div>`;
};

/* ---------- Search ---------- */
function searchIndex(q){
  const l=q.trim().toLowerCase(); if(!l) return [];
  const words=l.split(/\s+/);
  const score=(hay)=>words.reduce((s,w)=>s+(hay.includes(w)?1:0),0);
  const out=[];
  PRODUCTS.forEach(p=>{const h=(p.sku+" "+p.name+" "+p.series+" "+p.app+" "+(p.note||"")+" "+(p.heat?"heated heat":"")+" "+(p.victron?"victron":"")+" "+(p.crank?"cranking crank":"")).toLowerCase();const s=score(h)+(l.includes(p.sku.toLowerCase())?3:0);if(s)out.push({g:"Products",s,t:p.sku+" · "+p.name,d:`${p.kwh} kWh · ${p.cont??"?"} A · ${p.series}`,act:"product:"+p.sku});});
  Object.entries(FLOWS).forEach(([k,f])=>{const s=score((f.title+" "+f.blurb+" "+f.tags.join(" ")).toLowerCase());if(s)out.push({g:"Troubleshooting",s:s+.5,t:f.title,d:f.blurb,act:"flow:"+k});});
  ISSUES.forEach(i=>{const s=score((i.title+" "+i.impact+" "+i.tags.join(" ")).toLowerCase());if(s)out.push({g:"Doc conflicts",s,t:i.id+" · "+i.title,d:i.impact,act:"health"});});
  ARTICLES.forEach(a=>{const s=score((a.t+" "+a.tags.join(" ")).toLowerCase());if(s)out.push({g:"Epoch articles",s,t:a.t,d:"epochbatteries.com",url:a.url||SOURCES[a.s].url});});
  if(/warrant|claim|covered|rma/.test(l)) out.push({g:"Policy",s:2,t:"Warranty check",d:"Coverage dates, exclusions, claim steps",act:"warranty"});
  FAQS.forEach(f=>{const s=score((f.q+" "+f.tags.join(" ")).toLowerCase());if(s)out.push({g:"Verified answers",s:s+.3,t:f.q,d:f.a.slice(0,110)+"…",act:"answer:"+f.id});});
  return out.sort((a,b)=>b.s-a.s).slice(0,14);
}
let hl=-1, curResults=[];
function showResults(){
  const q=$("#q").value; curResults=searchIndex(q); hl=-1;
  const box=$("#results");
  if(!q.trim()){box.classList.remove("open");return;}
  const groups={}; curResults.forEach((r,i)=>{(groups[r.g]=groups[r.g]||[]).push([r,i]);});
  box.innerHTML = curResults.length?Object.entries(groups).map(([g,rs])=>`<h6>${g}</h6>${rs.map(([r,i])=>`<button data-ri="${i}"><div class="t">${esc(r.t)}</div><div class="d">${esc(r.d)}</div></button>`).join("")}`).join(""):`<div style="padding:14px" class="muted">No matches. That gap is logged for the next content update.</div>`;
  box.classList.add("open");
}
function doLink(act){
  if(!act) return;
  const [k,...rest]=act.split(":"); const a=rest.join(":");
  if(k==="product"){ptab="overview";go("product",a);}
  else if(k==="flow"){flowState={id:a,node:"start",trail:[]};go("troubleshoot",a);}
  else if(k==="builder"){go("builder",a||null);}
  else if(k==="answer"){const f=FAQS.find(x=>x.id===a);ansCat=f?f.cat:"all";go("answers");setTimeout(()=>document.getElementById("ans-"+a)?.scrollIntoView({block:"center"}),30);}
  else go(k);
}
function pick(i){
  const r = curResults[i]; if(!r) return;
  $("#results").classList.remove("open"); $("#q").blur();
  if(r.url) window.open(r.url,"_blank","noopener"); else doLink(r.act);
}

/* ---------- Main render + events ---------- */
function render(){
  renderNav();
  $("#results").classList.remove("open");
  const fn=V[route.view]||V.home;
  const prevTabs=document.querySelector("#view .tabs"), prevLeft=prevTabs?prevTabs.scrollLeft:0;
  $("#view").innerHTML = fn(route.arg);
  keepTabInView(prevLeft);
}
/* Re-rendering rebuilds the tab strip, which resets its scroll. Start where it was, then bring the selected tab into view. */
function keepTabInView(prevLeft){
  const strip=document.querySelector("#view .tabs"); if(!strip) return;
  strip.scrollLeft=prevLeft;
  const sel=strip.querySelector('[aria-selected="true"]'); if(!sel) return;
  const l=sel.getBoundingClientRect().left-strip.getBoundingClientRect().left+strip.scrollLeft, r=l+sel.offsetWidth, pad=24;
  let to=strip.scrollLeft;
  if(l-pad<strip.scrollLeft) to=l-pad;
  else if(r+pad>strip.scrollLeft+strip.clientWidth) to=r+pad-strip.clientWidth;
  if(to!==strip.scrollLeft) strip.scrollTo({left:Math.max(0,to),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}
document.addEventListener("click",e=>{
  const t=e.target.closest("[data-go],[data-prod],[data-flow],[data-f],[data-ptab],[data-next],[data-restart],[data-link],[data-build],[data-acat],[data-copyans],[data-copylink],[data-ri],[data-tonotes],#copy,#theme");
  if(!t) {if(!e.target.closest(".search")) $("#results").classList.remove("open"); return;}
  if(t.tagName==="A") e.preventDefault();
  if(t.id==="theme"){const r=document.documentElement;const dark=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;r.dataset.theme=dark?"light":"dark";try{localStorage.setItem("esd-theme",r.dataset.theme)}catch(_){}
    return;}
  if(t.id==="copy"){const txt=$("#noteout").textContent;(navigator.clipboard?.writeText(txt)||Promise.reject()).then(()=>$("#copied").textContent="Copied.").catch(()=>{const r=document.createRange();r.selectNodeContents($("#noteout"));getSelection().removeAllRanges();getSelection().addRange(r);$("#copied").textContent="Selected. Press Ctrl/Cmd+C.";});return;}
  if(t.dataset.go) return go(t.dataset.go);
  if(t.dataset.prod){ptab="overview";return go("product",t.dataset.prod);}
  if(t.dataset.flow){flowState={id:t.dataset.flow,node:"start",trail:[]};return go("troubleshoot",t.dataset.flow);}
  if(t.dataset.f){const [k,v]=t.dataset.f.split(":");if(k==="feat"){filt.feat.has(v)?filt.feat.delete(v):filt.feat.add(v);}else filt[k]=v;return render();}
  if(t.dataset.ptab){ptab=t.dataset.ptab;return render();}
  if(t.dataset.next){let nx=t.dataset.next;flowState.trail.push(t.dataset.label);if(nx.startsWith("@")){flowState={id:nx.slice(1),node:"start",trail:[]};return go("troubleshoot",flowState.id);}flowState.node=nx;return render();}
  if(t.dataset.restart){flowState.node="start";flowState.trail=[];return render();}
  if(t.dataset.link) return doLink(t.dataset.link);
  if(t.dataset.build){bank.sku=t.dataset.build;return go("builder");}
  if(t.dataset.acat){ansCat=t.dataset.acat;return render();}
  if(t.dataset.copyans){return copyText(faqReply(FAQS.find(f=>f.id===t.dataset.copyans)),t);}
  if(t.dataset.copylink){const base=(location.protocol.startsWith("http")?location.href.replace(/[#?].*$/,"").replace(/[^/]*$/,""):"https://support.epochbatteries.example/");return copyText(base+HELP+"#"+t.dataset.copylink,t);}
  if(t.dataset.ri!==undefined) return pick(t.dataset.ri==="ask"?"ask":+t.dataset.ri);
  if(t.dataset.tonotes){const f=FLOWS[flowState.id],n=f.nodes[flowState.node];notes.flow=f.title+" → "+n.title;notes.tried=flowState.trail.join(" › ");if(!notes.symptom)notes.symptom=f.blurb;return go("notes");}
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id==="q") return showResults();
  if(t.dataset.n!==undefined){notes[t.dataset.n]=t.value; if(t.tagName==="SELECT") render(); else { $("#noteout").textContent = V.notes().match(/<div class="out" id="noteout">([\s\S]*?)<\/div>/)[1].replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&amp;/g,"&"); } return;}
  if(t.id==="b-sku"){bank.sku=t.value;return render();}
  if(["b-s","b-p","b-load"].includes(t.id)){bank[{"b-s":"s","b-p":"p","b-load":"load"}[t.id]]=Math.max(t.id==="b-load"?0:1,+t.value||0);const pos=t.id;render();const el=document.getElementById(pos);el.focus();try{el.setSelectionRange?.(99,99)}catch(_){}return;}
  if(t.id==="b-inv"){bank.inv=t.checked;return render();}
  if(t.id.startsWith("w-")){wform[{"w-grp":"grp","w-date":"date","w-proof":"proof"}[t.id]]=t.value;return render();}
});
document.addEventListener("keydown",e=>{
  if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$("#q").focus();return;}
  if(document.activeElement.id==="q"){
    const btns=[...document.querySelectorAll("#results button[data-ri]")];
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();hl=Math.max(0,Math.min(btns.length-1,hl+(e.key==="ArrowDown"?1:-1)));btns.forEach((b,i)=>b.classList.toggle("hl",i===hl));btns[hl]?.scrollIntoView({block:"nearest"});}
    if(e.key==="Enter"){e.preventDefault();const b=btns[hl>=0?hl:0];if(b)pick(b.dataset.ri==="ask"?"ask":+b.dataset.ri);}
    if(e.key==="Escape"){$("#results").classList.remove("open");e.target.blur();}
  }
});
try{const th=localStorage.getItem("esd-theme");if(th)document.documentElement.dataset.theme=th;}catch(_){}
function fromHash(){const h=(location.hash||"").slice(1);if(h){const [v,a]=h.split("/");if(V[v]){route={view:v,arg:a?decodeURIComponent(a):null};if(v==="troubleshoot"&&a&&FLOWS[a])flowState={id:a,node:"start",trail:[]};}}render();}
window.addEventListener("hashchange",fromHash);fromHash();
