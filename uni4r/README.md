# Uni4R project page

基于 **Academic Project Page Template** 的 Uni4R 学术项目页初稿。

- 目标地址：`https://liyingCV.github.io/uni4r/`
- 站点语言：英文；科学内容以用户提供的 `01_Uni4R_NeurIPS2026.pdf` 为准。
- 静态 HTML / CSS / JavaScript，无安装、编译或后端要求。
- 已包含论文 PDF、作者与单位、论文图、方法介绍、结果表格、BibTeX。
- 视频、交互式结果、代码发布链接保留明确占位。

## 本地预览

在包含 `uni4r` 文件夹的父目录运行：

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8765/uni4r/`。也可以直接打开 `uni4r/index.html`，但 HTTP 预览更接近 GitHub Pages。直接打开文件时，如果剪贴板 API 不可用，BibTeX 按钮会选中文字并提示手动复制。

## 放进已有 GitHub 主页（推荐）

如果个人主页仓库为 `liyingCV/liyingCV.github.io`，且 GitHub Pages 从仓库根目录发布：

1. 将整个 `uni4r` 文件夹复制到该仓库的发布根目录。
2. 保留现有个人主页的文件和部署设置。
3. 提交、推送后，页面路径即为 `/uni4r/`。

如果现有主页从 `docs/` 或构建产物发布，则将 `uni4r` 放进实际发布目录。不要覆盖个人主页的根 `index.html`。

本目录内的资源均为相对路径，适用于子目录部署。Canonical、Open Graph、论文索引元数据及 BibTeX URL 均已使用小写 `/uni4r/`。

部署目录和发布方式参考 [GitHub Pages 官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)。

**路径大小写：** 提供的论文 PDF 中印刷的地址为 `/Uni4R/`，本次网页按用户要求使用 `/uni4r/`。GitHub Pages 的路径区分大小写。若旧地址已被引用，建议在个人主页额外增加 `Uni4R/index.html` 指向小写路径的重定向；这里保留原始论文 PDF，不改动论文内容。

## 也可以单独使用 `uni4r` 仓库

将本文件夹内的全部内容放入 `liyingCV/uni4r` 仓库根目录。在 GitHub 的 Settings → Pages 中选择从 `main` 分支的 `/ (root)` 发布。如果个人主页没有配置自定义域名，这也对应 `https://liyingCV.github.io/uni4r/`。实际地址以 GitHub Pages 显示为准。

本次只生成可审阅的本地初稿和上传包，未创建 GitHub 仓库、推送或修改个人主页。

## 编辑入口

| 文件 | 内容 |
| --- | --- |
| `index.html` | 论文信息、全部英文文案、结果表格、BibTeX、媒体占位和元数据 |
| `static/css/uni4r.css` | Uni4R 的配色、布局、移动端及打印样式 |
| `static/css/index.css` | 上游 Academic Project Page Template 样式 |
| `static/css/bulma.min.css` | 模板使用的本地 Bulma 样式 |
| `static/js/uni4r.js` | 实验结果页签、键盘操作、BibTeX 复制与降级处理 |
| `static/images/` | 从提供的论文提取的 Figure 1、2、4、5，以及站点图标 |
| `static/pdfs/uni4r.pdf` | 用户提供的原始论文（含补充材料），保持原文件内容 |

没有 Google Analytics、外部字体、CDN 脚本、外部嵌入视频或占位网络请求。论文链接可直接打开随站点附带的 PDF；arXiv 是额外入口。

## 替换视频占位

搜索 `MEDIA SLOT`，将 `#teaser-video` 块替换为下面的元素，并将实际视频放入 `static/videos/`。以下仅为接入示例；初稿不请求不存在的视频文件。

```html
<video controls muted playsinline preload="metadata"
       poster="static/images/teaser.png"
       style="width:100%;border-radius:12px;margin-top:30px">
  <source src="static/videos/teaser.mp4" type="video/mp4">
  Your browser does not support embedded video.
</video>
```

如果需要自动播放，可以增加 `autoplay loop` 并保留 `muted playsinline`。有解说或重要音频内容时应补充字幕。

## 替换交互结果占位

搜索 `INTERACTIVE SLOT`，替换 `.viewer-placeholder`。当前展示的是明确标注的布局占位，没有真实推理结果或启用的时间控件。

可将静态 Viser 回放应用和录制文件放在 `static/interactive/`，或者嵌入实际托管的查看器。需保持资源路径适用于 `/uni4r/`，为 iframe 提供 `title`，并测试移动端加载与滚动行为。

## 更新代码链接

将禁用的 `Code / Coming soon` 按钮改为链接到确认后的实际代码仓库。除第一作者主页外，其余作者暂用纯文字，避免猜测个人主页地址。

## 内容核对与来源

本初稿使用用户提供的 PDF，而非网络论文的其他版本。

| 页面内容 | PDF 来源 |
| --- | --- |
| 标题、10 位作者、6 个机构、项目负责人和通讯作者标记 | 第 1 页 |
| Abstract | 第 1 页原文，合并 PDF 换行与跨行断词，未改写内容 |
| 贡献与方法说明 | 第 2–5 页；正文中的网页概述为保持术语的简写 |
| `teaser.png` | 第 2 页 Figure 1 |
| `method.png` | 第 4 页 Figure 2 |
| `fractional-comparison.png` | 第 6 页 Figure 4 |
| `qualitative.png` | 第 7 页 Figure 5 |
| Point tracking 结果 | 第 6 页 Table 1 的 all-points 指标；部分方法，非完整表格 |
| Reconstruction 结果 | 第 6 页 Table 2 的 feed-forward 指标；部分方法，非完整表格 |
| Kinematics 结果 | 第 8 页 Table 4；展示 APD 与相对 GT 的绝对偏差 Δ |
| Efficiency | 第 8 页 Table 3；80 帧、同一 H800、10 个积分步 |
| Benchmark 规模 | 第 8 页 §4.3；100 个场景，每场景 24 个整数及 230 个分数时间戳 |
| Limitations | 第 10 页 §5 的简写 |

不将 feature-space OT 路径描述为 3D 点的直线轨迹。结果区注明所展示的是 all points，不将其他评测子集概括为同一结论。效率表同时列出内存，没有将 Uni4R 标为最快或最省显存的方法。

## 模板与许可

模板来自 https://github.com/eliahuhorwitz/Academic-project-page-template ，其上游为 Nerfies。网页结构采用模板的 hero、publication header、资源按钮、teaser、section、citation 和 footer 模块，保留上游 CSS，并通过独立 CSS 定制。删除了无关示例、轮播依赖、第三方 SDK 和模板占位元数据。

网页模板采用 CC BY-SA 4.0，页面底部保留来源署名；Bulma 采用 MIT。论文和研究图不因网页模板许可而改变其原有权利。详情见 `THIRD_PARTY_NOTICES.md`。
