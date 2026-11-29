/* 健身页 */
(function () {
  'use strict';
  var P = window.Panel;
  var e = P.esc;

  P.boot('fitness', function (profile, view) {
    return P.loadOptional('data/fitness.json').then(function (d) {
      d = d || {};
      var weights = (d.weights || []).slice().sort(function (a, b) {
        return a.date < b.date ? -1 : 1;
      });
      var first = weights[0];
      var last = weights[weights.length - 1];
      var dW = first && last ? last.kg - first.kg : null;
      var spanDays = first && last ? P.daysBetween(first.date, last.date) : null;
      var perWeek = (dW != null && spanDays > 0) ? (dW / spanDays) * 7 : null;
      var cls = dW == null ? 'flat' : dW < 0 ? 'good' : dW > 0 ? 'bad' : 'flat';

      var workouts = (d.workouts || []).slice().sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      });
      var targets = d.targets || {};

      var html = '<div class="page-head">' +
        '<h1>健身</h1>' +
        '<p>目标是减脂。体重按天记，训练按次记，蛋白按天对目标。</p>' +
        '</div>';

      /* KPI */
      html += '<div class="grid">';

      html += '<div class="card col-4 col-4m">' +
        '<div class="card-label">当前体重</div>' +
        '<div class="kpi"><span class="kpi-num">' +
          (last ? P.fmtNum(last.kg, 1) : '—') + '</span>' +
          '<span class="kpi-unit">kg</span></div>' +
        '<div class="kpi-sub">' + (last ? '记录于 ' + P.shortDate(last.date) : '还没有记录') +
        '</div></div>';

      html += '<div class="card col-4 col-4m">' +
        '<div class="card-label">累计变化 <span class="delta ' + cls + '">' +
          (dW == null ? '' : (dW > 0 ? '+' : dW < 0 ? '−' : '') +
            Math.abs(dW).toFixed(1) + ' kg') + '</span></div>' +
        '<div class="kpi"><span class="kpi-num">' +
          (perWeek == null ? '—' : (perWeek > 0 ? '+' : perWeek < 0 ? '−' : '') +
            Math.abs(perWeek).toFixed(2)) + '</span>' +
          '<span class="kpi-unit">kg / 周</span></div>' +
        '<div class="kpi-sub">' + (spanDays ? '统计算自 ' + spanDays + ' 天' : '数据不足') +
        '</div></div>';

      html += '<div class="card col-4 col-4m">' +
        '<div class="card-label">身高</div>' +
        '<div class="kpi"><span class="kpi-num">' + (d.heightCm || '—') + '</span>' +
          '<span class="kpi-unit">cm</span></div>' +
        '<div class="kpi-sub">目标体重：' +
          (d.weightTargetKg ? d.weightTargetKg + ' kg' : '未设定') + '</div></div>';

      html += '</div>';

      /* 曲线 */
      html += '<div class="section"><div class="section-head">' +
        '<h2>体重趋势</h2><span class="hint">' + weights.length + ' 条记录</span></div>' +
        '<div class="card">' +
        (weights.length
          ? P.lineChart(weights.map(function (w) { return { x: w.date, y: w.kg }; }),
              { height: 230, color: '#3ddc84' })
          : '<div class="empty">还没有体重记录。往 data/fitness.json 的 weights 里加一条：' +
            '{"date":"2026-11-30","kg":89.2}</div>') +
        '</div></div>';

      /* 目标 + 备注 */
      html += '<div class="section"><div class="grid">';

      html += '<div class="card col-6"><div class="card-label">每日目标</div>';
      var tg = [
        ['蛋白质', targets.proteinG ? targets.proteinG + ' g' : '未设定'],
        ['热量', targets.kcal ? targets.kcal + ' kcal' : '未设定'],
        ['训练', targets.workoutsPerWeek ? targets.workoutsPerWeek + ' 次 / 周' : '未设定']
      ];
      html += '<div class="rows">' + tg.map(function (t) {
        return '<div class="row"><div class="row-main"><div class="row-sub">' + t[0] +
          '</div></div><span class="row-num">' + t[1] + '</span></div>';
      }).join('') + '</div></div>';

      html += '<div class="card col-6"><div class="card-label">执行笔记</div>';
      var notes = d.notes || [];
      if (notes.length) {
        html += '<div class="rows">' + notes.map(function (n) {
          return '<div class="row"><div class="row-main"><div class="row-sub">' +
            e(n) + '</div></div></div>';
        }).join('') + '</div>';
      } else {
        html += '<div class="empty">还没有笔记</div>';
      }
      html += '</div>';

      html += '</div></div>';

      /* 训练记录 */
      html += '<div class="section"><div class="section-head"><h2>训练记录</h2>' +
        '<span class="hint">' + workouts.length + ' 次</span></div>';
      if (workouts.length) {
        html += '<div class="card"><div class="timeline">' + workouts.map(function (w, i) {
          return '<div class="tl-item' + (i === 0 ? ' hi' : '') + '">' +
            '<div class="tl-date">' + e(w.date) + '</div>' +
            '<div class="tl-title">' + e(w.title || w.type || '') + '</div>' +
            (w.body ? '<div class="tl-body">' + e(w.body) + '</div>' : '') +
          '</div>';
        }).join('') + '</div></div>';
      } else {
        html += '<div class="card"><div class="empty">' +
          '还没有训练记录。往 data/fitness.json 的 workouts 里加：' +
          '<span class="mono">{"date":"2026-11-30","title":"胸 + 三头","body":"卧推 4×8 @40kg"}</span>' +
          '</div></div>';
      }
      html += '</div>';

      view.innerHTML = html;
    });
  });
})();
