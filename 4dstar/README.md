# 4DSTAR 项目页

4DSTAR 项目页源码，发布地址为 `https://liyingCV.github.io/4dstar/`（路径全部小写）。

这是无需构建的静态网页，沿用 Uni4R / Academic Project Page Template 的白底、紫色强调色和学术项目页结构。所有研究素材均来自本次提供的论文、视频和演示文稿。

## 页面内容

- 页首：SIGGRAPH Asia 2026 标志、论文完整标题、完整宣传视频。
- 视频：1080p H.264 / AAC，约 3 分 59 秒，20.5 MB；保留原片完整时长和音轨，默认静音播放，提供原生控制、声音按钮和章节跳转。
- 作者、机构、摘要、术语、实验数字和 BibTeX：以本次提供的 SIGGRAPH Asia PDF 版本为准。
- 三类展示：Video to 4D、Text + Video to 4D、Text + Image to 3D；均为原宣传视频的实际片段。
- 方法：4D VQ-VAE 的 4 步序列、STAR 的 7 步序列，以及 STAR 下 S-T Container 的 3 步展开。共覆盖 PPT 的全部 14 页构建状态。
- 结果：论文 Tables 1、2、3，以及 Table 5 的 S-T Container 消融节选；定性对比来自论文 Figure 9。
- 无服务端、统计脚本、外部字体或构建依赖。

## 本地预览

将整个 `4dstar` 文件夹放在一个父目录中，在父目录运行：

```sh
python3 -m http.server 8766 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8766/4dstar/`。当前工作区另有支持 HTTP Range 的 `output/4dstar-preview.py`，用于视频精确跳转预览；GitHub Pages 发布后会提供静态媒体的字节范围请求。

也可以直接打开 `index.html` 查看大部分静态内容和交互。HTTP 预览对视频跳转和剪贴板操作的支持更稳定。

## 动态方法展示

方法状态来自原 PPT 的逐页渐进构建，没有新增或改写模型连线。

| 网页模块 | PPT 页码 | 展示内容 |
| --- | --- | --- |
| 4D VQ-VAE | 1–4 | 输入矩阵、编码/量化、STD 的几何与偏移预测、动态 3D Gaussians |
| STAR | 5–11 | prefill conditions、按时间步预测、S-T Container 历史状态更新、持续生成到 EOS |
| S-T Container | 12–14 | DPC-KNN、adaptive weighted fusion、multi-head attention、updated state 的传播 |

图像提取时移除了重复的演示文稿背景、页眉和页脚，并为每组使用相同的裁切区域，使切换时位置保持稳定。导出器未显示的原 PPT 火焰符号以同位置的矢量火焰图标恢复，保留 trainable/frozen 的含义。网页使用交叉淡入淡出重现逐步展开；支持播放、暂停、前后切换、直接选步、完整流程和放大。

进入可视区域时，序列自动播放一次并停在最后一步；离开可视区域或切换标签时暂停。系统设置为减少动态效果或节省流量时，自动播放关闭，仍可手动控制。

步骤说明存放在 `static/js/4dstar.js` 的 `flows` 中；每步依次为图像编号、短标签、标题、说明。对应图像为 `static/method/step-01.webp` 至 `step-14.webp`。

## 视频素材对应

| 网页素材 | 原片位置 | 处理方式 |
| --- | --- | --- |
| `4dstar-overview.mp4` | 完整原片 | H.264 CRF 22、AAC 128k、faststart；1920 × 1080、30 fps |
| `video-to-4d.mp4` | 158–168 秒 | 实际比较片段，静音循环 |
| `text-video-to-4d.mp4` | 204.5–209 秒 | 实际 text + video 生成片段，静音循环 |
| `text-image-to-3d.mp4` | 225–228.5 秒 | 实际 text + image 生成片段，静音循环 |

原视频和原 PPT 均未修改。网页里的片段仅用于展示，不代表额外实验或独立评测。

## 文案与数值来源

| 内容 | 论文位置 |
| --- | --- |
| 标题、作者、机构、摘要、DOI、许可 | 第 1 页；会议引用信息另见第 2 页 |
| 4DSTAR 概述与多模态任务 | Introduction，第 2 页 |
| 4D VQ-VAE、STD、STOP、冻结组件 | Section 3.1，第 3 页 |
| STAR 的条件、group 定义和 S-T Container | Sections 3.2.1–3.2.2，第 4–5 页 |
| 56K 训练对象、512 × 512 指标设置 | Section 4.1，第 5 页 |
| VQ-VAE 重建数字 | Table 1，第 5 页 |
| Video-to-4D 数字与 neutral prompt 设置 | Table 2、Section 4.2.2，第 5 页 |
| DAVIS 数字与四视角度量定义 | Table 3，第 5 页；Section 4.2.3，第 6–7 页 |
| S-T Container 消融数字 | Table 5，第 7 页 |
| 定性比较图 | Figure 9，第 11 页 |
| 局限性 | Section 5，第 8 页 |

arXiv 链接已核对标题；线上 arXiv v1 的作者列表与本次 PDF 不同，因此网页作者、机构和引用一律采用本次 PDF，而非 arXiv v1。代码仓库链接尚未提供，按钮明确标为 Coming soon。

`static/images/` 中另备有来自论文的重建、静态 3D、text + video 和 real-world 图像，供后续调整页面时使用，当前未将这些备用图混入定量结果。

## GitHub Pages 发布

将整个 `4dstar/` 目录加入 `LiyingCV/liyingcv.github.io` 仓库根目录。现有主页使用 `main` 分支根目录的 GitHub Pages；项目页资源均为相对路径，无需更改构建设置。不要用本目录覆盖主页根目录的 `index.html`。

更新页面时，同步本目录的源码与素材，再提交至主页仓库的 `main` 分支。

## 文件

- `index.html`：页面文案、作者、表格、引用与 SEO 元数据。
- `static/css/4dstar.css`：4DSTAR 页面样式与响应式布局。
- `static/js/4dstar.js`：视频章节、方法步骤、键盘可操作标签与引用复制。
- `static/pdfs/4dstar.pdf`：提供的 PDF 原文件副本。
- `THIRD_PARTY_NOTICES.md`：网页模板、CSS 库与研究素材的来源和许可。
