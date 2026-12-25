/*
  Bewegung der Startseite (de und en). Alles hier ist Zugabe: Ohne dieses Skript
  steht die Seite vollstaendig da, denn ausgeblendet wird erst, wenn HIER die Klasse
  `bewegt` gesetzt ist. Was daraus wird, steht in start.css unter "Bewegung".
*/
(function () {
  var wurzel = document.documentElement;
  var held = document.querySelector('.held-start');

  /*
    Der Auftakt bleibt stehen, das helle Blatt schiebt sich darueber - wie in der App
    das Rezept ueber sein Bild. CSS braucht dafuer seine Hoehe: Ist er hoeher als das
    Fenster (Telefon), darf er erst haften, wenn seine Unterkante im Bild steht. Sonst
    bekaeme man das Geraet nie zu sehen.
  */
  if (held) {
    var messen = function () {
      wurzel.style.setProperty('--held-hoehe', held.offsetHeight + 'px');
    };
    messen();
    if ('ResizeObserver' in window) new ResizeObserver(messen).observe(held);
    /* Wer mit der Tastatur zurueck auf einen verdeckten Knopf springt, soll ihn sehen.
       Der Browser haelt ihn fuer sichtbar, weil er ja haftet. */
    held.addEventListener('focusin', function (e) {
      if (e.target.matches(':focus-visible')) scrollTo(0, 0);
    });
  }

  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  rundgang();

  /*
    Der Rundgang durch die Funktionen. Breit: Das Feld haftet, und der Scrollweg entscheidet,
    welcher Grund dran ist. Schmal: Man wischt, die Balken laufen mit. Bei "Bewegung
    reduzieren" bleiben es breit vier normale Zeilen.
  */
  function rundgang() {
    var weg = document.querySelector('.rundgang');
    if (!weg) return;
    var feld = weg.querySelector('.rundgang-feld');
    var reihe = weg.querySelector('.zuege');
    var zuege = Array.prototype.slice.call(weg.querySelectorAll('.zug'));
    var balken = weg.querySelectorAll('.balken i');
    var breit = matchMedia('(min-width: 48rem) and (min-height: 34rem)');
    var geplant = false;

    function zeichnen() {
      geplant = false;
      var voll;
      if (weg.classList.contains('rollt')) {
        var strecke = weg.offsetHeight - feld.offsetHeight;
        var oben = parseFloat(getComputedStyle(feld).top);
        var p = (oben - weg.getBoundingClientRect().top) / strecke;
        var dran = Math.min(zuege.length - 1, Math.floor(Math.max(0, Math.min(1, p)) * zuege.length));
        /* Der erste Balken laeuft erst los, wenn man das Feld auch sieht. */
        voll = feld.getBoundingClientRect().top < innerHeight * 0.45 ? dran + 1 : 0;
        zuege.forEach(function (z, i) {
          z.classList.toggle('aktiv', i === dran);
          z.classList.toggle('war', i < dran);
        });
      } else {
        var rest = reihe.scrollWidth - reihe.clientWidth;
        voll = 1 + Math.round((rest > 0 ? reihe.scrollLeft / rest : 0) * (zuege.length - 1));
      }
      /* Ganz oder gar nicht: Liefe der Balken mit dem Scrollweg mit, bliebe er fast
         immer irgendwo in der Mitte stehen (Rueckmeldung vom 25.12.2026). */
      balken.forEach(function (b, i) { b.classList.toggle('voll', i < voll); });
    }
    function planen() {
      if (!geplant) { geplant = true; requestAnimationFrame(zeichnen); }
    }
    function einrichten() {
      weg.classList.toggle('rollt', breit.matches && !ruhig);
      zeichnen();
    }
    einrichten();
    breit.addEventListener('change', einrichten);
    addEventListener('scroll', planen, { passive: true });
    addEventListener('resize', planen);
    reihe.addEventListener('scroll', planen, { passive: true });
  }

  if (ruhig ||
      !('IntersectionObserver' in window)) return;

  /* Ueberschriften kommen Wort fuer Wort. Nur reiner Text wird zerlegt. */
  document.querySelectorAll('.blatt-seite h2').forEach(function (h) {
    if (h.children.length || h.closest('.rundgang')) return;
    var worte = h.textContent.trim().split(/[ \n]+/);
    h.textContent = '';
    worte.forEach(function (wort, i) {
      var s = document.createElement('span');
      s.className = 'wort';
      s.style.setProperty('--w', i);
      s.textContent = wort;
      if (i) h.append(' ');
      h.append(s);
    });
    h.classList.add('worte');
  });

  var teile = document.querySelectorAll([
    '.augenbraue', '.blatt-seite h2', '.blatt-seite .gross', '.staerke',
    '.store-badge', '.plan', '.blatt', '.pfeil', '.zutaten li', '.schritte li',
    '.rundgang', '.stimme'
  ].join(','));
  teile = Array.prototype.filter.call(teile, function (t) {
    return !t.parentElement.closest('.rundgang');
  });

  var beobachter = new IntersectionObserver(function (eintraege) {
    var n = 0;
    eintraege.forEach(function (e) {
      var vorbei = e.boundingClientRect.top < 0;
      if (!e.isIntersecting && !vorbei) return;
      /* Was gleichzeitig ins Bild kommt, laeuft gestaffelt ein. Was nach einem Sprung
         schon oberhalb liegt, steht sofort da. */
      e.target.style.setProperty('--warten', vorbei ? '0ms' : Math.min(n++ * 70, 900) + 'ms');
      e.target.classList.add('da');
      beobachter.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  teile.forEach(function (t) { t.classList.add('auftritt'); });
  wurzel.classList.add('bewegt');
  teile.forEach(function (t) { beobachter.observe(t); });
})();
