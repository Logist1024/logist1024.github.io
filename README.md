# logist1024.github.io

个人主页 · 纯静态（HTML + CSS + 原生 JS），无框架、无构建步骤、无外部运行时依赖，直接推送到 GitHub Pages 即可上线。

## 本地预览

直接双击 `index.html` 就能看，但它的动画/平滑滚动在 `file://` 下会有差异，建议起一个本地服务：

```bash
# 任选一个
python -m http.server 8080
npx serve .
```

然后打开 <http://localhost:8080>。

## 文件结构

```
.
├── index.html          # 主页内容 + 网站导航视图（你 90% 的修改都在这里）
├── favicon.png         # Apple 触控图标与头像源图（160×160）
├── assets/
│   ├── css/style.css   # 全部样式（配色改 :root 即可，含导航视图）
│   ├── js/main.js      # 全部交互：进场动画、导航高亮、复制、视图切换等
│   ├── fonts/          # 本地可变字体 Inter / Newsreader（已按页面字符做子集化）
│   └── img/            # 页面头像、标签图标、分享封面，site-icons/ 为导航卡片图标
├── .nojekyll           # 告诉 GitHub Pages 别跑 Jekyll
└── README.md
```

## 怎么改成你自己的

打开 `index.html`，下面这些位置是页面内容的主要入口：

| 想改什么 | 去哪里找 |
| --- | --- |
| 名字、简介 | 首屏 `<section class="hero">` 里的 `hero-title` / `hero-desc` |
| 网站名称 | `<title>`、`og:title` 和侧栏/页脚的 `.brand-text`，目前统一为 `Logist的个人主页`，切换视图时不变 |
| 页面头像 | `assets/img/avatar.webp`，首屏、侧栏和页脚共用；建议换成正方形图片 |
| 标签页 / Apple 图标 | `assets/img/favicon-32.png`（32×32）与根目录 `favicon.png`（160×160） |
| 关于我几段文字 | `id="about"` 区块的 `about-text` |
| 项目卡片 | `id="work"` 区块，每个 `work-card` 复制一份就是新项目 |
| 邮箱、社交链接 | `id="contact"` 区块 + 顶部导航的 GitHub 链接 |
| 网站导航 | `index.html` 里的 `#linksView`，与 `#homeView` 切换；侧栏（移动端顶部导航）的「网站导航」按钮触发 |
| 网页标题与分享信息 | `<head>` 里的 `<title>`、`<link rel="canonical">` 和 `og:` / `twitter:` 系列 meta |
| 社交分享封面 | `assets/img/og-cover.png`（1200×630）；换图后同步修改 `og:image` / `twitter:image` 的地址 |

### 编辑网站导航（页面切换）

导航（`#siteHeader > .header-inner`）在桌面端是**左侧固定栏**、移动端仍是顶部栏 + 汉堡菜单；切换视图时它保持不变。下面的内容是两块 `.page-view`：`#homeView`（首页）和 `#linksView`（网址导航）。

- 点侧栏/顶部导航的「网站导航」切到导航页，地址会同步为 `#links`，刷新或分享该地址可直接打开，浏览器前进/后退也能切换。
- 在导航页点 logo /「关于 / 项目」或按 `Esc` 可返回首页；搜索框里按 `Esc` 会先清空搜索。
- 工具栏会随收录数量自动出现：当前收录 7 条，自动显示搜索框和 4 个有内容的分类（常用、合作伙伴、推广、友链），没有内容的分类自动隐藏。只有 1 条链接时工具栏会整体收起；从第 2 条起恢复搜索框，至少有两个有内容的分类时才显示分类筛选。`/` 快捷键仅在搜索框可用时生效。
- 页脚只在首页显示，导航页不显示。

导航页目前有 GitHub、1 条友情链接和 5 条推广/邀请链接，共 **7 张卡片**。想加链接就复制任意 `.quick-card`，改这几处即可；复制后刷新页面，搜索与分类会根据内容自动启用：

- `data-cat`：分类标识（`frequent` / `sponsor` / `partner` / `promo` / `friend`），决定头像和小标签的颜色；需要同时属于多个分类时用空格分开（如 `friend partner`），卡片会同时出现在这些分类的筛选结果里，主色取最后一个分类
- `data-text`：搜索关键词，把名称、描述、网址写进去用空格隔开
- `href` 和 `data-url`：目标网址（两处要一致）
- `.quick-card__icon`：导航卡片图标，当前使用 `assets/img/site-icons/` 下的本地官网图标；`.quick-card__icon-fallback` 是加载失败时显示的文字标识
- `.quick-card__tag`：小标识文字（常用 / 赞助 / 合作伙伴 / 推广 / 友链）；一张卡片要带多个标识时，把它们一起放进 `.quick-card__tags`（如 HAPI 的「友链 + 合作伙伴」），额外标识加 `.quick-card__tag--partner` 这类修饰类即可沿用对应分类的配色，卡片本身再加 `.quick-card--multi-tag` 留出底部空间
- `.quick-card__title` / `.quick-card__desc` / `.quick-card__url`：显示的名称、描述、网址文本
- `.quick-card__copy` 的 `data-name` 与 `aria-label`：复制成功时的提示文字与无障碍标签

