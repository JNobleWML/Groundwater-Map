// Site menu: three-bar button at the top left of the bar, opening a drawer of pages.
(function () {
  var PAGES = [
    ['./', 'Groundwater map', 'Depth to watertable, site checks and reports'],
    ['method.html', 'Method and accuracy', 'How the model is built and how well it fits'],
    ['towns.html', 'Town groundwater constraints', 'Regional towns screened for septic separation'],
    ['trends.html', 'Watertable trends', 'How watertables have changed since 1975–1999']
  ];
  var css = '.mnb{flex:none;width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:10px;background:transparent;color:inherit;cursor:pointer;margin-right:2px}' +
    '.mnb:hover{background:rgba(127,127,127,.14)}.mnb:focus-visible,.mnd a:focus-visible,.mnx:focus-visible{outline:2px solid #2f6f8f;outline-offset:2px}' +
    '.mnb svg{width:22px;height:22px}' +
    '.mnk{position:fixed;inset:0;z-index:4000;background:rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .18s}' +
    '.mnd{position:fixed;top:0;left:0;bottom:0;z-index:4001;width:min(320px,86vw);background:#fff;color:#1c1f22;box-shadow:2px 0 18px rgba(0,0,0,.18);transform:translateX(-102%);transition:transform .2s ease;display:flex;flex-direction:column;font-family:inherit}' +
    '.mn-open .mnk{opacity:1;pointer-events:auto}.mn-open .mnd{transform:none}' +
    '.mnh{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 12px 20px;border-bottom:1px solid #e3e1dc;font-weight:700;font-size:16px}' +
    '.mnx{width:40px;height:40px;border:0;border-radius:10px;background:transparent;font-size:26px;line-height:1;cursor:pointer;color:inherit}.mnx:hover{background:#f0eee9}' +
    '.mnd nav{display:flex;flex-direction:column;padding:10px}' +
    '.mnd a{display:block;padding:12px 14px;border-radius:10px;text-decoration:none;color:#1c1f22;margin-bottom:2px}' +
    '.mnd a b{display:block;font-size:15.5px;font-weight:600}.mnd a span{display:block;font-size:13px;color:#5f6368;margin-top:2px}' +
    '.mnd a:hover{background:#f0eee9}.mnd a[aria-current]{background:#1c1f22;color:#fff}.mnd a[aria-current] span{color:#c9cccf}' +
    '.mnf{margin-top:auto;padding:14px 20px;font-size:12px;color:#5f6368;border-top:1px solid #e3e1dc}' +
    '@media(max-width:900px){.bar:has(.find) .mnb{order:0;width:44px;height:44px;border-radius:22px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)}.bar:has(.find) .mnb:hover{background:#f0eee9}}' +
    '@media(prefers-reduced-motion:reduce){.mnk,.mnd{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var here = location.pathname.split('/').pop() || './';
  if (here === 'index.html') here = './';
  var bar = document.querySelector('.bar'); if (!bar) return;
  var btn = document.createElement('button');
  btn.className = 'mnb'; btn.type = 'button'; btn.setAttribute('aria-label', 'Open menu');
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mnd');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  bar.insertBefore(btn, bar.firstChild);

  var k = document.createElement('div'); k.className = 'mnk';
  var d = document.createElement('div'); d.className = 'mnd'; d.id = 'mnd';
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Pages');
  d.innerHTML = '<div class="mnh">WA groundwater screening<button class="mnx" type="button" aria-label="Close menu">×</button></div><nav>' +
    PAGES.map(function (p) { return '<a href="' + p[0] + '"' + (p[0] === here ? ' aria-current="page"' : '') + '><b>' + p[1] + '</b><span>' + p[2] + '</span></a>'; }).join('') +
    '</nav><div class="mnf">WML Consultants · desktop screening only, not a substitute for site investigation</div>';
  document.body.appendChild(k); document.body.appendChild(d);
  d.inert = true;

  function set(o) {
    document.documentElement.classList.toggle('mn-open', o);
    btn.setAttribute('aria-expanded', String(o)); d.inert = !o;
    if (o) d.querySelector('a[aria-current]') ? d.querySelector('a[aria-current]').focus() : d.querySelector('a').focus();
    else btn.focus();
  }
  btn.addEventListener('click', function () { set(true); });
  k.addEventListener('click', function () { set(false); });
  d.querySelector('.mnx').addEventListener('click', function () { set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.documentElement.classList.contains('mn-open')) { e.stopPropagation(); set(false); }
  }, true);
})();
