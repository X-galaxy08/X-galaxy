/* ==========================================================================
   X Galaxy · 个人面板  核心脚本
   只放「所有页面都要用」的东西：导航、取数、格式化、图表。
   单个页面的渲染逻辑在 assets/pages/<page>.js 里，改页面别动这个文件。
   改完请 bump 各 .html 里的 ?v=（见 AGENTS.md）
   ========================================================================== */
(function () {
  'use strict';

  var NAV = [
    { key: 'index', href: 'index.html', label: '总览' },
    { key: 'study', href: 'study.html', label: '学习' },
    { key: 'fitness', href: 'fitness.html', label: '健身' },
    { key: 'engineering', href: 'engineering.html', label: '工程' },
    { key: 'thinking', href: 'thinking.html', label: '思考' },
    { key: 'review', href: 'review.html', label: '复盘' }
  ];

  /* ---------- 基础工具 ---------- */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadJSON(path) {
    if (!/^data\/(profile|study|fitness|engineering|thinking|checkin|reviews)\.json$/.test(path)) {
      return Promise.reject(new Error('仅可读取公开模拟数据'));
    }
    return fetch(path, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' → HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      if (!data || data.demo !== true) throw new Error('缺少模拟数据标记');
      return data;
    });
  }

  function loadOptional(path) {
    return loadJSON(path).catch(function () { return null; });
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function shortDate(iso) {
    if (!iso) return '';
    var p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? p[1] + '/' + p[2] : String(iso);
  }

  function daysBetween(a, b) {
    return Math.round(
      (new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000
    );
  }

  function fmtNum(n, digits) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Number(n).toFixed(digits === undefined ? 1 : digits);
  }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- 顶部导航 ---------- */

  function buildNav(active, profile) {
    var stamp = profile && profile.updated ? 'UPD ' + shortDate(profile.updated) : '';
    var links = NAV.map(function (n) {
      return (
        '<a href="' + n.href + '"' + (n.key === active ? ' class="on"' : '') + '>' +
        esc(n.label) + '</a>'
      );
    }).join('');

    var bar = document.createElement('div');
    bar.className = 'topbar';
    bar.innerHTML =
      '<div class="topbar-inner">' +
        '<a class="brand" href="index.html"><span class="brand-dot"></span>' +
          esc((profile && profile.name) || 'X Galaxy') +
        '</a>' +
        '<nav class="nav">' + links + '</nav>' +
        '<span class="stamp">' + esc(stamp) + '</span>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function buildFoot() {
    var foot = document.createElement('footer');
    foot.className = 'foot';
    foot.innerHTML =
      '<span>公开 Demo · 本站各页均使用虚构模拟数据</span>' +
      '<span class="mono">X Galaxy Panel</span>';
    var wrap = document.querySelector('.wrap');
    if (wrap) wrap.appendChild(foot);
  }

  /* ---------- 折线图 ---------- */

  function lineChart(points, opts) {
    opts = opts || {};
    var W = 620;
    var H = opts.height || 200;
    var padL = 36, padR = 14, padT = 16, padB = 26;
    var innerW = W - padL - padR;
    var innerH = H - padT - padB;
    var color = opts.color || '#5aa9ff';
    var uid = 'lc' + Math.random().toString(36).slice(2, 7);

    if (!points || !points.length) return '';

    var ys = points.map(function (p) { return p.y; });
    var lo = Math.min.apply(null, ys);
    var hi = Math.max.apply(null, ys);
    if (lo === hi) { lo -= 1; hi += 1; }
    var pad = (hi - lo) * 0.2;
    lo -= pad; hi += pad;

    var ts = points.map(function (p) { return +new Date(p.x + 'T00:00:00'); });
    var tmin = Math.min.apply(null, ts);
    var tmax = Math.max.apply(null, ts);
    if (tmin === tmax) { tmin -= 86400000; tmax += 86400000; }

    function X(t) {
      return padL + ((t - tmin) / (tmax - tmin)) * innerW;
    }
    function Y(v) {
      return padT + (1 - (v - lo) / (hi - lo)) * innerH;
    }

    var grid = '';
    for (var i = 0; i <= 3; i++) {
      var v = lo + ((hi - lo) * i) / 3;
      var y = Y(v);
      grid +=
        '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) +
        '" y2="' + y.toFixed(1) + '" stroke="#1d222c" stroke-width="1"/>' +
        '<text x="' + (padL - 8) + '" y="' + (y + 3).toFixed(1) +
        '" text-anchor="end">' + v.toFixed(1) + '</text>';
    }

    var coords = points.map(function (p) {
      return [X(+new Date(p.x + 'T00:00:00')), Y(p.y)];
    });

    var d = coords
      .map(function (c, i) {
        return (i === 0 ? 'M' : 'L') + c[0].toFixed(1) + ',' + c[1].toFixed(1);
      })
      .join(' ');

    var area =
      d +
      ' L' + coords[coords.length - 1][0].toFixed(1) + ',' + (padT + innerH) +
      ' L' + coords[0][0].toFixed(1) + ',' + (padT + innerH) + ' Z';

    var dots = coords
      .map(function (c) {
        return '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) +
          '" r="3.2" fill="' + color + '" stroke="#0b0e13" stroke-width="1.6"/>';
      })
      .join('');

    var xLabels =
      '<text x="' + padL + '" y="' + (H - 8) + '" text-anchor="start">' +
        esc(shortDate(points[0].x)) + '</text>' +
      '<text x="' + (W - padR) + '" y="' + (H - 8) + '" text-anchor="end">' +
        esc(shortDate(points[points.length - 1].x)) + '</text>';

    return (
      '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img">' +
        '<defs><linearGradient id="' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.26"/>' +
          '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        grid +
        '<path d="' + area + '" fill="url(#' + uid + ')"/>' +
        '<path d="' + d + '" fill="none" stroke="' + color +
          '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        dots + xLabels +
      '</svg>'
    );
  }

  /* ---------- 打卡热力图 ---------- */

  function heatmap(entries, weeks) {
    weeks = weeks || 26;
    var map = {};
    (entries || []).forEach(function (e) { map[e.date] = e; });

    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var dow = (today.getDay() + 6) % 7; // 周一 = 0
    var end = new Date(today.getTime() - dow * 86400000); // 本周一
    var start = new Date(end.getTime() - (weeks - 1) * 7 * 86400000);

    var cells = '';
    for (var w = 0; w < weeks; w++) {
      for (var d = 0; d < 7; d++) {
        var cur = new Date(start.getTime() + (w * 7 + d) * 86400000);
        if (cur > today) {
          cells += '<div class="heat-cell" style="visibility:hidden"></div>';
          continue;
        }
        var iso = cur.getFullYear() + '-' + pad(cur.getMonth() + 1) + '-' + pad(cur.getDate());
        var e = map[iso];
        var lv = 0;
        if (e) {
          var n = Array.isArray(e.items) ? e.items.length : (e.level || 0);
          lv = clamp(n, 0, 4);
        }
        cells +=
          '<div class="heat-cell" data-lv="' + lv + '" title="' + iso +
          (e && e.note ? ' · ' + esc(e.note) : '') + '"></div>';
      }
    }
    return '<div class="heat">' + cells + '</div>';
  }

  /* ---------- 打卡统计 ---------- */

  function streak(entries) {
    var set = {};
    (entries || []).forEach(function (e) {
      if (e.items && e.items.length) set[e.date] = 1;
    });
    var n = 0;
    var d = new Date();
    d.setHours(0, 0, 0, 0);
    // 今天没打卡不算断，从昨天往前算
    if (!set[isoOf(d)]) d = new Date(d.getTime() - 86400000);
    while (set[isoOf(d)]) {
      n++;
      d = new Date(d.getTime() - 86400000);
    }
    return n;
  }

  function isoOf(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* ---------- 页面启动 ---------- */

  function boot(page, render) {
    loadOptional('data/profile.json').then(function (profile) {
      buildNav(page, profile);
      var view = document.getElementById('view');
      var done = function () { buildFoot(); };
      try {
        var out = render(profile || {}, view);
        if (out && typeof out.then === 'function') out.then(done, function (e) {
          showError(view, e); done();
        });
        else done();
      } catch (e) {
        showError(view, e);
        done();
      }
    });
  }

  function showError(view, e) {
    if (!view) return;
    view.innerHTML =
      '<div class="empty" style="margin-top:40px">' +
        '这页没渲染出来：<span class="mono">' + esc(e && e.message || e) + '</span><br>' +
        '请使用浏览器访问静态网站地址。' +
      '</div>';
    if (window.console) console.error(e);
  }

  /* ---------- 导出 ---------- */

  window.Panel = {
    NAV: NAV,
    esc: esc,
    loadJSON: loadJSON,
    loadOptional: loadOptional,
    todayISO: todayISO,
    shortDate: shortDate,
    daysBetween: daysBetween,
    fmtNum: fmtNum,
    lineChart: lineChart,
    heatmap: heatmap,
    streak: streak,
    boot: boot
  };
})();