### 换成自己的头像

页面内的头像（首屏、侧栏、页脚）统一引用 `assets/img/avatar.webp`，浏览器标签图标引用 `assets/img/favicon-32.png`，根目录的 `favicon.png` 继续用于 Apple 触控图标。换头像时建议同时替换这三个文件，避免不同位置显示不一致。

如果只想替换页面里的照片、不改站点图标，把新图保存为 `assets/img/avatar.jpg`，再把 `index.html` 中三处 `assets/img/avatar.webp`（`hero-avatar` 以及顶栏/页脚的 `brand-mark`）换成 `assets/img/avatar.jpg` 即可。

分享封面是独立图片，不随头像自动变化；需要时替换 `assets/img/og-cover.png` 并清理社交平台的链接缓存。

### 换配色

只改 `assets/css/style.css` 顶部的 `:root` 变量：

```css
--bg: #fefbf9;           /* 暖白页面底色 */
--surface: #ffffff;      /* 卡片底色 */
--ink: #2b2521;          /* 标题 / 深文字 */
--muted: #6b635c;        /* 次要文字 */
--muted-dim: #746c65;    /* 页脚等更轻的文字，仍保证对比度 */
--accent: #f46f02;       /* 亮暖橙：只用于圆点、线条等装饰 */
--accent-deep: #b34700;  /* 文字、按钮和选中态使用的深暖橙 */
--accent-strong: #923800; /* 主按钮悬停 / 复制成功态 */
--accent-soft: #ff9d4d;
--accent-wash: #fff2e8;
--accent-wash-2: #ffead9;
```

视觉语言参考 [QwenPaw](https://qwenpaw.agentscope.io/)：暖白底 + 暖橙点缀，
Newsreader 衬线标题（名字用斜体渐变）搭配 Inter 正文，卡片是白底 + 暖色描边 + 轻投影。
亮橙配浅底、浅灰小字的对比度不足，因此亮橙只保留给装饰；正文、按钮和选中态请继续使用 `--accent-deep` / `--accent-strong`，不要把文字颜色改回 `--accent`。字体已放在 `assets/fonts/`，不依赖外部 CDN。

## 部署到 GitHub Pages

仓库已经配好远程地址，第一次推送：

```bash
git add .
git commit -m "feat: 个人主页初始版本"
git push -u origin main
```

然后在 GitHub 仓库页面：**Settings → Pages → Build and deployment**，
Source 选 `Deploy from a branch`，Branch 选 `main` / `(root)`，保存。

等 1~2 分钟，访问 <https://logist1024.github.io/> 即可。

> 以后每次 `git push`，Pages 会自动重新部署，不需要手动操作。

## 已包含的细节

- 暖白底 + 暖橙点缀、衬线标题的编辑感视觉风格（参考 QwenPaw）；文字、按钮、聚焦环与选中态均按 WCAG AA 对比度调整
- 桌面端左侧固定栏导航（1024px 起），平板/移动端顶部栏 + 汉堡菜单；项目卡片按可用宽度自动排成 3 / 2 / 1 列
- 首屏「查看项目」主操作、项目标题与源码双入口；联系区明确区分「复制邮箱」和「发邮件」
- 导航页标题与说明可见；工具栏按链接和分类数量自动显隐（当前 7 条链接，已自动启用搜索与 4 个分类）
- 轻量的滚动进场动画，同一屏内元素自动错峰
- 导航自动高亮当前区块 + 顶部阅读进度条
- 网站导航页面切换（侧栏不动）：统一网格 + 小分类标识、实时搜索、分类筛选、一键复制
- 复制邮箱 / 链接带降级方案、按钮文字反馈与 `aria-live` 播报
- 本地字体按字符子集化（Inter / Newsreader 合计约 220KB），头像使用 WebP，导航卡片使用本地化的官网图标，不请求第三方图片/CDN
- 1200×630 分享封面与 `summary_large_image` 分享卡片
- 全键盘可操作、`:focus-visible` 焦点样式、跳过导航链接、切页后的焦点管理
- 复制/筛选结果通过 `aria-live` 区域向屏幕阅读器播报
- 尊重 `prefers-reduced-motion`（关闭动画）
- 打印样式（隐藏交互控件，卡片改为白底描边）
