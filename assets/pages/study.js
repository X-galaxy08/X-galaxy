/* 学习页 */
(function () {
  'use strict';
  var P = window.Panel;
  var e = P.esc;

  function statusChip(s) {
    var cls = s === '进行中' ? 'green' : s === '未开工' ? 'dim' : s === '暂停' ? 'amber' : 'blue';
    return '<span class="chip ' + cls + '">' + e(s || '') + '</span>';
  }

  P.boot('study', function (profile, view) {
    return P.loadOptional('data/study.json').then(function (d) {
      d = d || {};
      var courses = d.courses || [];
      var log = (d.log || []).slice().sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      });

      var html = '<div class="page-head">' +
        '<h1>学习</h1>' +
        '<p>课内是主线，先把四门打牢；其余方向等课内稳了再加。</p>' +
        '</div>';

      html += '<div class="section"><div class="section-head">' +
        '<h2>课程</h2><span class="hint">' + e(d.semester || '') + '</span></div>' +
        '<div class="grid">';

      if (!courses.length) {
        html += '<div class="card col-12"><div class="empty">还没有课程，往 data/study.json 里加。</div></div>';
      }

      courses.forEach(function (c) {
        var p = c.progress;
        var hasP = typeof p === 'number' && !isNaN(p);
        html +=
          '<div class="card col-6 fill">' +
            '<div class="card-label"><span>' + e(c.kind || '') + '</span>' +
              statusChip(c.status) + '</div>' +
            '<div class="row-title" style="font-size:15px">' + e(c.name) + '</div>' +
            (c.note ? '<p class="small muted mt-8" style="margin-bottom:0">' + e(c.note) + '</p>' : '') +
            '<div class="push">' +
              '<div class="mt-14 flex" style="gap:10px">' +
                '<div class="bar grow">' +
                  '<div class="bar-fill' + (hasP && p >= 100 ? ' green' : '') +
                    '" style="width:' + (hasP ? Math.max(0, Math.min(100, p)) : 0) + '%"></div>' +
                '</div>' +
                '<span class="row-num small">' + (hasP ? p + '%' : '未量化') + '</span>' +
              '</div>' +
              (c.next
                ? '<div class="kpi-sub">下一步：' + e(c.next) + '</div>'
                : '') +
            '</div>' +
          '</div>';
      });

      html += '</div></div>';

      /* 学习日志 */
      html += '<div class="section"><div class="section-head"><h2>学习日志</h2>' +
        '<span class="hint">' + log.length + ' 条</span></div>';

      if (log.length) {
        html += '<div class="card"><div class="timeline">' + log.map(function (l, i) {
          return '<div class="tl-item' + (i === 0 ? ' hi' : '') + '">' +
            '<div class="tl-date">' + e(l.date) +
              (l.course ? ' · ' + e(l.course) : '') + '</div>' +
            '<div class="tl-title">' + e(l.title || '') + '</div>' +
            (l.body ? '<div class="tl-body">' + e(l.body) + '</div>' : '') +
          '</div>';
        }).join('') + '</div></div>';
      } else {
        html += '<div class="card"><div class="empty">' +
          '日志还空着。以后每天或每周让 agent 往 <code>data/study.json</code> 的 <code>log</code> 里加一条。' +
          '</div></div>';
      }
      html += '</div>';

      view.innerHTML = html;
    });
  });
})();
