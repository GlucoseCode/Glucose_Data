(function () {
  'use strict';
  var DAY = 864e5;

  function parseCSV(t) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < t.length; i++) {
      var c = t[i];
      if (q) {
        if (c !== '"') f += c;
        else if (t[i + 1] === '"') { f += '"'; i++; }
        else q = false;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }

  function num(s) { return s ? parseFloat(s.replace(',', '.')) : NaN; }

  function read(text) {
    var rows = parseCSV(text.replace(/^\uFEFF/, ''));
    var h = rows.findIndex(function (r) { return r.indexOf('Gerätezeitstempel') >= 0; });
    if (h < 0) throw new Error('Das ist kein deutscher LibreView-Export. Die Spalte „Gerätezeitstempel“ fehlt.');
    var head = rows[h];
    function col(re) { return head.findIndex(function (x) { return re.test(x); }); }
    var cT = col(/^Gerätezeitstempel$/), cType = col(/^Aufzeichnungstyp$/),
      cG = col(/^Glukosewert-Verlauf/), cR = col(/^Schnellwirkendes Insulin/), cB = col(/^Depotinsulin/);
    if (cType < 0 || cG < 0) throw new Error('In der Datei fehlen Spalten mit Glukosewerten.');
    var factor = /mmol/.test(head[cG]) ? 18.016 : 1;
    var seen = new Map(), insulin = {};
    rows.slice(h + 1).forEach(function (r) {
      var m = /^(\d\d)-(\d\d)-(\d{4}) (\d\d):(\d\d)/.exec(r[cT] || '');
      if (!m) return;
      var ts = Date.UTC(+m[3], m[2] - 1, +m[1], +m[4], +m[5]);
      var v = num(r[cG]) * factor;
      if (r[cType] === '0' && v > 0) seen.set(ts, Math.round(v));
      [[cR, 'r'], [cB, 'b']].forEach(function (p) {
        var u = num(r[p[0]]);
        if (!(u > 0)) return;
        var d = new Date(ts).toISOString().slice(0, 10);
        insulin[d] = insulin[d] || {};
        insulin[d][p[1]] = (insulin[d][p[1]] || 0) + u;
      });
    });
    var glucose = Array.from(seen).sort(function (a, b) { return a[0] - b[0]; });
    if (!glucose.length) throw new Error('Keine Glukosewerte gefunden.');
    return { glucose: glucose, insulin: insulin };
  }

  function quantile(a, q) {
    var p = (a.length - 1) * q, l = Math.floor(p);
    return a[l] + ((a[l + 1] === undefined ? a[l] : a[l + 1]) - a[l]) * (p - l);
  }

  function stats(glucose, days) {
    var end = glucose[glucose.length - 1][0];
    var g = glucose.filter(function (x) { return x[0] > end - days * DAY; });
    var n = g.length, mean = g.reduce(function (s, x) { return s + x[1]; }, 0) / n;
    var sd = Math.sqrt(g.reduce(function (s, x) { return s + Math.pow(x[1] - mean, 2); }, 0) / Math.max(n - 1, 1));
    function share(lo, hi) { return g.filter(function (x) { return x[1] >= lo && x[1] <= hi; }).length / n * 100; }
    // Aktivzeit: belegte 15-Minuten-Fenster, passt für Sensoren mit 1, 5 oder 15 Minuten Abstand
    var slots = new Set(g.map(function (x) { return Math.floor(x[0] / 9e5); }));
    var hours = [], daily = {};
    g.forEach(function (x) {
      var d = new Date(x[0]), k = d.toISOString().slice(0, 10);
      (hours[d.getUTCHours()] = hours[d.getUTCHours()] || []).push(x[1]);
      (daily[k] = daily[k] || []).push(x[1]);
    });
    return {
      from: g[0][0], to: end, mean: mean, gmi: 3.31 + 0.02392 * mean, cv: sd / mean * 100,
      active: Math.min(100, slots.size / (days * 96) * 100),
      vlow: share(0, 53), low: share(54, 69), tir: share(70, 180), high: share(181, 250), vhigh: share(251, 1e4),
      agp: Array.from({ length: 24 }, function (_, i) {
        var a = (hours[i] || []).sort(function (x, y) { return x - y; });
        return a.length ? [0.05, 0.25, 0.5, 0.75, 0.95].map(function (q) { return quantile(a, q); }) : null;
      }),
      daily: Object.keys(daily).map(function (k) {
        return [k, daily[k].filter(function (v) { return v >= 70 && v <= 180; }).length / daily[k].length * 100];
      })
    };
  }

  function de(v, d) { return v.toFixed(d === undefined ? 1 : d).replace('.', ','); }
  function date(t) { return new Date(t).toLocaleDateString('de-DE', { timeZone: 'UTC' }); }
  function card(title, body) { return '<div class="gcd-card"><h3>' + title + '</h3>' + body + '</div>'; }

  function agpSvg(agp) {
    var top = Math.max(300, Math.max.apply(null, agp.map(function (a) { return a ? a[4] : 0; })));
    function pt(i, v) { return (i / 23 * 1000).toFixed(0) + ',' + (260 - v / top * 260).toFixed(0); }
    var out = '';
    // Stunden ohne Werte unterbrechen die Kurve
    var runs = [[]];
    agp.forEach(function (a, i) { if (a) runs[runs.length - 1].push([i, a]); else runs.push([]); });
    runs.forEach(function (run) {
      if (!run.length) return;
      [[0, 4, '#cfe0f3'], [1, 3, '#8fb8e3']].forEach(function (b) {
        var up = run.map(function (p) { return pt(p[0], p[1][b[1]]); });
        var down = run.map(function (p) { return pt(p[0], p[1][b[0]]); }).reverse();
        out += '<polygon fill="' + b[2] + '" points="' + up.concat(down).join(' ') + '"/>';
      });
      out += '<polyline fill="none" stroke="#13283d" stroke-width="3" points="' + run.map(function (p) { return pt(p[0], p[1][2]); }).join(' ') + '"/>';
    });
    [70, 180].forEach(function (v) {
      var y = 260 - v / top * 260;
      out += '<line x1="0" x2="1000" y1="' + y + '" y2="' + y + '" stroke="#52606d" stroke-dasharray="6 6"/>';
    });
    return '<svg viewBox="0 0 1000 260" preserveAspectRatio="none" role="img" aria-label="Glukoseprofil über 24 Stunden">' + out + '</svg>';
  }

  function insulinCard(insulin) {
    var months = {};
    Object.keys(insulin).sort().forEach(function (d) {
      var m = months[d.slice(0, 7)] = months[d.slice(0, 7)] || { r: 0, rn: 0, b: 0, bn: 0 };
      ['r', 'b'].forEach(function (k) { if (insulin[d][k]) { m[k] += insulin[d][k]; m[k + 'n']++; } });
    });
    var list = Object.keys(months).map(function (k) {
      var m = months[k];
      return { k: k, r: m.rn ? m.r / m.rn : 0, b: m.bn ? m.b / m.bn : 0, rn: m.rn, bn: m.bn };
    });
    if (!list.length) return '';
    var max = Math.max.apply(null, list.map(function (m) { return m.r + m.b; }));
    return card('Insulin pro Tag im Monatsmittel (Einheiten)',
      '<p class="gcd-small">Gesamte Datei. Blau: Depot. Orange: schnell wirkend. Gemittelt über Tage mit Eintrag, vergessene Einträge werden nicht erkannt.</p><div class="gcd-bars">' +
      list.map(function (m) {
        return '<div title="Tage mit Eintrag: Depot ' + m.bn + ', schnell ' + m.rn + '">' + de(m.r + m.b, 0) +
          '<i class="o" style="height:' + m.r / max * 140 + 'px"></i><i style="height:' + m.b / max * 140 + 'px"></i>' +
          m.k.slice(5) + '/' + m.k.slice(2, 4) + '</div>';
      }).join('') + '</div>');
  }

  function render(data, days) {
    var s = stats(data.glucose, days);
    var kpis = [['Zeit im Zielbereich', de(s.tir) + ' %', 'Ziel über 70 %'], ['Mittelwert', de(s.mean, 0) + ' mg/dL', ''],
      ['GMI', de(s.gmi) + ' %', 'Schätzwert für den HbA1c'], ['Schwankung (CV)', de(s.cv) + ' %', 'Ziel höchstens 36 %'],
      ['Sensor aktiv', de(s.active, 0) + ' %', 'mindestens 70 % empfohlen']];
    var ranges = [['über 250', s.vhigh, '#8a4b00'], ['181–250', s.high, '#e8a33d'], ['70–180', s.tir, '#1d5fa8'],
      ['54–69', s.low, '#c0392b'], ['unter 54', s.vlow, '#6e140c']];
    var warn = s.active < 70 || data.glucose[0][0] > s.to - 13 * DAY;
    return '<p>' + date(s.from) + ' bis ' + date(s.to) + '</p>' +
      (warn ? '<p class="gcd-err">Zu wenige Daten für diesen Zeitraum. Die Werte sind nur eingeschränkt aussagekräftig.</p>' : '') +
      card('Unterzuckerungen', 'Unter 70 mg/dL: <b>' + de(s.low + s.vlow) + ' %</b> (Ziel unter 4 %). Davon unter 54 mg/dL: <b>' + de(s.vlow) + ' %</b> (Ziel unter 1 %).') +
      '<div class="gcd-kpis">' + kpis.map(function (k) { return '<div class="gcd-card">' + k[0] + '<b>' + k[1] + '</b><span class="gcd-small">' + k[2] + '</span></div>'; }).join('') + '</div>' +
      card('Zeit in Bereichen (mg/dL)', ranges.map(function (r) {
        return '<div class="gcd-row"><span>' + r[0] + '</span><div class="gcd-track"><i style="width:' + r[1] + '%;min-width:' + (r[1] > 0 ? 4 : 0) + 'px;background:' + r[2] + '"></i></div><b>' + de(r[1]) + ' %</b></div>';
      }).join('')) +
      card('Dein typischer Tag', '<p class="gcd-small">Linie: Median. Dunkel: 50 % der Werte. Hell: 90 %. Gestrichelt: 70 und 180 mg/dL. Von 0 bis 23 Uhr.</p>' + agpSvg(s.agp)) +
      card('Zielbereich pro Tag in %', '<div class="gcd-bars">' + s.daily.map(function (d) {
        return '<div>' + de(d[1], 0) + '<i style="height:' + d[1] + 'px"></i>' + d[0].slice(8) + '.' + d[0].slice(5, 7) + '.</div>';
      }).join('') + '</div>') +
      insulinCard(data.insulin);
  }

  if (typeof module !== 'undefined') { module.exports = { read: read, stats: stats, render: render }; return; }

  document.querySelectorAll('.gcd').forEach(function (root) {
    var file = root.querySelector('.gcd-file'), days = root.querySelector('.gcd-days'), out = root.querySelector('.gcd-out'), data;
    function show() { if (data) out.innerHTML = render(data, +days.value); }
    function fail(msg) { data = null; out.innerHTML = '<p class="gcd-err"></p>'; out.firstChild.textContent = msg; }
    days.addEventListener('change', show);
    file.addEventListener('change', function () {
      if (!file.files[0]) return;
      file.files[0].text().then(function (t) { data = read(t); show(); }).catch(function (e) { fail(e.message); });
    });
  });
})();
