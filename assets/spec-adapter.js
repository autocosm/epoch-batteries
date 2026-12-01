/* Turns a schema spec record (data/specs/<SKU>.spec.json) into the flat product
   object the two interfaces display. Every displayed value is formatted from the
   record, never stored twice. Also exposes the page citation behind each value.
   Runs in the browser (window.SpecAdapter) and in Node for tests (module.exports). */
(function(root){
  const n = (x, unit) => typeof x !== "number" ? x
    : (unit === "V" && Number.isInteger(Math.round(x * 1e6) / 1e5) ? (x < 0 ? "−" : "") + Math.abs(x).toFixed(1)
    : (x < 0 ? "−" : "") + Math.abs(x).toLocaleString("en-US", {maximumFractionDigits: 3}));
  const has = (o, ...k) => k.every(x => o && o[x] != null);

  function fmtQ(q){
    if(!q) return null;
    const u = q.unit === "%" || q.unit === "%/month" ? q.unit : " " + q.unit;
    let s = q.value != null ? n(q.value, q.unit) + u
      : has(q,"min","max") ? n(q.min, q.unit) + "–" + n(q.max, q.unit) + u
      : q.min != null ? "≥ " + n(q.min, q.unit) + u : "≤ " + n(q.max, q.unit) + u;
    if(q.qualifier === "at-least") s = "≥ " + s;
    else if(q.qualifier === "max" && q.value != null) s = "≤ " + s;
    else if(q.qualifier === "approx") s = "~" + s;
    return s;
  }
  function fmtTemp(q){ return q ? (has(q,"min","max") ? `${n(q.min)} ${q.unit} to ${n(q.max)} ${q.unit}` : fmtQ(q)) : null; }
  function fmtDur(s){ return s >= 120 && s % 60 === 0 ? (s/60) + " min" : s < 0.001 ? Math.round(s*1e6) + " µs" : s < 1 ? Math.round(s*1e3) + " ms" : s + " s"; }
  function fmtPeak(q){
    const c = q.conditions || {};
    let s = n(q.value ?? q.max) + " A";
    if(c.durationS != null) s += " / " + fmtDur(c.durationS);
    if(c.text && c.text.length <= 30 && !/for up to|^total$|per module/i.test(c.text)) s += " (" + c.text + ")";
    return s;
  }
  function fmtSetting(st){
    if(!st) return null;
    const u = st.unit ? " " + st.unit : "";
    switch(st.mode){
      case "value": return n(st.value, st.unit) + u + (st.text ? " (" + st.text + ")" : "");
      case "range": return n(st.min, st.unit) + "–" + n(st.max, st.unit) + u + (st.text ? " (" + st.text + ")" : "");
      case "disabled": return st.unit === "mV/°C" ? "0 mV/°C (off)" : "Disabled";
      case "disabled-preferred": return "Disabled (preferred)" + (st.min != null ? ` or ${n(st.min, st.unit)}–${n(st.max, st.unit)}${u}` : st.value != null ? ` or ${n(st.value, st.unit)}${u}` : "");
      case "not-stated": return "Not stated";
      default: return st.text || null;
    }
  }
  function fmtProt(p){
    if(!p) return null;
    const one = q => {
      let s = fmtQ(q);
      const c = q.conditions || {};
      if(c.per === "cell") s += "/cell";
      if(q.alt) s += " (" + q.alt + ")";
      if(c.durationS != null) s += " @ " + fmtDur(c.durationS);
      return s;
    };
    if(p.trigger){
      let s = one(p.trigger);
      if(p.delay) s += ", " + fmtQ(p.delay).replace(/^≤ /, "");
      if(p.release) s += " · release " + one(p.release);
      return s;
    }
    return p.behavior || null;
  }
  function fmtCycles(list){
    if(!list || !list.length) return null;
    const e = list[0], c = e.conditions || {};
    let s = n(e.cycles) + "+";
    if(e.endOfLifeCapacityPct) s += " to " + e.endOfLifeCapacityPct + "%";
    const extra = [c.cRate, c.depthOfDischargePct != null ? c.depthOfDischargePct + "% DoD" : null].filter(Boolean);
    if(extra.length) s += " (" + extra.join(", ") + ")";
    return s;
  }
  function fmtDims(d){
    if(!d) return null;
    const u = d.length.unit;
    let s = [d.length, d.width, d.height].map(q => n(q.value)).join(" × ") + " " + u;
    const notes = [];
    if(d.lengthAtHandles) notes.push(n(d.lengthAtHandles.value) + " " + d.lengthAtHandles.unit + " at handles");
    if(d.length.note) notes.push(d.length.note);
    return notes.length ? s + " (" + notes.join("; ") + ")" : s;
  }
  const lbOf = q => !q ? null : q.unit === "lb" ? q.value : q.unit === "kg" ? Math.round(q.value * 2.20462 * 10) / 10 : null;
  const kwhOf = q => !q ? null : q.unit === "kWh" ? q.value : q.unit === "Wh" ? Math.round(q.value / 10) / 100 : null;

  function toProduct(r, docs){
    const g = (path) => path.split(".").reduce((o,k) => o == null ? o : o[k], r);
    const docsOf = (r.documents || []).map(id => docs[id]).filter(Boolean);
    const first = kind => docsOf.find(d => kind.includes(d.kind));
    const CDN = root.CDN || "";
    const rel = d => d ? (d.url.startsWith(CDN) ? d.url.slice(CDN.length) : d.url) : null;
    const ds = first(["datasheet","spec-sheet"]), man = first(["user-manual"]);
    const lifecycle = g("identity.lifecycle");
    const prof = g("charge.profile");
    const prots = g("bms.protections") || [];
    const prot = (...k) => prots.find(p => k.includes(p.kind));
    const ig = (g("communication.integrations") || []);
    const vic = ig.find(i => /victron/i.test(i.platform));
    const pre = ig.map(i => i.precharge).find(Boolean);
    const bt = g("communication.bluetooth"), ports = g("communication.ports") || [];
    const heat = g("thermal.heating");
    const apps = bt && bt.apps;
    const app = apps && apps.length ? apps.join(" / ")
      : bt && bt.present === false ? (ports.length ? "None (" + [...new Set(ports.map(p => p.bus))].join(" / ") + ")" : "None") : null;
    const note = (r.guidance || []).find(x => x.topic === "support note");
    const series = g("configuration.series"), par = g("configuration.parallel");
    const cite = {};
    const c = (key, q) => { const s = q && (q.source || q); if(s && s.doc && docs[s.doc]) cite[key] = {doc: s.doc, page: s.page, printed: s.printed, title: docs[s.doc].title, kind: docs[s.doc].kind, url: docs[s.doc].url + (s.page && docs[s.doc].url.includes(".pdf") ? "#page=" + s.page : "")}; };
    c("v", g("electrical.nominalVoltage")); c("ah", g("electrical.capacity")); c("kwh", g("electrical.energy"));
    c("cont", g("discharge.continuousCurrent")); c("peak", (g("discharge.peakCurrents") || [])[0]);
    c("chg", g("charge.maxCurrent")); c("chgRec", g("charge.recommendedCurrent")); c("cycles", (g("life.cycleLife") || [])[0]);
    c("lb", g("mechanical.weight")); c("dims", g("mechanical.dimensions.length")); c("maxS", series); c("maxP", par);
    const charging = prof ? {
      bulk: fmtSetting(prof.bulkAbsorbVoltage) || "Not stated",
      absorb: (prof.absorption && (prof.absorption.rule || (prof.absorption.maxTime && ("Up to " + fmtQ(prof.absorption.maxTime).replace(/^≤ /, ""))))) || "Not stated",
      float: fmtSetting(prof.float) || "Not stated",
      rebulk: fmtSetting(prof.rebulkVoltage) || "Not stated",
      eq: fmtSetting(prof.equalization) || "Not stated",
      tc: fmtSetting(prof.temperatureCompensation) || "Not stated",
      max: fmtSetting(prof.maxVoltage) || (g("electrical.maxChargeVoltage") ? fmtQ(g("electrical.maxChargeVoltage")) : "Not stated"),
      src: ((prof.bulkAbsorbVoltage || prof.float || prof.absorption || {}).source || {}).doc || (ds && ds.id),
      cite: Object.fromEntries(["bulkAbsorbVoltage","float","rebulkVoltage","equalization","temperatureCompensation","maxVoltage","absorption"].filter(k => prof[k] && prof[k].source).map(k => [k, prof[k].source]))
    } : null;
    const tc = g("thermal.charge"), td = g("thermal.discharge");
    const bms = prots.length ? {
      ov: fmtProt(prot("cell-overvoltage","pack-overvoltage")) || "Not printed",
      uv: fmtProt(prot("cell-undervoltage","pack-undervoltage")) || "Not printed",
      occ: fmtProt(prot("charge-overcurrent")) || "Not printed",
      ocd: fmtProt(prot("discharge-overcurrent")) || "Not printed",
      sc: fmtProt(prot("short-circuit")) || "Not printed",
      fuse: g("bms.fuse") ? [fmtQ(g("bms.fuse.rating")), g("bms.fuse.type")].filter(Boolean).join(" ") || "Integrated" : "Not printed",
      tchg: fmtTemp(tc) ? fmtTemp(tc) + (heat && heat.chargeResumesAt ? " · resumes " + fmtQ(heat.chargeResumesAt) : "") : (fmtProt(prot("charge-low-temp")) || "Not printed"),
      tdis: fmtTemp(td) || "Not printed",
      heater: !heat ? "Not stated" : !heat.present ? "No heater" : ["Self-heating", heat.lowestAmbientForCharging && "charges from " + fmtQ(heat.lowestAmbientForCharging) + " ambient", heat.chargeResumesAt && "charging resumes at " + fmtQ(heat.chargeResumesAt)].filter(Boolean).join("; "),
      src: (prots[0].source || {}).doc
    } : null;
    return {
      sku: r.sku, name: g("identity.name"),
      series: lifecycle === "recertified" ? "Recertified" : g("identity.series"),
      v: g("electrical.nominalVoltage.value") ?? null, ah: g("electrical.capacity.value") ?? null, kwh: kwhOf(g("electrical.energy")) ?? (has(g("electrical.nominalVoltage"),"value") && has(g("electrical.capacity"),"value") ? Math.round(g("electrical.nominalVoltage.value") * g("electrical.capacity.value") / 10) / 100 : null),
      cont: g("discharge.continuousCurrent.value") ?? null,
      peak: (g("discharge.peakCurrents") || []).map(fmtPeak).join(" · ") || null,
      chg: g("charge.maxCurrent.value") ?? null, chgRec: g("charge.recommendedCurrent.value") ?? null,
      maxS: series ? (series.allowed === "no" ? 0 : series.max ?? null) : null, maxP: par ? par.max ?? null : null,
      ip: g("mechanical.ipRating") ?? null, lb: lbOf(g("mechanical.weight")), dims: fmtDims(g("mechanical.dimensions")),
      group: g("mechanical.caseGroup") ?? null,
      heat: heat ? heat.present : null, bt: bt ? bt.present : null, victron: !!vic, crank: g("discharge.cranking.rated") ?? null,
      app, price: g("listing.priceUsd") ?? null, reviews: g("listing.reviews") ?? null,
      cycles: fmtCycles(g("life.cycleLife")), war: g("warranty.group"),
      slug: (g("identity.productPage") || "").split("/products/")[1] || null,
      manual: rel(man), ds: rel(ds), src: (ds || docsOf[0] || {}).id,
      note: note ? note.text : undefined,
      charging, bms,
      victronSteps: vic && vic.steps ? vic.steps : undefined,
      precharge: pre ? {r: pre.resistor, hold: (pre.hold && (pre.hold.note || fmtQ(pre.hold))), with: (pre.validatedWith || [])[0], inrush: pre.expectedInrush} : undefined,
      cite, docs: docsOf, status: g("review.status"), openConflicts: g("review.openConflicts") || [], spec: r
    };
  }
  function docLabel(d){
    if(d.kind === "product-page") return "Product page: " + d.title.replace(/ product page$/, "") + " (read " + d.retrieved + ")";
    const kinds = {"datasheet": "datasheet", "spec-sheet": "spec sheet", "user-manual": "user manual"};
    if(kinds[d.kind] && d.skus && d.skus.length === 1) return d.skus[0] + " " + kinds[d.kind] + (d.revision ? " " + d.revision : "");
    return d.title + (d.revision && !d.title.includes(d.revision) ? " " + d.revision : "");
  }
  const api = {toProduct, docLabel, fmtQ, fmtSetting};
  if(typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SpecAdapter = api;
})(typeof window !== "undefined" ? window : globalThis);
