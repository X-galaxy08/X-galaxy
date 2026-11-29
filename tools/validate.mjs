#!/usr/bin/env node
/**
 * 数据校验：每次 push 前跑一遍，保证 data/*.json 结构没被改坏。
 *
 *   node tools/validate.mjs
 *
 * 只做结构层面的硬检查（缺字段、日期格式、体重排序），
 * 不判断内容写得好不好——那是人的事。
 */
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const errors = [];
const warns = [];

const iso = /^\d{4}-\d{2}-\d{2}$/;

async function load(name) {
  const p = join(ROOT, 'data', name);
  try {
    return JSON.parse(await readFile(p, 'utf8'));
  } catch (err) {
    errors.push(`data/${name}: 读不出来 → ${err.message}`);
    return null;
  }
}

function need(obj, path, cond, msg) {
  if (!cond) errors.push(`${path}: ${msg}`);
}

/* ---------- profile ---------- */
const profile = await load('profile.json');
if (profile) {
  need(profile, 'profile.json', typeof profile.name === 'string' && profile.name, '缺 name');
  need(profile, 'profile.json', typeof profile.updated === 'string' && iso.test(profile.updated),
    'updated 必须是 YYYY-MM-DD');
}

/* ---------- fitness ---------- */
const fit = await load('fitness.json');
if (fit) {
  if (!Array.isArray(fit.weights)) {
    errors.push('fitness.json: weights 必须是数组');
  } else {
    let prev = null;
    fit.weights.forEach((w, i) => {
      const at = `fitness.json: weights[${i}]`;
      need(w, at, typeof w.date === 'string' && iso.test(w.date), 'date 必须是 YYYY-MM-DD');
      need(w, at, typeof w.kg === 'number' && w.kg > 20 && w.kg < 400, 'kg 必须是 20–400 的数字');
      if (prev && w.date < prev.date) warns.push(`${at}: 日期顺序乱了（会按日期排，不影响显示）`);
      prev = w;
    });
  }
}

/* ---------- study ---------- */
const study = await load('study.json');
if (study) {
  if (!Array.isArray(study.courses)) {
    errors.push('study.json: courses 必须是数组');
  } else {
    const ids = new Set();
    study.courses.forEach((c, i) => {
      const at = `study.json: courses[${i}]`;
      need(c, at, typeof c.id === 'string' && c.id, '缺 id');
      need(c, at, typeof c.name === 'string' && c.name, '缺 name');
      if (c.id && ids.has(c.id)) errors.push(`${at}: id 重复 ${c.id}`);
      ids.add(c.id);
      if (c.progress !== null && c.progress !== undefined) {
        need(c, at, typeof c.progress === 'number' && c.progress >= 0 && c.progress <= 100,
          'progress 必须是 0–100 的数字或 null');
      }
    });
  }
  if (Array.isArray(study.log)) {
    study.log.forEach((l, i) => {
      need(l, `study.json: log[${i}]`,
        typeof l.date === 'string' && iso.test(l.date), 'date 必须是 YYYY-MM-DD');
    });
  }
}

/* ---------- engineering ---------- */
const eng = await load('engineering.json');
if (eng) {
  if (!Array.isArray(eng.projects)) errors.push('engineering.json: projects 必须是数组');
  else {
    eng.projects.forEach((p, i) => {
      const at = `engineering.json: projects[${i}]`;
      need(p, at, typeof p.id === 'string' && p.id, '缺 id');
      need(p, at, typeof p.name === 'string' && p.name, '缺 name');
    });
  }
  if (Array.isArray(eng.log)) {
    eng.log.forEach((l, i) => {
      need(l, `engineering.json: log[${i}]`,
        typeof l.date === 'string' && iso.test(l.date), 'date 必须是 YYYY-MM-DD');
    });
  }
}

/* ---------- thinking ---------- */
const think = await load('thinking.json');
if (think) {
  if (!Array.isArray(think.entries)) errors.push('thinking.json: entries 必须是数组');
  else {
    const ids = new Set();
    think.entries.forEach((t, i) => {
      const at = `thinking.json: entries[${i}]`;
      need(t, at, typeof t.id === 'string' && t.id, '缺 id');
      need(t, at, typeof t.title === 'string' && t.title, '缺 title');
      need(t, at, typeof t.date === 'string' && iso.test(t.date), 'date 必须是 YYYY-MM-DD');
      if (t.id && ids.has(t.id)) errors.push(`${at}: id 重复 ${t.id}`);
      ids.add(t.id);
    });
  }
}

/* ---------- checkin ---------- */
const checkin = await load('checkin.json');
if (checkin) {
  if (!Array.isArray(checkin.entries)) errors.push('checkin.json: entries 必须是数组');
  else {
    const seen = new Set();
    checkin.entries.forEach((c, i) => {
      const at = `checkin.json: entries[${i}]`;
      need(c, at, typeof c.date === 'string' && iso.test(c.date), 'date 必须是 YYYY-MM-DD');
      if (c.date && seen.has(c.date)) errors.push(`${at}: 同一天有两条打卡 ${c.date}`);
      seen.add(c.date);
      if (c.items && !Array.isArray(c.items)) errors.push(`${at}: items 必须是数组`);
    });
  }
}

/* ---------- reviews ---------- */
const reviews = await load('reviews.json');
if (reviews) {
  if (!Array.isArray(reviews.weeks)) errors.push('reviews.json: weeks 必须是数组');
  else {
    reviews.weeks.forEach((w, i) => {
      const at = `reviews.json: weeks[${i}]`;
      need(w, at, typeof w.week === 'string' && /^\d{4}-W\d{2}$/.test(w.week),
        'week 必须是 YYYY-Www（如 2026-W48）');
    });
  }
}

/* ---------- 输出 ---------- */
warns.forEach((w) => console.log('  warn  ' + w));

if (errors.length) {
  console.error('\n校验失败，共 ' + errors.length + ' 处：');
  errors.forEach((e, i) => console.error('  ' + (i + 1) + '. ' + e));
  process.exit(1);
}

console.log('校验通过：data/*.json 结构正常' + (warns.length ? `（${warns.length} 条提醒）` : ''));
