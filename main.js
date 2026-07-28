/* =============================================================
   Lovescape LLC — interaction layer
   No dependencies. Every behaviour degrades to a fully readable,
   fully usable page if this file never runs.
   ============================================================= */
(function () {
  'use strict';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');

  /* Order matches the mosaic in index.html. */
  var PHOTOS = [
    ['assets/work-palm-bed.jpg',     'Palm and agave bed. Cut, planted and mulched'],
    ['assets/work-poolside.jpg',     'Poolside hedge wall. Trimmed flat and squared'],
    ['assets/work-driveway.jpg',     'Edged driveway line. Palmetto Bay'],
    ['assets/work-corner-lot.jpg',   'Corner lot, front to back. Commercial schedule'],
    ['assets/work-cactus-dusk.jpg',  'Cactus bed at dusk. Cutler Bay'],
    ['assets/work-hedge-pool.jpg',   'Back line, squared up. Ficus cut to a flat face'],
    ['assets/work-crape-myrtle.jpg', 'Mulch ring and back lawn. Pinecrest'],
    ['assets/work-oak-shade.jpg',    'Under the oaks. Cut clean to the walk'],
    ['assets/work-oak-front.jpg',    'Front yard, oak and pavers. Weekly cut and edge'],
    ['assets/work-front-cut.jpg',    'Straight passes. Weekly residential']
  ];

  /* -----------------------------------------------------------
     Entrance shift
     Blocks are only pushed off their resting position once we know
     we can put them back, and a hard failsafe releases everything
     regardless. Nothing is ever hidden — only translated — so even
     a stranded block stays fully readable.
     ----------------------------------------------------------- */
  function rise() {
    var nodes = $$('[data-rise]');
    if (!nodes.length) return;

    var show    = function (el) { el.classList.add('is-in'); };
    var showAll = function () { nodes.forEach(show); };

    if (reduced.matches || !('IntersectionObserver' in window)) { showAll(); return; }

    document.documentElement.classList.add('rise-armed');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.04 });

    nodes.forEach(function (n) { io.observe(n); });

    // Anything already on screen settles straight away.
    var sweep = function () {
      nodes.forEach(function (n) {
        if (!n.classList.contains('is-in') &&
            n.getBoundingClientRect().top < innerHeight * 0.95) show(n);
      });
    };
    sweep();
    addEventListener('scroll', sweep, { passive: true });
    setTimeout(showAll, 2500);
  }

  /* -----------------------------------------------------------
     HUD: rides transparent over the hero, then collapses onto paper
     once the page has moved. The class is the only thing switched —
     every dimension, colour and position lives in the stylesheet, so
     if this never runs the HUD simply stays in its light resting
     state, which is the one that reads over the hero.
     ----------------------------------------------------------- */
  function header() {
    var bar = $('[data-hdr]');
    if (!bar) return;
    var on = null;
    var tick = function () {
      var next = scrollY > 48;
      if (next === on) return;
      on = next;
      bar.classList.toggle('is-scrolled', next);
    };
    tick();
    addEventListener('scroll', tick, { passive: true });
  }

  /* -----------------------------------------------------------
     Nav: mark the section you are actually looking at
     ----------------------------------------------------------- */
  function spy() {
    var links = $$('.hdr__nav a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    var targets = links.map(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) map[el.id] = a;
      return el;
    }).filter(Boolean);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = map[e.target.id];
        if (!a || !e.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove('is-here'); });
        a.classList.add('is-here');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    targets.forEach(function (t) { io.observe(t); });
  }

  /* -----------------------------------------------------------
     Hero video
     The still underneath is the real hero image and always renders,
     so the fold is never empty. The video is fetched only when it
     can actually be used, and fades in over the still once playing.
     ----------------------------------------------------------- */
  var NARROW = 900;
  var isNarrow = function () { return innerWidth < NARROW; };

  function heroVideo() {
    var v = $('[data-hero-vid]');
    if (!v || reduced.matches) return;

    var c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return;

    v.addEventListener('playing', function () { v.classList.add('is-live'); });
    v.addEventListener('error', function () { v.classList.remove('is-live'); });

    var onScreen = true;
    var tryPlay = function () {
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay refused: the still stands in */ });
    };

    // Narrow only. The clip is a phone vertical, so wide screens show the
    // still instead and never fetch the file at all.
    function sync() {
      if (isNarrow()) {
        if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
        if (onScreen) tryPlay();
      } else {
        v.pause();
      }
    }
    sync();
    addEventListener('resize', sync);

    // Stop decoding once the hero has scrolled away.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          onScreen = e.isIntersecting;
          if (onScreen && isNarrow()) tryPlay(); else v.pause();
        });
      }, { threshold: 0.01 }).observe(v);
    }
  }

  /* -----------------------------------------------------------
     Progress dots
     ----------------------------------------------------------- */
  function buildDots(name, count, fill, onPick) {
    var host = $('[data-dots="' + name + '"]');
    if (!host) return null;
    host.textContent = '';
    var dots = [];
    for (var i = 0; i < count; i++) {
      var d = document.createElement(onPick ? 'button' : 'span');
      d.className = 'dot';
      if (onPick) {
        d.type = 'button';
        d.setAttribute('aria-label', 'Go to item ' + (i + 1) + ' of ' + count);
        d.addEventListener('click', (function (n) {
          return function () { onPick(n); };
        })(i));
      }
      var f = document.createElement('span');
      f.className = 'dot__fill';
      d.appendChild(f);
      host.appendChild(d);
      dots.push(d);
    }
    return {
      set: function (idx, dir) {
        dots.forEach(function (d, i) {
          var on = i === idx;
          if (on) {
            // Re-clone the fill so its animation restarts from zero.
            var old = d.firstChild;
            var neo = old.cloneNode(false);
            neo.style.transformOrigin = dir === -1 ? 'right center' : 'left center';
            d.replaceChild(neo, old);
            d.style.setProperty('--fill', fill);
          }
          d.classList.toggle('is-on', on);
        });
      }
    };
  }

  /* -----------------------------------------------------------
     Looping rails (services + work)
     Cards are duplicated in the markup; scrollLeft is normalised around
     the halfway point so a rail can travel forever in either direction
     with no visible jump.
     ----------------------------------------------------------- */
  function rails() {
    $$('[data-rail]').forEach(function (rail) {
      var name  = rail.getAttribute('data-rail');
      var count = parseInt(rail.getAttribute('data-count'), 10) || 0;
      var drift = parseInt(rail.getAttribute('data-drift'), 10) || 1;
      if (!count) return;

      var dots = buildDots(name, count, '3.4s', null);
      var idx = -1, tweening = false, idleAt = 0, lastAt = 0, dirNow = drift;

      // Geometry is cached. offsetLeft / scrollWidth are layout-forcing reads
      // and touch scrolling fires often enough that doing them per event is
      // what makes a rail stutter. Re-measured on load and resize only.
      var cStep = 0, cBase = 0, cWrap = 0, kids = [], rafId = 0;
      var SNAP = 'x mandatory';

      function measure() {
        kids = Array.prototype.slice.call(rail.children);
        cStep = kids.length < 2 ? 0 : kids[1].offsetLeft - kids[0].offsetLeft;
        // scrollLeft that centres card i is cBase + i * cStep. cBase is
        // negative because of the rail's left padding, so the snap grid is NOT
        // at multiples of cStep from zero.
        cBase = kids.length
          ? kids[0].offsetLeft + kids[0].offsetWidth / 2 - rail.clientWidth / 2
          : 0;
        // Distance between a card and its duplicate: exactly count * step.
        cWrap = count * cStep;
      }

      // Fractional card index currently at the centre of the scrollport.
      function at() { return cStep ? (rail.scrollLeft - cBase) / cStep : 0; }

      // One read pass, then one write pass. Interleaving them forces a reflow
      // per card on every frame.
      function focus() {
        if (!kids.length) return;
        var r = rail.getBoundingClientRect();
        var cx = r.left + r.width / 2;
        var denom = r.width * 0.72;
        var n = kids.length, ds = new Array(n), i, b;
        for (i = 0; i < n; i++) {
          b = kids[i].getBoundingClientRect();
          ds[i] = Math.min(1, Math.abs(b.left + b.width / 2 - cx) / denom);
        }
        for (i = 0; i < n; i++) {
          var st = kids[i].style;
          st.transform = 'scale(' + (1 - ds[i] * 0.07).toFixed(3) + ')';
          st.opacity = (1 - ds[i] * 0.42).toFixed(3);
        }
      }

      // Keep the centred card inside [count/2, count*1.5) so there is always a
      // full wrap of runway either side. The shift is an exact multiple of
      // cStep, so wrapping never leaves the snap grid.
      function norm() {
        if (!cStep) return;
        var f = at();
        if (f < count * 0.5) rail.scrollLeft += cWrap;
        else if (f >= count * 1.5) rail.scrollLeft -= cWrap;
      }

      function syncDots() {
        if (!cStep || !dots) return;
        var i = ((Math.round(at()) % count) + count) % count;
        if (i !== idx) { idx = i; dots.set(i, dirNow); }
      }

      var settleT;
      function onScroll() {
        if (!rafId) {
          rafId = requestAnimationFrame(function () {
            rafId = 0;
            focus();
            if (!tweening) syncDots();
          });
        }
        // Rewrap only once momentum has finished; touching scrollLeft
        // mid-flick would kill the user's swipe.
        clearTimeout(settleT);
        settleT = setTimeout(function () {
          if (tweening) return;
          norm(); focus(); syncDots();
        }, 160);
      }

      function advance(dir) {
        if (tweening || !cStep) return;
        norm();
        var from = rail.scrollLeft;
        var to = cBase + (Math.round(at()) + dir) * cStep;
        var max = rail.scrollWidth - rail.clientWidth;
        if (to < 0) to = 0; else if (to > max) to = max;
        if (to === from) return;
        tweening = true;
        rail.style.scrollSnapType = 'none';
        var t0 = performance.now(), dur = 700;
        (function frame(now) {
          var p = Math.min(1, (now - t0) / dur);
          var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          rail.scrollLeft = from + (to - from) * e;
          focus(); syncDots();
          if (p < 1) { requestAnimationFrame(frame); return; }
          norm();
          rail.style.scrollSnapType = SNAP;
          tweening = false;
          focus(); syncDots();
        })(t0);
      }

      rail.addEventListener('scroll', onScroll, { passive: true });

      ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) {
        rail.addEventListener(ev, function (e) {
          idleAt = Date.now();
          rail.style.scrollSnapType = SNAP;
          if (e.touches && e.touches[0]) rail.__x0 = e.touches[0].clientX;
        }, { passive: true });
      });
      rail.addEventListener('touchend', function (e) {
        idleAt = Date.now();
        var dx = e.changedTouches[0].clientX - (rail.__x0 || 0);
        if (Math.abs(dx) > 24) dirNow = dx < 0 ? 1 : -1;
      });
      // Keyboard focus inside the rail must not fight the drift.
      rail.addEventListener('focusin', function () { idleAt = Date.now(); });

      function start() {
        measure();
        // Centre the first card of the second copy: a real snap point in the
        // middle of the loop window.
        rail.scrollLeft = cBase + count * cStep;
        focus(); syncDots();
      }
      // Wait for images so scrollWidth is real, with a timed fallback.
      if (document.readyState === 'complete') setTimeout(start, 60);
      else addEventListener('load', function () { setTimeout(start, 60); });
      setTimeout(start, 900);

      addEventListener('resize', function () { measure(); focus(); });

      if (reduced.matches) return;
      setInterval(function () {
        var now = Date.now();
        if (tweening || now - idleAt < 3200 || now - lastAt < 3400) return;
        var r = rail.getBoundingClientRect();
        if (r.bottom < 60 || r.top > innerHeight - 60) return;
        lastAt = now;
        advance(dirNow);
      }, 260);
    });
  }

  /* -----------------------------------------------------------
     Scroll lock shared by the menu and the lightbox
     ----------------------------------------------------------- */
  var locks = 0;
  function lock(on) {
    locks = Math.max(0, locks + (on ? 1 : -1));
    document.body.style.overflow = locks ? 'hidden' : '';
  }

  /* Keep Tab inside an open dialog. */
  function trap(e, scope) {
    if (!scope) return;
    var f = $$('a[href], button:not([disabled]), input, select, textarea', scope)
      .filter(function (el) { return el.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* -----------------------------------------------------------
     Mobile menu
     ----------------------------------------------------------- */
  function menu() {
    var root = $('[data-menu]');
    var burger = $('[data-burger]');
    if (!root || !burger) return;
    var timer, open = false;

    function setOpen(next) {
      if (next === open) return;
      open = next;
      burger.setAttribute('aria-expanded', String(next));
      clearTimeout(timer);
      lock(next);

      if (next) {
        root.hidden = false;
        timer = setTimeout(function () { root.classList.add('is-in'); }, 20);
        setTimeout(function () {
          var first = $('.mm__nav a', root);
          if (first) first.focus();
        }, 300);
      } else {
        root.classList.remove('is-in');
        timer = setTimeout(function () { root.hidden = true; }, 440);
        burger.focus();
      }
    }

    burger.addEventListener('click', function () { setOpen(true); });
    $$('[data-menu-close]', root).forEach(function (el) {
      el.addEventListener('click', function () { setOpen(false); });
    });
    $$('a[href^="#"]', root).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });

    addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key === 'Tab') trap(e, $('.mm__sheet', root));
    });
    addEventListener('resize', function () {
      if (open && innerWidth > 900) setOpen(false);
    });
  }

  /* -----------------------------------------------------------
     Lightbox
     ----------------------------------------------------------- */
  function lightbox() {
    var root = $('[data-lb]');
    if (!root) return;
    var img = $('[data-lb-img]', root);
    var cap = $('[data-lb-cap]', root);
    var num = $('[data-lb-count]', root);
    var i = 0, open = false, opener = null;

    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    function paint() {
      var shot = PHOTOS[i] || PHOTOS[0];
      img.src = shot[0];
      img.alt = shot[1];
      cap.textContent = shot[1];
      num.textContent = pad(i + 1) + ' / ' + pad(PHOTOS.length);
    }

    function setOpen(next, from) {
      if (next === open) return;
      open = next;
      root.hidden = !next;
      lock(next);
      if (next) {
        opener = from || null;
        paint();
        $('[data-lb-close]', root).focus();
      } else if (opener) {
        opener.focus();
        opener = null;
      }
    }

    function step(d) {
      i = (i + d + PHOTOS.length) % PHOTOS.length;
      paint();
    }

    $$('[data-shot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        i = parseInt(btn.getAttribute('data-shot'), 10) || 0;
        setOpen(true, btn);
      });
    });

    $('[data-lb-close]', root).addEventListener('click', function () { setOpen(false); });
    $('[data-lb-prev]', root).addEventListener('click', function () { step(-1); });
    $('[data-lb-next]', root).addEventListener('click', function () { step(1); });

    addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') setOpen(false);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Tab') trap(e, root);
    });

    var sx = 0;
    root.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (dx < -44) step(1);
      else if (dx > 44) step(-1);
    });
  }

  /* -----------------------------------------------------------
     Estimate form
     Client side only — see the README before this goes live.
     ----------------------------------------------------------- */
  function form() {
    var f = $('[data-form]');
    var thanks = $('[data-thanks]');
    if (!f || !thanks) return;

    f.addEventListener('submit', function (e) {
      e.preventDefault();

      var bad = null;
      $$('input[required]', f).forEach(function (inp) {
        var empty = !inp.value.trim();
        inp.setAttribute('aria-invalid', empty ? 'true' : 'false');
        if (empty && !bad) bad = inp;
      });
      if (bad) { bad.focus(); return; }

      f.hidden = true;
      thanks.hidden = false;
      thanks.setAttribute('role', 'status');
      $('[data-reset]', thanks).focus();
    });

    $('[data-reset]', thanks).addEventListener('click', function () {
      f.reset();
      $$('[aria-invalid]', f).forEach(function (n) { n.setAttribute('aria-invalid', 'false'); });
      thanks.hidden = true;
      f.hidden = false;
      var first = $('input', f);
      if (first) first.focus();
    });
  }

  /* -----------------------------------------------------------
     Footer wordmark
     Tracks LOVESCAPE out until the last letter lands exactly on the
     right gutter. The trailing letter-space is empty, so the clip on
     .ft never touches a glyph. Without this the CSS clamp still
     gives a sensible, uncropped wordmark.
     ----------------------------------------------------------- */
  function wordmark() {
    var el = $('[data-wordmark]');
    if (!el) return;
    var box = el.parentElement;
    var n = el.textContent.trim().length;
    if (n < 2) return;

    // Laid-out box of the run. The width includes the trailing letter-space,
    // so the last glyph's right edge is (run - letterSpacing).
    runWidth.rect = function () {
      var r = document.createRange();
      r.selectNodeContents(el);
      return r.getBoundingClientRect();
    };
    function runWidth() { return runWidth.rect().width; }

    function fit() {
      var cs = getComputedStyle(box);
      var avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (avail < 40) return;

      // Glyph width alone, measured at a probe size.
      var PROBE = 200;
      el.style.letterSpacing = '0px';
      el.style.fontSize = PROBE + 'px';
      var w0 = runWidth();
      if (!w0) return;

      // Glyphs take this share of the line; the rest becomes tracking.
      var size = Math.min(PROBE * (avail * 0.70) / w0, innerHeight * 0.26, 190);
      el.style.fontSize = size.toFixed(2) + 'px';

      var ink = runWidth();                    // still untracked at this size
      if (ink > avail) {                       // too big to track at all — shrink
        size *= (avail / ink) * 0.99;
        el.style.fontSize = size.toFixed(2) + 'px';
        ink = runWidth();
      }

      // Estimate, then correct against what actually laid out. A few passes
      // because sub-pixel rounding keeps the first guess a hair wide.
      var ls = (avail - ink) / (n - 1);
      for (var pass = 0; pass < 4; pass++) {
        el.style.letterSpacing = Math.max(0, ls).toFixed(3) + 'px';
        var edge = runWidth() - ls;            // advance edge of the final glyph
        if (Math.abs(avail - edge) < 0.5) break;
        ls += (avail - edge) / (n - 1);
      }

      // Drop the word onto the bottom edge of the page.
      // The space left under the baseline is half-leading plus the font's
      // descender, which works out to (lineHeight - ascent + descent) / 2.
      // Solving that for CLEARANCE gives the line-height to use. A negative
      // margin cannot do this job: it shrinks the footer by the same amount
      // it moves the word, so the gap never closes.
      // CLEARANCE keeps the round caps' 2px overshoot off the very edge.
      var CLEARANCE = 4;
      var cs2 = getComputedStyle(el);
      var ctx = fit.ctx || (fit.ctx = document.createElement('canvas').getContext('2d'));
      ctx.font = cs2.fontWeight + ' ' + cs2.fontSize + ' ' + cs2.fontFamily;
      var fm = ctx.measureText(el.textContent);
      if (fm.fontBoundingBoxAscent) {
        el.style.lineHeight =
          Math.max(size * 0.5, 2 * CLEARANCE + fm.fontBoundingBoxAscent - fm.fontBoundingBoxDescent).toFixed(1) + 'px';
      }
    }

    var t;
    var later = function () { clearTimeout(t); t = setTimeout(fit, 120); };

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    else addEventListener('load', fit);
    fit();
    addEventListener('resize', later);
  }

  /* -----------------------------------------------------------
     A photo that fails to load is hidden rather than left as a
     broken-image icon; its caption below still reads.
     ----------------------------------------------------------- */
  function imageGuard() {
    $$('img').forEach(function (img) {
      var flag  = function () { img.classList.add('is-missing'); };
      var clear = function () { img.classList.remove('is-missing'); };
      img.addEventListener('error', flag);
      img.addEventListener('load', clear);
      if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) flag();
    });
  }

  function year() {
    var y = $('[data-year]');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ----------------------------------------------------------- */
  function init() {
    rise(); header(); spy(); heroVideo();
    menu(); rails(); lightbox(); form();
    wordmark(); imageGuard(); year();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
