/* Erklärung zum Durchklicken: Schritt für Schritt wie eine Präsentation.
   Elemente der Zeichnung tragen data-s (erster Schritt) und data-e (letzter Schritt); unter der Zeichnung steht der Text des Schritts.
   Weiter/Zurück per Knopf, Wischen oder Pfeiltasten. */
(function () {
  var D = JSON.parse(document.getElementById('data').textContent), L = D.labels, S = D.steps, N = S.length;
  var els = [].slice.call(document.querySelectorAll('.stg .el'));
  var nx = document.getElementById('nx'), bk = document.getElementById('bk'), cp = document.getElementById('cp'), sg = document.getElementById('sg');
  var k = 0;
  // Safari malt beim Ausblenden einer Ebene nur den Umriss der Schrift neu, nicht den dicken gelben Rand der Markierung:
  // Dann blieben gelbe Reste über und unter dem Satz stehen (Dennis, 19.12.2026). Darum bekommt jede Ebene eine unsichtbare
  // Fläche über die ganze Zeichnung (so wird immer alles neu gemalt), und nach jedem Schritt wird die Zeichnung einmal frisch gemalt.
  var stg = document.querySelector('.stg'), vb = (stg.getAttribute('viewBox') || '0 0 800 450').split(/[\s,]+/), rp = null;
  els.forEach(function (e) {
    if (e.classList.contains('ulx')) return;      // dort muss die Linie das erste Kind bleiben (drawUl)
    var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', vb[0]); r.setAttribute('y', vb[1]); r.setAttribute('width', vb[2]); r.setAttribute('height', vb[3]);
    r.setAttribute('fill', '#fff'); r.setAttribute('fill-opacity', '0'); r.setAttribute('pointer-events', 'none'); r.setAttribute('aria-hidden', 'true');
    e.appendChild(r);
  });
  function neuMalen() {
    clearTimeout(rp);
    rp = setTimeout(function () {
      stg.style.transform = 'translateZ(0)'; void stg.getBoundingClientRect();
      requestAnimationFrame(function () { stg.style.transform = ''; });
    }, 520);                                         // nach dem Überblenden (.45 s in site.css)
  }
  for (var i = 0; i < N; i++) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'seg'; b.setAttribute('aria-label', 'Schritt ' + (i + 1));
    (function (j) { b.onclick = function () { show(j); }; })(i);
    sg.appendChild(b);
  }
  var segs = [].slice.call(sg.children);
  function show(j) {
    k = Math.max(0, Math.min(N - 1, j));
    var s = k + 1;
    els.forEach(function (e) { e.classList.toggle('on', s >= +e.dataset.s && s <= +e.dataset.e); });
    segs.forEach(function (b, t) { b.classList.toggle('sgd', t < k); b.classList.toggle('sgc', t === k); });
    cp.innerHTML = S[k];   // Text in Silbenschrift (vorbereitet in mathe.py)
    bk.disabled = k === 0;
    nx.innerHTML = (k === N - 1 ? L.icAgain + '<span>' + L.again : L.icNext + '<span>' + L.next) + '</span>';
    neuMalen();
  }
  // Textfeld so hoch wie der längste Schritt: dann verschiebt sich beim Weiterklicken nichts
  function fitCap() {
    cp.style.minHeight = '0px';
    var m = 0;
    for (var t = 0; t < N; t++) { cp.innerHTML = S[t]; m = Math.max(m, cp.offsetHeight); }
    cp.style.minHeight = m + 'px';
    cp.innerHTML = S[k];
  }
  // Unterstreichungen (Sachaufgaben): Linie genau unter die Wörter mit data-u legen – die Breite misst der Browser selbst
  function drawUl() {
    [].forEach.call(document.querySelectorAll('.stg .ulx'), function (g) {
      var x0 = Infinity, x1 = -Infinity;
      [].forEach.call(document.querySelectorAll('.stg tspan[data-u="' + g.getAttribute('data-u') + '"]'), function (t) {
        var n = t.getNumberOfChars();
        if (!n || !t.textContent.trim()) return;
        try { x0 = Math.min(x0, t.getStartPositionOfChar(0).x); x1 = Math.max(x1, t.getEndPositionOfChar(n - 1).x); } catch (e) {}
      });
      if (!(x1 > x0)) return;
      var l = g.firstChild || g.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'line'));
      var y = g.getAttribute('data-y');
      l.setAttribute('x1', x0); l.setAttribute('x2', x1); l.setAttribute('y1', y); l.setAttribute('y2', y);
      l.setAttribute('stroke', g.getAttribute('data-c')); l.setAttribute('stroke-width', '4'); l.setAttribute('stroke-linecap', 'round');
    });
  }
  drawUl();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawUl);
  var rt = null;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fitCap, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCap);
  nx.onclick = function () { show(k === N - 1 ? 0 : k + 1); };
  bk.onclick = function () { show(k - 1); };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); if (k < N - 1) show(k + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(k - 1); }
  });
  var x0 = null, y0 = null, st = document.querySelector('.stage');
  st.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  st.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? k + 1 : k - 1);
  }, { passive: true });
  show(0); fitCap();
  window.__erk = { show: show };
})();
