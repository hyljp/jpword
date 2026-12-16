// 生成网站：读取 words/YYYY-MM-DD.md，输出到 _site/
// 用法：node build.js

import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, cpSync } from 'node:fs';
import { marked } from 'marked';

const SITE_TITLE = '我的单词本';
const SRC = 'words';
const OUT = '_site';
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// 读取所有单词文件，新的在前
const days = readdirSync(SRC)
  .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
  .sort()
  .reverse()
  .map((file) => {
    const slug = file.slice(0, -3);
    const [y, m, d] = slug.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
      throw new Error(`文件名里的日期不存在：${SRC}/${file}`);
    }
    const tokens = marked.lexer(readFileSync(`${SRC}/${file}`, 'utf8'));
    const count = tokens.filter((t) => t.type === 'list').reduce((n, t) => n + t.items.length, 0);
    return {
      slug,
      year: y,
      month: m,
      label: `${m}月${d}日（${WEEKDAYS[date.getUTCDay()]}）`,
      count,
      html: marked.parser(tokens),
    };
  });

const page = (title, body) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="icon" type="image/png" sizes="16x16" href="icons/favicon-16.png">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="48x48" href="icons/favicon-48.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="stylesheet" href="style.css">
</head>
<body>
${body}
</body>
</html>
`;

// 目录页：按月折叠，最新的一个月默认展开
function renderIndex() {
  const total = days.reduce((n, d) => n + d.count, 0);
  const months = [];
  for (const day of days) {
    const name = `${day.year}年${day.month}月`;
    if (months.at(-1)?.name !== name) months.push({ name, days: [] });
    months.at(-1).days.push(day);
  }

  let html = `<header class="cover">
<h1>${esc(SITE_TITLE)}</h1>
<p class="meta">${days.length} 天 · ${total} 词</p>
</header>
<main class="toc">
`;
  months.forEach((month, i) => {
    const words = month.days.reduce((n, d) => n + d.count, 0);
    html += `<details${i === 0 ? ' open' : ''}>
<summary><span class="month">${month.name}</span><span class="count">${month.days.length} 天 · ${words} 词</span></summary>
<ol>
`;
    for (const day of month.days) {
      html += `<li><a href="${day.slug}.html"><span class="day">${day.label}</span><span class="dots"></span><span class="count">${day.count} 词</span></a></li>\n`;
    }
    html += '</ol>\n</details>\n';
  });
  if (!days.length) html += '<p class="meta">还没有内容。</p>\n';
  html += '</main>';
  return page(SITE_TITLE, html);
}

// 每天的单词页。days 是新的在前，所以 i-1 是后一天，i+1 是前一天
function renderDay(day, i) {
  const newer = days[i - 1];
  const older = days[i + 1];
  const link = (d, text, cls) => (d ? `<a class="${cls}" href="${d.slug}.html">${text}</a>` : `<span class="${cls}"></span>`);
  return page(
    `${day.label} · ${SITE_TITLE}`,
    `<nav class="top"><a href="./">← 目录</a></nav>
<header class="chapter">
<h1>${day.label}</h1>
<p class="meta">${day.year}年 · ${day.count} 词</p>
</header>
<article lang="ja">
${day.html}</article>
<nav class="pager">
${link(older, '← 前一天', 'prev')}
${link(newer, '后一天 →', 'next')}
</nav>`,
  );
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
writeFileSync(`${OUT}/index.html`, renderIndex());
days.forEach((day, i) => writeFileSync(`${OUT}/${day.slug}.html`, renderDay(day, i)));
copyFileSync('style.css', `${OUT}/style.css`);
cpSync('icons', `${OUT}/icons`, { recursive: true });
writeFileSync(`${OUT}/.nojekyll`, '');

console.log(`已生成 ${days.length} 天，输出在 ${OUT}/`);
