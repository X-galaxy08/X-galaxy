/* 工程页 */
(function () {
  'use strict';
  var P = window.Panel;
  var e = P.esc;

  function statusChip(s) {
    var cls = s === '进行中' ? 'green' : s === '已结束' ? 'dim' : s === '暂停' ? 'amber' : 'blue';
    return '<span class="chip ' + cls + '">' + e(s || '') + '</span>';
  }

  P.boot('engineering', function (profile, view) {
    return P.loadOptional('data/engineering.json').then(function (d) {
      d = d || {};
      var projects = d.projects || [];
      var log = (d.log || []).slice().sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      });

      var html = '<div class="page-head">' +
        '<h1>工程</h1>' +
        '<p>在做的、想做的、踩过的坑。每个项目一行状态，日志按时间倒序。</p>' +
        '</div>';

      html += '<div class="section"><div class="section-head">' +
        '<h2>项目</h2><span class="hint">' + projects.length + ' 个</span></div>' +
        '<div class="grid">';

      if (!projects.length) {
        html += '<div class="card col-12"><div class="empty">还没有项目</div></div>';
      }

      projects.forEach(function (p) {
        var stack = (p.stack || []).map(function (s) {
          return '<span class="chip dim">' + e(s) + '</span>';
        }).join(' ');
        html +=
          '<div class="card col-6 fill">' +
            '<div class="card-label"><span>' + e(p.role || '') + '</span>' +
              statusChip(p.status) + '</div>' +
            '<div class="row-title" style="font-size:15px">' + e(p.name) + '</div>' +
            (p.summary
              ? '<p class="small muted mt-8" style="margin-bottom:0">' + e(p.summary) + '</p>'
              : '') +
            '<div class="push">' +
              (stack ? '<div class="mt-14 flex flex-wrap">' + stack + '</div>' : '') +
              ((p.links || []).length
                ? '<div class="mt-14 flex flex-wrap">' + p.links.map(function (l) {
                    return '<a class="chip blue" href="' + e(l.url) + '" target="_blank" rel="noopener">' +
                      e(l.label) + '</a>';
                  }).join(' ') + '</div>'
                : '') +
            '</div>' +
          '</div>';
      });

      html += '</div></div>';

      html += '<div class="section"><div class="section-head"><h2>实践日志</h2>' +
        '<span class="hint">' + log.length + ' 条</span></div>';

      if (log.length) {
        html += '<div class="card"><div class="timeline">' + log.map(function (l, i) {
          return '<div class="tl-item' + (i === 0 ? ' hi' : '') + '">' +
            '<div class="tl-date">' + e(l.date) +
              (l.project ? ' · ' + e(l.project) : '') + '</div>' +
            '<div class="tl-title">' + e(l.title || '') + '</div>' +
            (l.body ? '<div class="tl-body">' + e(l.body) + '</div>' : '') +
          '</div>';
        }).join('') + '</div></div>';
      } else {
        html += '<div class="card"><div class="empty">' +
          '日志还空着。以后做完一段就让 agent 往 <code>data/engineering.json</code> 的 ' +
          '<code>log</code> 里记一条（做了什么 / 卡在哪 / 下一步）。' +
          '</div></div>';
      }
      html += '</div>';

      view.innerHTML = html;
    });
  });
})();
