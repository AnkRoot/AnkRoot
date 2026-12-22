---
title: "现代 CSS 速查"
abstract: "用 layer、逻辑属性、容器查询和 OKLCH 写组件；:has()、color-mix() 和 svh 要看目标浏览器。"
tags: [css]
date: 2026-06-30
category: kb
draft: false
---
### 特性速查
```css
@layer reset, base, components, utilities;                           /* 用 layer 控制样式覆盖顺序 */
@import url("./theme.css") layer(base);                             /* 导入样式时直接放入指定 layer */

:root {
  --space-2: 0.5rem;                                                 /* 设计 token：间距 */
  --space-4: 1rem;                                                   /* 设计 token：常用间距 */
  --radius: 1rem;                                                    /* 设计 token：圆角 */
  --content-max: 72rem;                                              /* 内容最大宽度 */
  color-scheme: light dark;                                          /* 告诉浏览器支持亮/暗主题 */
}

*,
*::before,
*::after { box-sizing: border-box; }                                 /* 现代项目通常全局设 border-box */

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  text-wrap: pretty;                                                 /* 改善段落断行 */
}

img {
  display: block;
  max-inline-size: 100%;                                             /* 逻辑属性：限制图片宽度 */
  block-size: auto;                                                  /* 逻辑属性：高度自适应 */
}

.wrapper { width: min(100% - 2rem, var(--content-max)); }           /* 现代宽度控制：min() */
.title { font-size: clamp(1.5rem, 2vw + 1rem, 3rem); }              /* 响应式字号：clamp() */
.stack { display: grid; gap: var(--space-4); }                       /* 垂直间距优先 gap，而非相邻 margin */
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1rem; } /* 自适应网格 */
.row { display: flex; flex-wrap: wrap; gap: 1rem; }                  /* 弹性布局 + gap */
.sidebar { position: sticky; inset-block-start: 0; }                 /* 逻辑定位 + 吸顶 */
.panel { aspect-ratio: 16 / 9; }                                     /* 固定宽高比 */
.hero { min-block-size: 100svh; }                                    /* 移动端更稳的视口高度 */
.card { container-type: inline-size; }                               /* 开启容器查询 */

@container (width > 40rem) {
  .card-list { grid-template-columns: 2fr 1fr; }                     /* 按容器宽度响应，而非只看 viewport */
}

.button:is(:hover, :focus-visible) { transform: translateY(-1px); }  /* 合并多个状态 */
.form:has(:invalid) { outline: 2px solid crimson; }                  /* 父级根据子元素状态变化 */
.input:user-invalid { border-color: crimson; }                       /* 用户交互后再显示无效态 */

@media (prefers-color-scheme: dark) {
  body {
    background: oklch(21% 0.02 260);                                 /* OKLCH 更适合做主题色 */
    color: oklch(92% 0.01 260);
  }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none; transition: none; scroll-behavior: auto; }    /* 尊重减少动画偏好 */
}
```

### 组件模板
```css
@layer components {
  .card-list {
    display: grid;
    gap: var(--space-4);
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  }

  .card {
    container-type: inline-size;
    padding: clamp(1rem, 2cqi, 1.5rem);
    border: 1px solid color-mix(in oklch, currentColor 12%, transparent);
    border-radius: var(--radius);
    background: color-mix(in oklch, white 92%, rebeccapurple 8%);
    box-shadow: 0 10px 30px rgb(0 0 0 / 0.08);

    & h2 {
      margin: 0 0 0.5rem;
      font-size: 1.125rem;
    }

    & p {
      margin: 0;
      color: color-mix(in oklch, currentColor 75%, white 25%);
    }

    &:has(a:focus-visible) {
      outline: 2px solid Highlight;
      outline-offset: 4px;
    }
  }

  @container (width > 30rem) {
    .card {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: start;
    }
  }
}
```

### 流程图
```text
做新页面：
   先定义 token/custom properties ──> 用 layer 分 reset/base/components/utilities ──> 用 grid/flex + gap 做布局

做响应式：
   先看组件容器宽度 ──> 能用 @container 就不用全局 media query ──> 再用 clamp()/min()/max() 收敛尺寸

做交互状态：
   :hover/:focus-visible ──> :is() 合并选择器 ──> :has() 处理父级状态 ──> prefers-reduced-motion 保底

做主题：
   :root token ──> color-scheme ──> prefers-color-scheme ──> color-mix()/oklch() 调色
```

### 兼容性与习惯
```text
优先用逻辑属性：margin-inline、padding-block、inset-inline，比 left/right/top/bottom 更适合多语言与竖排扩展。
优先用 gap 管间距；少依赖“最后一个元素去 margin”这种补丁式写法。
优先用 :focus-visible，不要把键盘可访问焦点直接 outline: none 掉。
优先用 container query 处理组件响应式；media query 更适合页面级断点。
不要写 transition: all；只过渡明确属性，避免性能和意外副作用。
:has()、嵌套、color-mix()、oklch()、container query 都属于现代特性；面向旧浏览器时先查目标环境支持率。
100vh 在移动端常受浏览器地址栏影响；优先试 100svh / 100dvh，并在真机确认。
如果是表单、动画、主题切换，先做“能用 + 可访问”，再做视觉增强；现代 CSS 很适合渐进增强。
```
