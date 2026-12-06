// People grids: opening a bio makes that card two rows tall. Only the cards below it in the
// same column move down one place; the rest of the row keeps its height and position.
// Works on any grid with class "people" or "team" whose cards contain a <details> bio.
(function () {
  var grids = Array.prototype.filter.call(document.querySelectorAll('.people, .team'), function (g) { return g.querySelector('details'); });
  if (!grids.length) return;
  function anyOpen(grid) { return !!grid.querySelector('details[open]'); }

  function cards(grid) {
    return Array.prototype.filter.call(grid.children, function (el) { return !el.hidden; });
  }

  function layout(grid) {
    var items = cards(grid);
    var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length;

    // reset so we can measure natural (closed) card heights
    Array.prototype.forEach.call(grid.children, function (el) {
      el.style.gridColumn = ''; el.style.gridRow = ''; el.style.overflowY = '';
    });
    grid.style.gridAutoRows = '';
    grid.style.gridAutoFlow = '';
    if (cols < 2) return;                 // one column (phones): bios simply open below

    // measure every card at its own content height (not stretched to its row-mates)
    grid.style.alignItems = 'start';
    var rowH = 0;
    items.forEach(function (el) {
      var d = el.querySelector('details');
      var bio = d && d.open ? d.querySelector(':scope > :not(summary)') : null;
      var h = el.offsetHeight - (bio ? bio.offsetHeight : 0);
      if (h > rowH) rowH = h;
    });
    grid.style.alignItems = '';

    grid.style.gridAutoRows = rowH + 'px';
    grid.style.gridAutoFlow = 'row dense';  // each card stays in its column, filling the first free row
    items.forEach(function (el, i) {
      var d = el.querySelector('details');
      el.style.gridColumn = String((i % cols) + 1);
      if (d && d.open) {
        el.style.gridRow = 'span 2';
        el.style.overflowY = 'auto';        // very long bios scroll inside the card
      }
    });
  }

  function layoutAll() { grids.forEach(layout); }

  grids.forEach(function (grid) {
    grid.addEventListener('toggle', function () { layout(grid); }, true);
    // re-run when a filter hides or shows cards
    new MutationObserver(function () { layout(grid); })
      .observe(grid, { subtree: false, childList: true, attributes: true, attributeFilter: ['hidden'], attributeOldValue: false });
    Array.prototype.forEach.call(grid.children, function (el) {
      new MutationObserver(function () { layout(grid); }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
    });
  });

  // No work on page load: the normal grid is correct until someone opens a bio.
  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () { grids.forEach(function (g) { if (anyOpen(g) || g.style.gridAutoRows) layout(g); }); }, 120);
  });
  // arriving with a link to a person (people.html#name) opens their bio, so lay out once fonts are ready
  if (location.hash && document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAll);
})();
