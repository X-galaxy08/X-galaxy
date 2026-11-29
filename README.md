# X Galaxy · 个人面板

生活维度的静态看板。学习、健身、工程、思考、复盘，全部由 `data/*.json` 驱动，
页面零依赖、零构建，push 到 GitHub 就更新。

> 设计前提：**数据源是 agent 能直接读写的文件**，不是数据库、不是表单后台。
> 所以真相在 `data/`，页面只是渲染层。

## 目录

```
.
├── index.html              总览
├── study.html              学习
├── fitness.html            健身
├── engineering.html        工程
├── thinking.html           思考
├── review.html             复盘
├── assets/
│   ├── app.css             全部样式
│   ├── app.js              导航 / 取数 / 格式化 / 图表
│   └── pages/*.js          每页的渲染逻辑
├── data/                   ← 唯一真相源
│   ├── profile.json        基本信息
│   ├── study.json          课程 + 学习日志
│   ├── fitness.json        体重 / 训练 / 目标
│   ├── engineering.json    项目 + 实践日志
│   ├── thinking.json       思考条目
│   ├── checkin.json        每日打卡
│   └── reviews.json        周复盘
├── private/                本机私密区（不进仓库）
└── tools/
    ├── serve.mjs           本地预览服务器
    └── validate.mjs        数据结构校验
```

## 本地跑

```bash
node tools/serve.mjs        # → http://127.0.0.1:8788
```

**不要直接双击 html 打开** —— 浏览器会拦掉 `fetch` 读 JSON。
`private/` 也只有走这个服务器才会被读到，所以私密区只在本地可见。

改了 `assets/*.css` / `*.js` 之后，记得把各 html 里 `?v=1` 的数字 +1，
否则浏览器可能吃缓存。

## 数据怎么改

改 `data/` 里对应文件，跑一遍校验，提交就行：

```bash
node tools/validate.mjs
git add -A && git commit -m "data: 更新体重" && git push
```

各文件字段说明见 [AGENTS.md](AGENTS.md)（那份是写给 agent 看的，也是给人看的）。

## 公开边界

| 层 | 位置 | 是否上仓库 |
|---|---|---|
| 页面代码 | `*.html` `assets/` | 公开 |
| 面板数据 | `data/` | 公开 |
| 私密记录 | `private/` | **不进仓库，只在本机预览可见** |

仓库公开 = `data/` 和 commit 历史都公开，删掉的记录仍在历史里。
**一辈子不想被人看到的东西，别写进 `data/`。**

## 部署

GitHub Pages：仓库 Settings → Pages → Source 选 `main` 分支 `/ (root)`。
没有构建步骤，推上去就是最新版。

## 加一个新维度

1. `data/<name>.json` 放数据
2. `assets/pages/<name>.js` 写渲染
3. 复制任一 html 改三处：`<title>`、`app.css?v`、`pages/<name>.js`
4. `assets/app.js` 顶部的 `NAV` 数组加一项
5. `index.html` 的总览里加一张 KPI 卡
