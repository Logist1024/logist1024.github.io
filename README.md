# logist1024.github.io

个人主页 · 纯静态（HTML + CSS + 原生 JS），无框架、无构建步骤、无外部依赖，直接推送到 GitHub Pages 即可上线。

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
├── index.html          # 页面内容（你 90% 的修改都在这里）
├── favicon.svg         # 浏览器标签页图标
├── assets/
│   ├── css/style.css   # 全部样式
│   └── js/main.js      # 交互：进场动画、导航高亮、复制邮箱等
├── .nojekyll           # 告诉 GitHub Pages 别跑 Jekyll
└── README.md
```

## 怎么改成你自己的

打开 `index.html`，搜索 `TODO` 就能找到所有需要替换的地方：

| 想改什么 | 去哪里找 |
| --- | --- |
| 名字、头衔、简介 | 首屏 `<section class="hero">` 里的 `hero-title` / `hero-role` / `hero-desc` |
| 打字机轮播的几行文字 | `assets/js/main.js` 里的 `roles` 数组 |
| 关于我几段文字 | `id="about"` 区块，`<!-- TODO: 换成你自己的故事 -->` |
| 数字统计 | `data-count="5"` 这类属性，改数字即可，动画会自动适配 |
| 技能标签 | `id="skills"` 里三个 `skill-card` 的 `<li>` |
| 作品卡片 | `id="work"` 区块，每个 `work-card` 复制一份就是新项目 |
| 经历时间线 | `id="journey"` 区块，按时间倒序排 |
| 邮箱、社交链接 | `id="contact"` 区块 + 顶部导航的 GitHub 链接 |
| 网页标题与分享描述 | `<head>` 里的 `<title>` 和 `og:` 系列 meta |

### 换成自己的照片

1. 把照片放到 `assets/img/avatar.jpg`
2. 在 `index.html` 的首屏找到 `avatar` 那一块，取消注释这段：

```html
<img src="assets/img/avatar.jpg" alt="你的名字">
```

首字母 `L` 会自动被图片盖住，可以留着不用删。

### 换配色

只改 `assets/css/style.css` 顶部的 `:root` 变量：

```css
--accent-1: #8b5cf6;  /* 紫 */
--accent-2: #4f9dff;  /* 蓝 */
--accent-3: #34e5c0;  /* 青 */
```

这三个颜色构成了全站所有渐变（按钮、标题、头像环、进度条）。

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

- 响应式布局（手机 / 平板 / 桌面）
- 滚动进场动画，同一屏内元素自动错峰
- 导航自动高亮当前区块 + 顶部阅读进度条
- 首屏打字机效果、跟随鼠标的光晕、极光背景
- 数字滚动统计
- 一键复制邮箱（带降级方案）
- 全键盘可操作、`:focus-visible` 焦点样式、跳过导航链接
- 尊重 `prefers-reduced-motion`（关闭动画）
- 打印样式