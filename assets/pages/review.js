/* 复盘页 */
(function () {
  'use strict';
  var P = window.Panel;
  var e = P.esc;

  function list(title, items, cls) {
    if (!items || !items.length) return '';
    return '<div class="mt-14">' +
      '<div class="card-label" style="margin-bottom:6px">' +
        '<span class="' + (cls || 'muted') + '">' + e(title) + '</span></div>' +
      '<ul style="margin:0;padding-left:18px;color:var(--fg-2);font-size:13px">' +
      items.map(function (x) { return '<li style="margin-bottom:3px">' + e(x) + '</li>'; }).join('') +
      '</ul></div>';
  }

  P.boot('review', function (profile, view) {
    return P.loadOptional('data/reviews.json').then(function (d) {
      d = d || {};
      var weeks = (d.weeks || []).slice().sort(function (a, b) {
        return a.week < b.week ? 1 : -1;
      });

      var html = '<div class="page-head">' +
        '<h1>复盘</h1>' +
        '<p>每周一份。做了啥、卡在哪、下周一件最重要的事。</p>' +
        '</div>';

      if (!weeks.length) {
        html += '<div class="card"><div class="empty">' +
          '还没有周复盘。到周日让 agent 起一份，写进 <code>data/reviews.json</code>。' +
          '</div></div>';
        view.innerHTML = html;
        return;
      }

      weeks.forEach(function (w, i) {
        html += '<div class="section">' +
          '<div class="section-head">' +
            '<h2>' + e(w.week) + (i === 0 ? ' <span class="chip green">最新</span>' : '') + '</h2>' +
            '<span class="hint">' + e(w.range || '') + '</span>' +
          '</div>' +
          '<div class="card">' +
            '<p class="small" style="margin:0;color:var(--fg-2);white-space:pre-wrap">' +
              e(w.summary || '') + '</p>' +
            list('做成了', w.wins, 'hi-green') +
            list('卡住了', w.issues, 'hi-amber') +
            list('下周', w.next, 'hi-blue') +
          '</div>' +
        '</div>';
      });

      html += '<div class="section"><div class="card flat"><div class="card-label">数据格式</div>' +
        '<p class="small muted" style="margin:0">' +
        '<code>{"week":"2026-W49","range":"11/30 – 12/06","summary":"...",' +
        '"wins":[],"issues":[],"next":[]}</code>' +
        '</p></div></div>';

      view.innerHTML = html;
    });
  });
})();
