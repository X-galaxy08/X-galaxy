# AGENTS.md

给接手这个仓库的 agent 看的协议。**先读这份，再动文件。**

## 这个仓库是什么

X Galaxy 的个人面板。结构固定：`data/*.json` 是唯一真相源，页面是纯渲染层，
没有构建、没有依赖、没有后端。改数据 = 改面板。

## 铁律

1. **只 append，不重写。** 往数组里追加条目、改单个字段。
   永远不要因为「顺手整理」把整个文件重新生成——会丢掉别人（或用户手改）的内容。
2. **日期一律 `YYYY-MM-DD`。** 不允许 `2026/11/29`、`11-29`、时间戳。
3. **id 用短横线小写**，`math-analysis` / `agi-001`，且在同类里唯一。
4. **数字用 number，不用字符串。** `"kg": 89.5` 不是 `"89.5"`。
5. **不确定的字段填 `null` 或空数组，不要编。** 宁可页面显示「未设定」。
6. 改完 `data/` 一定跑 `node tools/validate.mjs`，过了再提交。
7. 改了 `assets/` 下任何 css/js，把所有 html 里的 `?v=N` 一起 +1。

## 公开 / 私密分界

- `data/` → **公开**。写进去就等于发到网上，且 commit 历史不可撤回。
- `private/local.json` → **只在本机**，`.gitignore` 已排除。真实内容永不提交。
- 判断标准：**用户会不会希望陌生人看到这条？** 犹豫就放 `private/`。
  需要公开但含敏感数值时，写趋势、比例，不写绝对值。

## 各文件 schema

### `data/profile.json`
```json
{
  "name": "X Galaxy",
  "handle": "X-galaxy08",
  "school": "...", "major": "...", "stage": "大一 · 2026 秋",
  "headline": "总览页主标题",
  "focus": "一句话现状",
  "updated": "2026-11-29"
}
```
`updated` 每次改完数据顺手更新。

### `data/fitness.json`
```json
{
  "heightCm": 185,
  "weightTargetKg": null,
  "targets": { "proteinG": 140, "kcal": null, "workoutsPerWeek": null },
  "weights": [{ "date": "2026-11-29", "kg": 89.5, "note": "" }],
  "workouts": [{ "date": "2026-11-30", "title": "胸 + 三头", "body": "卧推 4×8 @40kg" }],
  "notes": ["长期可复用的执行经验"]
}
```
- `weights` 按日期升序追加。
- `note` 只在有特殊说明时写（如「起点」「感冒停练」）。

### `data/study.json`
```json
{
  "semester": "2026 秋",
  "courses": [{
    "id": "math-analysis", "name": "工科数学分析", "kind": "专业核心",
    "status": "进行中", "progress": null, "next": "", "note": ""
  }],
  "log": [{ "date": "2026-11-29", "course": "工科数学分析", "title": "第七章完结", "body": "" }]
}
```
- `status` 取值：`进行中` / `未开工` / `暂停` / `已结束`。
- `progress` 是 0–100 的数字或 `null`。**不要为了填满而瞎估。**

### `data/engineering.json`
```json
{
  "projects": [{
    "id": "suckers", "name": "飒客 SUCKERS 团队站", "role": "前端 / 部署",
    "status": "进行中", "stack": ["静态 HTML/CSS/JS", "Node"],
    "summary": "一句话", "links": [{ "label": "站点", "url": "https://..." }]
  }],
  "log": [{ "date": "2026-11-29", "project": "suckers", "title": "修好了 X", "body": "原因 / 做法" }]
}
```
- `log.body` 写「卡在哪 / 怎么解的」，不写流水账。

### `data/thinking.json`
```json
{
  "entries": [{
    "id": "agi-001", "topic": "AGI", "title": "对 AGI 的探讨",
    "date": "2026-11-29", "tags": ["AGI"], "body": "正文，可多段（\n 分隔）"
  }]
}
```
- `topic` 是粗分类（AGI / AI 虚无主义 / 随想…），`tags` 是细标签。
- 这是「待推敲的判断」，不是学习笔记。

### `data/checkin.json`
```json
{
  "dimensions": [{ "key": "study", "label": "学习" }],
  "entries": [{ "date": "2026-11-29", "items": ["study", "fitness"], "note": "" }]
}
```
- 一天只能有一条，重复会被校验拦下。
- `items` 里放当天真正推进了的维度 key。

### `data/reviews.json`
```json
{
  "weeks": [{
    "week": "2026-W48", "range": "11/23 – 11/29", "summary": "这周的一句话",
    "wins": ["做成的事"], "issues": ["卡住的"], "next": ["下周最重要的一件"]
  }]
}
```
- `week` 必须是 `YYYY-Www`。`next` 最多 3 条，写能验收的。

## 常见任务怎么写

**用户说「今天体重 89.2」**
→ 往 `fitness.weights` 追加 `{date: 今天, kg: 89.2}`，更新 `profile.updated`。

**用户说「帮我写本周复盘」**
→ 读 `checkin.entries` 本周记录 + `fitness.weights` + `engineering.log`，
起草 `reviews.weeks` 一条，**先给他看再提交**。

**用户说「记一条思考」**
→ 往 `thinking.entries` 追加，`id` 用 `<topic拼音>-<三位序号>`。

**用户说「加一个新维度」**
→ 按 README 末尾五步走，别忘了 `app.js` 里的 `NAV`。

## 提交信息

```
data: 11-29 体重 89.5
data: 新增思考 agi-002
feat: 加「阅读」维度
fix: 修复热力图跨月错位
```
