// Visitor statistics for the FLAME site. Fill in the IDs below; a service with an empty ID is not loaded.
// The IDs are public by design: they appear in the page source of every site that uses these services.
//
//   StatCounter (city-level locations): statcounter.com -> Add Project -> website https://flame-neurips2026.github.io
//     -> choose the invisible counter -> copy the two numbers from the code it shows: sc_project and sc_security.
//   GoatCounter (lifetime totals, regions, clicks; no cookies): goatcounter.com/signup -> pick a code, for example
//     flame-neurips2026 (your dashboard is then https://flame-neurips2026.goatcounter.com) -> put that code below.
window.FLAME_STATS = {
  statcounterProject: '',     // e.g. '13012345'
  statcounterSecurity: '',    // e.g. 'a1b2c3d4'
  goatcounter: '',            // e.g. 'flame-neurips2026'
};

(function () {
  'use strict';
  const C = window.FLAME_STATS;
  window.flameEvent = function () {};
  // local previews are never counted
  if (location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)) return;
  const add = (src, attrs) => {
    const s = document.createElement('script'); s.async = true; s.src = src;
    for (const k in attrs || {}) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s);
  };
  if (C.statcounterProject && C.statcounterSecurity) {
    window.sc_project = Number(C.statcounterProject); window.sc_invisible = 1; window.sc_security = C.statcounterSecurity;
    add('https://www.statcounter.com/counter/counter.js');
  }
  if (C.goatcounter) {
    add('https://gc.zgo.at/count.js', { 'data-goatcounter': `https://${C.goatcounter}.goatcounter.com/count` });
    // named clicks (teaser plays and so on); links and buttons with data-goatcounter-click are counted by count.js itself
    window.flameEvent = (name) => { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) { /* ignore */ } };
  }
  // Links shared with ?ref=linkedin, ?ref=x, ... are credited to that source. Once counted, the tag is dropped from the
  // address bar so that a copied link is not credited to the wrong place.
  if (/[?&](ref|utm_source)=/.test(location.search)) {
    setTimeout(() => { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* ignore */ } }, 4000);
  }
})();
