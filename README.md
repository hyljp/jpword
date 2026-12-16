# 我的单词本

每天一篇 Markdown，推送后 GitHub 自动生成网站。首页是目录，点进去看当天的单词。

## 每天怎么加单词

在 `words/` 文件夹里新建一个文件，文件名就是日期：`words/2026-12-17.md`。

内容只写单词列表，不需要别的东西：

```markdown
- **単語**（たんご）：单词
  - 例：新しい単語を覚える。
- **案外**（あんがい）：意外地
```

- 每个单词一行，用 `- ` 开头，单词用 `**` 加粗
- 例句可选，在下一行缩进两个空格再写 `- 例：…`
- 首页的“几词”就是数 `- ` 开头的行（例句不算）

**电脑网页端**：打开仓库 → 进入 `words` 文件夹 → Add file → Create new file → 填文件名和内容 → Commit changes。

**手机端**：用手机浏览器打开 github.com 上的仓库（建议勾选“桌面版网站”），操作同上。

提交后 1～2 分钟网站会更新，进度可以在仓库的 Actions 页面看到。

改错了直接编辑那个文件再提交就行；删掉文件，那一天就会从网站上消失。

## 第一次设置（只做一次）

1. 在 GitHub 新建一个仓库，把这个文件夹里的文件全部推上去（`node_modules/` 和 `_site/` 不用推）。
2. 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。
3. 打开 Actions 页面，等“发布网站”跑完（第一次可以点 Run workflow 手动触发）。
4. 网址是 `https://<用户名>.github.io/<仓库名>/`。

## 文件说明

```
words/            每天的单词，文件名必须是 YYYY-MM-DD.md
build.js          生成网站的脚本
style.css         样式
icons/            网站图标
.github/workflows/pages.yml   推送后自动生成并发布
```

想改网站标题，改 `build.js` 第一行附近的 `SITE_TITLE`。

## 在电脑上预览（可选）

需要装 Node.js。

```
npm install
node build.js
```

然后用浏览器打开 `_site/index.html`。
