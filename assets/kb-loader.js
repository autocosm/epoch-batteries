/* Loads the shared knowledgebase (data/*.json), exposes it to the page,
   then starts the page's app script (named in data-app on this tag).
   Both interfaces use this same loader and the same JSON files.
   Products come from the schema spec records in data/specs/ (one file per model,
   listed in data/specs/index.json). spec-adapter.js formats each record for display,
   and every document a record cites comes from the registry in data/documents.json. */
(function(){
  const me = document.currentScript;
  const base = new URL("../data/", me.src);
  const files = ["meta","sources","specs/index","documents","conflicts","warranty","issues","articles","flows","faqs","bank-rules"];
  const get = f => fetch(new URL(f+".json", base)).then(r=>{ if(!r.ok) throw new Error(f+".json: HTTP "+r.status); return r.json(); });
  Promise.all(files.map(get)).then(([meta,sources,index,documents,conflicts,warranty,issues,articles,flows,faqs,bank])=>
    Promise.all(index.map(sku => get("specs/"+sku+".spec"))).then(specs=>[meta,sources,specs,documents,conflicts,warranty,issues,articles,flows,faqs,bank])
  ).then(([meta,sources,specs,documents,conflicts,warranty,issues,articles,flows,faqs,bank])=>{
    window.CDN = meta.cdn;
    const DOCS = Object.fromEntries(documents.map(d=>[d.id,d]));
    // every registered document can be cited with the same source chips as the older source list
    documents.forEach(d=>{ if(!sources[d.id]) sources[d.id] = {label: SpecAdapter.docLabel(d), url: d.url}; });
    Object.assign(window, {
      KB_META: meta, SITE: meta.site, CDN: meta.cdn, SUPPORT: meta.support,
      SOURCES: sources, DOCS, SPECS: specs, CONFLICTS: conflicts,
      PRODUCTS: specs.map(s=>SpecAdapter.toProduct(s, DOCS)),
      WARRANTY: warranty.groups, EXCLUSIONS: warranty.exclusions, CLAIM: warranty.claimSteps,
      ISSUES: issues, ARTICLES: articles,
      FLOWS: flows.flows, CUST: flows.customerWording,
      FAQ_CATS: faqs.categories, FAQS: faqs.faqs,
      TOLERANCE: bank.voltageMatchTolerance.map(t=>[t.bank, t.tolerance, t.note])
    });
    const s = document.createElement("script");
    s.src = me.dataset.app;
    document.body.appendChild(s);
  }).catch(err=>{
    const local = location.protocol === "file:";
    document.body.insertAdjacentHTML("afterbegin",
      `<div role="alert" style="margin:16px;padding:14px 16px;border-radius:12px;background:#fdecea;color:#5f1a12;font:15px/1.5 system-ui,sans-serif">
        <b>The knowledgebase data could not be loaded.</b><br>
        ${local ? "Browsers block data files on pages opened straight from disk. From the repository folder, run <code>python3 -m http.server</code> and open <code>http://localhost:8000/</code>."
                : "Check that the <code>data/</code> folder is published next to this page. ("+String(err.message).replace(/</g,"&lt;")+")"}
      </div>`);
  });
})();
