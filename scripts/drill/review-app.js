/* ===== UNIT REVIEW APP: joins the unit trainers above into one review page =====
   Each unit's view called DRILL.boot(PAGE), which the collector kept in REVIEW_PAGES. Here every tab is copied with
   its unit in front of its id (the trainer's own closures keep the original tab), given its unit's notes, and the
   joined page boots with units, three levels (plus Mixed) and rounds of 20. */
(() => {
  const units = [], tabs = [];
  REVIEW.units.forEach(u => {
    const P = REVIEW_PAGES[u.id], ids = [];
    P.tabs.forEach(t => {
      const c = Object.assign({}, t, { id: u.id + '.' + t.id });
      if (!c.notes) c.notes = P.notes;
      if (!c.sep && P.sep) c.sep = P.sep;
      if (P.secText) c.secText = P.secText;
      tabs.push(c); ids.push(c.id);
    });
    units.push(Object.assign({}, u, { tabs: ids }));
  });
  DRILL.boot = REVIEW_BOOT;
  DRILL.boot({ key: REVIEW.key, course: REVIEW.course, title: REVIEW.title, levels: 3, round: 20, units, tabs, sans: REVIEW.sans,
    secText: t => t.secText ? t.secText(t) : 'Section ' + t.sec + ' ' + (t.sep || '—') });
})();
