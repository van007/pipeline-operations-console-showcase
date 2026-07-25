// §04 vignettes — all three run off data/showcase.json. No dependencies, replayable.
// If the fetch fails or JS is off, the .vig-fallback lines in the markup stay visible
// and the section still reads; nothing here is load-bearing for the rest of the page.
(function () {
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };

  // Risk ramp → class. Thresholds mirror the console's own ramp; the legend under
  // vignette A is rendered through this same function, so a wrong band shows on the page.
  function riskClass(r) {
    return r >= 85 ? 'r-crit' : r >= 70 ? 'r-high' : r >= 50 ? 'r-med' : r >= 20 ? 'r-low' : 'r-min';
  }

  // One cancellable timeline per vignette. Replaying bumps `gen`, which orphans every
  // step already queued — that is what keeps timers from stacking across replays.
  // Under reduced motion the whole timeline resolves synchronously to its end state.
  function timeline() {
    var gen = 0, id;
    return function play(steps) {
      gen++; clearTimeout(id);
      if (REDUCE) { steps.forEach(function (s) { s[1](); }); return; }
      var g = gen, i = 0;
      (function next() {
        if (g !== gen || i >= steps.length) return;
        var step = steps[i++];
        id = setTimeout(function () { if (g === gen) { step[1](); next(); } }, step[0]);
      })();
    };
  }

  function onceInView(el, fn) {
    if (REDUCE || !window.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect(); fn();
    }, { threshold: 0.15 });
    io.observe(el);
  }

  function chip(text) {
    var s = document.createElement('span');
    s.className = 'tag'; s.textContent = text;
    return s;
  }

  /* — A · live network ————————————————————————————————————— */
  function network(net) {
    var host = $('netSegs'), tip = $('netTip'), well = $('netWell');
    $('netCount').textContent = net.shown + ' of ' + net.total + ' segments · ' +
      net.lines + ' lines · simulated';

    net.segments.forEach(function (s, i) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'seg ' + riskClass(s.risk) + (s.risk >= 70 ? ' hot' : ''));
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'img');
      g.setAttribute('aria-label', 'Segment ' + s.id + '. Risk ' + s.risk + ' percent. Flow ' +
        s.flow + '. Last inspected ' + s.inspected + '. ' + s.note);
      g.dataset.i = i;
      ['hit', 'line'].forEach(function (cls) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('class', cls); p.setAttribute('d', s.d);
        g.appendChild(p);
      });
      host.appendChild(g);
    });

    // Anchored to the segment, not the pointer, so hover and keyboard focus share one path.
    function show(g) {
      var s = net.segments[g.dataset.i];
      tip.innerHTML = '<span class="tip-top"><b>' + s.id + '</b><em>' + s.risk + '% risk</em></span>' +
        '<span>Flow ' + s.flow + '</span><span>Inspected ' + s.inspected + '</span>' +
        '<span class="tip-note">' + s.note + '</span>';
      tip.hidden = false;
      var r = g.getBoundingClientRect(), c = well.getBoundingClientRect();
      var half = tip.offsetWidth / 2;
      var x = Math.min(c.width - half - 6, Math.max(half + 6, r.left + r.width / 2 - c.left));
      tip.style.left = x + 'px';
      tip.style.top = Math.max(6, r.top - c.top - tip.offsetHeight - 10) + 'px';
    }
    function hide() { tip.hidden = true; }

    ['mouseover', 'focusin'].forEach(function (ev) {
      host.addEventListener(ev, function (e) {
        var g = e.target.closest('.seg');
        if (g) show(g);
      });
    });
    ['mouseleave', 'focusout'].forEach(function (ev) { host.addEventListener(ev, hide); });

    var legend = $('netLegend');
    [['Minimal', 10], ['Low', 35], ['Medium', 60], ['High', 78], ['Critical', 92]].forEach(function (l) {
      var s = document.createElement('span');
      s.innerHTML = '<i class="' + riskClass(l[1]) + '"></i>' + l[0];
      legend.appendChild(s);
    });
  }

  /* — B · ask the console ——————————————————————————————————— */
  function ask(a) {
    var q = $('askQ'), ans = $('askA'), src = $('askSrc'), btn = $('askBtn'), status = $('askStatus');
    var play = timeline();

    function run() {
      btn.disabled = true;
      q.textContent = ''; ans.textContent = ''; status.textContent = '';
      src.innerHTML = '<p class="mono-lbl">Read from</p>';
      q.classList.add('caret');

      var steps = [];
      a.question.split('').forEach(function (ch) {
        steps.push([26, function () { q.textContent += ch; }]);
      });
      steps.push([400, function () {
        q.classList.remove('caret');
        status.textContent = 'Grounding in current network state…';
      }]);
      steps.push([600, function () { status.textContent = ''; ans.classList.add('caret'); }]);
      a.answer.split(' ').forEach(function (w, i) {
        steps.push([i ? 30 : 0, function () { ans.textContent += (i ? ' ' : '') + w; }]);
      });
      steps.push([250, function () { ans.classList.remove('caret'); }]);
      a.sources.forEach(function (s) {
        steps.push([110, function () { src.appendChild(chip(s)); }]);
      });
      steps.push([200, function () { status.textContent = 'Answer complete.'; btn.disabled = false; }]);
      play(steps);
    }

    btn.addEventListener('click', run);
    onceInView($('vigAsk'), run);
  }

  /* — C · one-click report ——————————————————————————————————— */
  function report(r) {
    var btn = $('repBtn'), ticker = $('repTicker'), out = $('repOut');
    var play = timeline();

    out.innerHTML = '<div class="rep-head"><b>' + r.title + '</b>' +
      '<span class="mono-lbl">' + r.meta + '</span></div>' +
      r.rows.map(function (row) {
        return '<div class="rep-row"><span>' + row[0] + '</span><span>' + row[1] + '</span></div>';
      }).join('') +
      '<p class="rep-payoff">' + r.payoff + '</p>';

    btn.addEventListener('click', function () {
      btn.disabled = true; out.hidden = true; ticker.innerHTML = '';
      // 200 + 3 × 1300 = 4.1s, which is the number the report card claims. Keep them in step.
      var rows = [], steps = [];
      r.steps.forEach(function (t, i) {
        steps.push([i ? 1300 : 200, function () {
          if (i) rows[i - 1].className = 'tick done';
          var li = document.createElement('li');
          li.className = 'tick run';
          li.innerHTML = '<span class="tick-dot"></span>' + t;
          rows.push(li); ticker.appendChild(li);
        }]);
      });
      steps.push([1300, function () {
        rows[rows.length - 1].className = 'tick done';
        out.hidden = false; btn.disabled = false; btn.textContent = 'Run it again';
      }]);
      play(steps);
    });
  }

  /* — metrics band ——————————————————————————————————————————— */
  function metrics(list) {
    var host = $('metrics');
    list.forEach(function (m) {
      var d = document.createElement('div');
      d.innerHTML = '<div class="meta-key">' + m.key + '</div>' +
        '<div class="stat-num">' + m.value + '</div>' +
        '<p class="meta-val">' + m.note + '</p>';
      host.appendChild(d);
    });
  }

  fetch('data/showcase.json')
    .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(function (d) {
      network(d.network); ask(d.ask); report(d.report); metrics(d.metrics);
      document.getElementById('proof').classList.add('vig-live');
    })
    .catch(function () { /* fallback copy in the markup stays put */ });
})();
