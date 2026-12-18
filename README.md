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
├── favicon.png         # 浏览器标签页图标，同时用作页面内的头像（160×160）
├── assets/
│   ├── css/style.css   # 全部样式（配色改 :root 即可，含导航视图）
│   ├── js/main.js      # 全部交互：进场动画、导航高亮、复制、视图切换等
│   └── fonts/          # 本地可变字体 Inter / Newsreader（取自 QwenPaw）
├── .nojekyll           # 告诉 GitHub Pages 别跑 Jekyll
└── README.md
```

## 怎么改成你自己的

打开 `index.html`，下面这些位置是页面内容的主要入口：

| 想改什么 | 去哪里找 |
| --- | --- |
| 名字、简介 | 首屏 `<section class="hero">` 里的 `hero-title` / `hero-desc` |
| 网站名称 | `<title>`、`og:title` 和侧栏/页脚的 `.brand-text`，目前统一为 `Logist的个人主页`，切换视图时不变 |
| 头像 / 站点图标 | 替换根目录的 `favicon.png`（建议正方形 160×160 以上），图标和头像会一起更新 |
| 关于我几段文字 | `id="about"` 区块的 `about-text` |
| 项目卡片 | `id="work"` 区块，每个 `work-card` 复制一份就是新项目 |
| 邮箱、社交链接 | `id="contact"` 区块 + 顶部导航的 GitHub 链接 |
| 网站导航 | `index.html` 里的 `#linksView`，与 `#homeView` 切换；侧栏（移动端顶部导航）的「网站导航」按钮触发 |
| 网页标题与分享描述 | `<head>` 里的 `<title>`、`<link rel="canonical">` 和 `og:` / `twitter:` 系列 meta |

### 编辑网站导航（页面切换）

导航（`#siteHeader > .header-inner`）在桌面端是**左侧固定栏**、移动端仍是顶部栏 + 汉堡菜单；切换视图时它保持不变。下面的内容是两块 `.page-view`：`#homeView`（首页）和 `#linksView`（网址导航）。

- 点侧栏/顶部导航的「网站导航」切到导航页，地址会同步为 `#links`，刷新或分享该地址可直接打开，浏览器前进/后退也能切换。
- 在导航页点 logo /「关于 / 项目」或按 `Esc` 可返回首页；搜索框里按 `Esc` 会先清空搜索。
- 按 `/` 可快速聚焦搜索框；分类筛选会实时统计数量，数量为 0 的分类自动禁用。
- 页脚只在首页显示，导航页不显示。

导航页保留搜索框和分类筛选，卡片目前**只放了一条 GitHub**（`#quickGrid` 里唯一的 `.quick-card`）。想加链接就复制这份卡片，改这几处即可：

- `data-cat`：分类标识（`frequent` / `sponsor` / `partner` / `promo` / `friend`），决定头像和小标签的颜色
- `data-text`：搜索关键词，把名称、描述、网址写进去用空格隔开
- `href` 和 `data-url`：目标网址（两处要一致）
- `.quick-card__icon`：头像文字（一个字/字母即可）
- `.quick-card__tag`：小标识文字（常用 / 赞助 / 合作 / 推广 / 友链）
- `.quick-card__title` / `.quick-card__desc` / `.quick-card__url`：显示的名称、描述、网址文本
- `.quick-card__copy` 的 `data-name` 与 `aria-label`：复制成功时的提示文字与无障碍标签

### 换成自己的照片

默认直接使用根目录的 `favicon.png` 作为头像、品牌小图标和浏览器图标，换掉它页面会一起更新。

如果想单独使用另一张照片：

1. 把照片放到 `assets/img/avatar.jpg`
2. 在 `index.html` 首屏找到 `hero-avatar`（以及顶栏/页脚的 `brand-mark`），把里面的 `favicon.png?v=avatar` 换成 `assets/img/avatar.jpg` 即可

### 换配色

只改 `assets/css/style.css` 顶部的 `:root` 变量：

```css
--bg: #fefbf9;           /* 暖白页面底色 */
--surface: #ffffff;      /* 卡片底色 */
--ink: #2b2521;          /* 标题 / 深文字 */
--muted: #7d756e;        /* 次要文字 */
--accent: #f46f02;       /* 暖橙点缀色 */
--accent-soft: #ff9d4d;
--accent-wash: #fff2e8;
--gradient: linear-gradient(120deg, #ffb36f, #ff9d4d 55%, #f7852d);
```

视觉语言参考 [QwenPaw](https://qwenpaw.agentscope.io/)：暖白底 + 暖橙点缀，
Newsreader 衬线标题（名字用斜体渐变）搭配 Inter 正文，卡片是白底 + 暖色描边 + 轻投影。
点缀色主要用在标题、按钮、链接、当前导航项和图标上。字体已放在 `assets/fonts/`，不依赖外部 CDN。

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

- 暖白底 + 暖橙点缀、衬线标题的编辑感视觉风格（参考 QwenPaw）
- 桌面端左侧固定栏导航，移动端顶部栏 + 汉堡菜单；响应式布局
- 轻量的滚动进场动画，同一屏内元素自动错峰
- 导航自动高亮当前区块 + 顶部阅读进度条
- 网站导航页面切换（侧栏不动）：统一网格 + 小分类标识、实时搜索、分类筛选、一键复制
- 点击邮箱文字复制（带降级方案与「已复制」提示），右侧小图标单独跳转邮件程序
- 本地头像与本地字体，不请求第三方图片/CDN
- 全键盘可操作、`:focus-visible` 焦点样式、跳过导航链接、切页后的焦点管理
- 复制/筛选结果通过 `aria-live` 区域向屏幕阅读器播报
- 尊重 `prefers-reduced-motion`（关闭动画）
- 打印样式（隐藏交互控件，卡片改为白底描边）
