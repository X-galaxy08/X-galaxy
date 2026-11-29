/* 思考页 */
(function () {
  'use strict';
  var P = window.Panel;
  var e = P.esc;

  P.boot('thinking', function (profile, view) {
    return P.loadOptional('data/thinking.json').then(function (d) {
      d = d || {};
      var entries = (d.entries || []).slice().sort(function (a, b) {
        return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
      });

      var topics = [];
      entries.forEach(function (t) {
        if (t.topic && topics.indexOf(t.topic) < 0) topics.push(t.topic);
      });

      var html = '<div class="page-head">' +
        '<h1>思考</h1>' +
        '<p>想清楚的和没想清楚的都放这儿。不是笔记，是待推敲的判断。</p>' +
        '</div>';

      if (topics.length) {
        html += '<div class="flex flex-wrap" style="gap:8px;margin-bottom:18px">' +
          '<span class="chip dim">共 ' + entries.length + ' 条</span>' +
          topics.map(function (t) {
            return '<span class="chip violet">' + e(t) + '</span>';
          }).join('') +
          '</div>';
      }

      if (!entries.length) {
        html += '<div class="card"><div class="empty">还没有思考条目</div></div>';
        view.innerHTML = html;
        return;
      }

      html += '<div class="grid">';

      entries.forEach(function (t) {
        var tags = (t.tags || []).map(function (g) {
          return '<span class="chip dim">#' + e(g) + '</span>';
        }).join(' ');
        html +=
          '<div class="card col-12">' +
            '<div class="card-label">' +
              '<span class="chip violet">' + e(t.topic || '随想') + '</span>' +
              '<span class="mono">' + P.shortDate(t.date) + '</span>' +
            '</div>' +
            '<div class="row-title" style="font-size:16px;margin-bottom:8px">' +
              e(t.title) + '</div>' +
            '<p class="small" style="margin:0;color:var(--fg-2);white-space:pre-wrap">' +
              e(t.body || '') + '</p>' +
            (tags ? '<div class="mt-14 flex flex-wrap" style="gap:6px">' + tags + '</div>' : '') +
          '</div>';
      });

      html += '</div>';

      html += '<div class="section"><div class="card flat"><div class="card-label">怎么往里加</div>' +
        '<p class="small muted" style="margin:0">' +
        '跟 agent 说「记一条思考：主题 / 标题 / 正文」，它就会往 ' +
        '<code>data/thinking.json</code> 里追加，然后 push。' +
        '</p></div></div>';

      view.innerHTML = html;
    });
  });
})();
