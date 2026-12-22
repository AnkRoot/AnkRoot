# 作品条目说明

本文件名以下划线开头，Astro 不会把它作为作品内容读取。

在此目录添加 `<slug>.md`。作品默认公开；草稿需设置 `draft: true`。按 `updated`（若没有则按 `date`）倒序排列，作品目录使用保留图片比例的瀑布流布局，`medium` 会生成媒介筛选页。

## 条目模板

```yaml
---
title: "作品名称"
abstract: "用于目录卡片和分享摘要的简短说明。"
medium: "插画"
date: "2026-03-16"
tags: ["数字绘画", "角色设计"]
cover:
  src: "/works/work-slug/cover.avif"
  alt: "作品封面的画面描述"
  width: 1600
  height: 1200
  variants:
    - src: "/works/work-slug/cover-640.avif"
      width: 640
    - src: "/works/work-slug/cover-960.avif"
      width: 960
media:
  - type: image
    src: "/works/work-slug/detail.avif"
    alt: "作品细节图的画面描述"
    width: 1600
    height: 1200
    caption: "细节图说明，可省略。"
url: "https://example.com/作品页面"
---

在这里写创作背景、过程或项目说明。正文不允许原始 HTML。
```

封面和媒体按 frontmatter 中的 `width` / `height` 自然比例展示，完整显示素材且不裁切、不在素材内部留白。素材本身的宽高比必须与填写的尺寸一致；SVG 的 `viewBox` 也应使用相同比例，否则 SVG 默认适配会在内部产生空边。目录允许横图、竖图和方图混排；只有无封面时才使用 4:3 媒介占位卡片。


## 媒体字段

- 图片：`type: image`，填写 `src`、`alt`、`width`、`height`，可加 `caption`。
- 视频：`type: video`，填写 `src`、`width`、`height`，可加 `poster`、`caption` 和 `captions`。字幕轨字段为 `src`、`language`、`label`。
- 音频：`type: audio`，填写 `src`、`title`，可加 `caption`。

视频和音频使用浏览器原生控件，并设置 `preload="none"`。说明图片的 `alt` 应描述画面信息；纯装饰素材可省略 `media` 条目，不要用空文本替代说明。
