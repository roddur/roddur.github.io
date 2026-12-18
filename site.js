// Theme toggle, active-section highlighting, and copy buttons.
(function () {
  var root = document.documentElement;

  // ----- theme -----
  var toggle = document.querySelector('.theme-toggle');
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function label() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    toggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    toggle.title = 'Switch to ' + next + ' theme';
  }
  if (toggle) {
    label();
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      label();
    });
  }

  // ----- active section in the nav -----
  var links = Array.prototype.slice.call(document.querySelectorAll('.topnav__links a'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  var sections = links
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);
  function setActive(id) {
    links.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (byId[id]) {
      byId[id].setAttribute('aria-current', 'true');
      var bar = byId[id].closest('.topnav__links');
      if (bar && bar.scrollWidth > bar.clientWidth) {
        bar.scrollTo({ left: byId[id].offsetLeft - 16, behavior: 'smooth' });
      }
    }
  }
  function onScroll() {
    var y = window.scrollY + 120;
    var active = null;
    sections.forEach(function (s) { if (s.offsetTop <= y) active = s.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      active = sections[sections.length - 1].id;
    }
    setActive(active);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }
  }, { passive: true });
  onScroll();

  // ----- copy buttons for install commands -----
  document.querySelectorAll('code.install').forEach(function (code) {
    var row = document.createElement('div');
    row.className = 'install-row';
    code.parentNode.insertBefore(row, code);
    row.appendChild(code);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy install command');
    row.appendChild(btn);
    btn.addEventListener('click', function () {
      var text = code.textContent;
      var done = function () {
        btn.textContent = 'Copied';
        btn.classList.add('is-done');
        setTimeout(function () { btn.textContent = 'Copy'; btn.classList.remove('is-done'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var r = document.createRange();
        r.selectNodeContents(code);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
        try { document.execCommand('copy'); done(); } catch (e) {}
        sel.removeAllRanges();
      }
    });
  });
})();
