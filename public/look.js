// Sets the light or dark look before the page draws, so it doesn't flash the wrong one.
// Light is the usual look; "system" follows Windows (or the device), and changes with it.
// Saved per browser. The key keeps its old name so an earlier light/dark choice carries over.
(function () {
  var look = 'light';
  try {
    look = localStorage.getItem('tracklist-theme') || 'light';
  } catch (e) {
    // storage blocked: keep the usual look
  }
  if (look !== 'dark' && look !== 'system') look = 'light';
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function apply() {
    var choice = document.documentElement.getAttribute('data-look');
    var dark = choice === 'dark' || (choice === 'system' && media && media.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
  document.documentElement.setAttribute('data-look', look);
  apply();
  if (media && media.addEventListener) media.addEventListener('change', apply);
  // app.js calls this when the Look box changes.
  window.applyLook = function (choice) {
    document.documentElement.setAttribute('data-look', choice);
    apply();
    try { localStorage.setItem('tracklist-theme', choice); } catch (e) { /* storage blocked: just this visit */ }
  };
})();
