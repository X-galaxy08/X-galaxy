/* 总览页 */
(function () {
  'use strict';
  var P = window.Panel;
  var e = P.esc;

  P.boot('index', function (profile, view) {
    return Promise.all([
      P.loadOptional('data/fitness.json'),
      P.loadOptional('data/study.json'),
      P.loadOptional('data/engineering.json'),
      P.loadOptional('data/thinking.json'),
      P.loadOptional('data/checkin.json'),
      P.loadOptional('data/reviews.json'),
      P.loadOptional('private/local.json')
    ]).then(function (r) {
      var fit = r[0] || {}, study = r[1] || {}, eng = r[2] || {};
      var think = r[3] || {}, checkin = r[4] || {}, reviews = r[5] || {};
      var priv = r[6];

      var weights = (fit.weights || []).slice().sort(function (a, b) {
        return a.date < b.date ? -1 : 1;
      });
      var first = weights[0], last = weights[weights.length - 1];
      var dW = first && last ? last.kg - first.kg : null;
      var spanDays = first && last ? P.daysBetween(first.date, last.date) : null;
      var deltaCls = dW == null ? 'flat' : dW < 0 ? 'good' : dW > 0 ? 'bad' : 'flat';
      var deltaTxt = dW == null ? '' :
        (dW > 0 ? '+' : dW < 0 ? '−' : '') + Math.abs(dW).toFixed(1) + ' kg';

      var courses = study.courses || [];
      var activeCourses = courses.filter(function (c) { return c.status === '进行中'; }).length;

      var projects = (eng.projects || []).filter(function (p) { return p.status !== '已结束'; });

      var streak = P.streak(checkin.entries);
      var checkins = checkin.entries || [];

      var thoughts = (think.entries || []).slice().sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      }).slice(0, 3);

      var weeks = (reviews.weeks || []).slice().sort(function (a, b) {
        return a.week < b.week ? 1 : -1;
      });
      var latestWeek = weeks[0];

      var html = '';

      html +=
        '<div class="hero">' +
          '<h1>' + e(profile.headline || '个人面板') + '</h1>' +
          '<p>' + e(profile.focus || '') + '</p>' +
          '<div class="hero-meta">' +
            (profile.school ? '<span class="chip">' + e(profile.school) + '</span>' : '') +
            (profile.major ? '<span class="chip">' + e(profile.major) + '</span>' : '') +
            (profile.stage ? '<span class="chip">' + e(profile.stage) + '</span>' : '') +
            '<span class="chip dim mono">' + e(profile.handle || '') + '</span>' +
          '</div>' +
        '</div>';

      /* KPI */
      html += '<div class="grid">';

      html +=
        '<div class="card col-3 col-4m">' +
          '<div class="card-label">体重 <span class="delta ' + deltaCls + '">' +
            deltaTxt + '</span></div>' +
          '<div class="kpi"><span class="kpi-num">' +
            (last ? P.fmtNum(last.kg, 1) : '—') + '</span>' +
            '<span class="kpi-unit">kg</span></div>' +
          '<div class="kpi-sub">' +
            (first && last
              ? '从 ' + P.fmtNum(first.kg, 1) + ' 起 · ' + spanDays + ' 天'
              : '还没有体重记录') +
          '</div>' +
        '</div>';

      html +=
        '<div class="card col-3 col-4m">' +
          '<div class="card-label">连续打卡</div>' +
          '<div class="kpi"><span class="kpi-num">' + streak + '</span>' +
            '<span class="kpi-unit">天</span></div>' +
          '<div class="kpi-sub">' +
            (checkins.length ? '累计 ' + checkins.length + ' 天有记录' : '还没有打卡记录') +
          '</div>' +
        '</div>';

      html +=
        '<div class="card col-3 col-4m">' +
          '<div class="card-label">课程</div>' +
          '<div class="kpi"><span class="kpi-num">' + activeCourses + '/' +
            courses.length + '</span><span class="kpi-unit">进行中</span></div>' +
          '<div class="kpi-sub">' + e(study.semester || '') + ' 学期</div>' +
        '</div>';

      html +=
        '<div class="card col-3 col-4m">' +
          '<div class="card-label">在建工程</div>' +
          '<div class="kpi"><span class="kpi-num">' + projects.length + '</span>' +
            '<span class="kpi-unit">个</span></div>' +
          '<div class="kpi-sub">' +
            (projects.length ? e(projects.map(function (p) { return p.name; }).join(' · ')) : '暂无') +
          '</div>' +
        '</div>';

      html += '</div>';

      /* 体重曲线 + 热力图 */
      html += '<div class="section"><div class="grid">';

      html +=
        '<div class="card col-8">' +
          '<div class="card-label">体重趋势 <span class="muted mono small">' +
            (weights.length ? weights.length + ' 条记录' : '') + '</span></div>' +
          (weights.length
            ? P.lineChart(
                weights.map(function (w) { return { x: w.date, y: w.kg }; }),
                { height: 190, color: '#3ddc84' }
              )
            : '<div class="empty">还没有体重记录，让 agent 往 <code>data/fitness.json</code> 里加一条。</div>') +
        '</div>';

      html +=
        '<div class="card col-4">' +
          '<div class="card-label">打卡 · 近半年</div>' +
          P.heatmap(checkins, 26) +
          '<div class="heat-legend">少 <span class="heat-cell" data-lv="0"></span>' +
            '<span class="heat-cell" data-lv="1"></span>' +
            '<span class="heat-cell" data-lv="2"></span>' +
            '<span class="heat-cell" data-lv="3"></span>' +
            '<span class="heat-cell" data-lv="4"></span> 多</div>' +
        '</div>';

      html += '</div></div>';

      /* 思考 + 复盘 */
      html += '<div class="section"><div class="grid">';

      html += '<div class="card col-6"><div class="card-label">最近在想</div>';
      if (thoughts.length) {
        html += '<div class="rows">' + thoughts.map(function (t) {
          return '<div class="row">' +
            '<div class="row-main">' +
              '<div class="row-title">' + e(t.title) +
                ' <span class="chip violet">' + e(t.topic) + '</span></div>' +
              '<div class="row-sub">' + e((t.body || '').slice(0, 60)) + '</div>' +
            '</div>' +
            '<span class="row-num">' + P.shortDate(t.date) + '</span>' +
          '</div>';
        }).join('') + '</div>' +
        '<div class="mt-14"><a href="thinking.html" class="small">全部思考 →</a></div>';
      } else {
        html += '<div class="empty">还没有思考条目</div>';
      }
      html += '</div>';

      html += '<div class="card col-6"><div class="card-label">本周复盘</div>';
      if (latestWeek) {
        html +=
          '<div class="row-title">' + e(latestWeek.week) + ' ' +
            '<span class="chip dim">' + e(latestWeek.range || '') + '</span></div>' +
          '<p class="small muted mt-8">' + e(latestWeek.summary || '') + '</p>';
      } else {
        html += '<div class="empty">还没有周复盘。每周日让 agent 起一份。</div>';
      }
      html += '<div class="mt-14"><a href="review.html" class="small">复盘归档 →</a></div>';
      html += '</div>';

      html += '</div></div>';

      /* 本机私密区 */
      if (priv) {
        html += '<div class="section"><div class="grid"><div class="card col-12 private-card">' +
          '<div class="card-label">本机私密区 · 只在这台电脑可见</div>';
        if (priv.headline) html += '<p class="small">' + e(priv.headline) + '</p>';
        var pn = priv.notes || [];
        if (pn.length) {
          html += '<div class="rows mt-8">' + pn.map(function (n) {
            return '<div class="row"><div class="row-main"><div class="row-sub">' +
              e(n.text) + '</div></div><span class="row-num">' +
              P.shortDate(n.date) + '</span></div>';
          }).join('') + '</div>';
        }
        html += '</div></div></div>';
      }

      view.innerHTML = html;
    });
  });
})();
