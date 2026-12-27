# 片刻拼图

[打开在线版](https://xingyuliu586-tech.github.io/moments-grid/studio/) · [下载微信工程 ZIP](https://xingyuliu586-tech.github.io/moments-grid/studio/download/mini-program.zip) · [导入微信开发者工具](IMPORT.md) · [素材说明](SOURCES.md)

<p>
  <img src="docs/home.jpg" width="24%" alt="韩系随拍优先的模板首页">
  <img src="docs/drag.jpg" width="24%" alt="长按拖动交换照片位置">
  <img src="docs/editor.jpg" width="24%" alt="在照片预览下方编辑文字">
  <img src="docs/annual.jpg" width="24%" alt="九宫格年度回顾与年份输入">
</p>

免账号选图、改字、排版、导出。页面在本地处理照片，不接收上传，不嵌入分析脚本。收藏、最近用过的模板和减少动效的偏好保存在设备上。离开前请保存作品，源照片不会写入网页的持久存储。

## 挑一款试试

| 想要的效果 | 需要几张原图 | 发几张 |
| --- | ---: | ---: |
| [直闪一刻](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/flash-1) | 1 | 1 |
| [搭子拍贴](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/twins-1) | 4 | 1 |
| [一图四切](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/cut-4) | 1 | 4 |
| [每月一张](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/months-4) | 12 | 4 |
| [散场票根](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/gigs-1) | 1 | 1 |
| [黑底年鉴](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/book) | 72 | 9 |
| [跨格年号](https://xingyuliu586-tech.github.io/moments-grid/studio/#edit/classic) | 81 | 9 |

共有 172 个系列或基础构图，按出图数量细分为 661 个版式。首页归并展示同系列，可切换风格、用图数与出图数。选好照片后还可以自动拼图。不同色调、替换文字、任意张数自动拼图均不计入版式总数。

| 发图数 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 版式数 | 118 | 62 | 62 | 62 | 61 | 62 | 61 | 61 | 112 |

- 在「照片」页点选一张，点「替换」单独换图。轻滑预览调整取景。长按约 0.3 秒，照片浮起后拖到另一个位置，看到绿色框再松手。预览和下方缩略图都可以拖换，缩略图还可以拖到预览。松在空白处取消，换错可点「撤销换位」。
- 想直接滑动互换时，先点「换位」，在预览里从一张滑到另一张，或依次点选。切换版式保留相册。原图不足时需主动选择循环补齐。原图多于当前模板所需数量时导出前会提醒。
- 微信端分批导入。分张导出提供 1080 或 2160 像素的正方形 JPG。保存整图会保留间距、底色和边框。示例照片不会混入你的成品。
- 分张生成后可点「发圈预览」，在白底和深色背景上检查四宫格、跨格年号等排版。预览只在当前设备显示。
- 网页端可下载单图或带顺序编号的 ZIP。在朋友圈里按 01 至最后一张的编号勾选。微信端可按序保存到相册，实际排列请以手机相册为准。
- 右上角使用说明里可以关闭动画。网页也会遵循系统的减少动态效果设置。

<p><img src="download/open-studio.png" width="160" alt="手机扫码打开网页版"></p>

二维码打开 GitHub Pages 网页。当前微信项目采用游客配置，尚未用正式 AppID 上传、真机验收或提交审核。

## 开发和交接

从仓库根目录进入 `studio`。使用 Node.js 22 或更高版本，安装依赖后执行下列命令。已提交生成后的静态站点和素材，直接导入微信工程或访问网页都不需要安装依赖。

```sh
npm ci
npm run art
npm run build
npm test
npm run test:browser
npm run package
```

- `project.config.json` 和 `mini/` 是原生工程。主包包含首页、模板和画布算法。编辑与保存页、十张 4 × 4 样片图集和一张海边全景位于 `mini/create/` 分包。
- `mini/lib/layouts.js` 接入原有九宫格。新增主题在 `series.js`、`moods.js`、`seoul.js`、`tokyo.js`、`chrome.js` 等文件注册。每个面板按宽 720 的设计坐标绘制，`board.js` 同时负责缩略图、编辑预览、点击命中和导出。
- `mini/lib/catalog.js` 管理主题顺序与筛选。同系列的 1、4、9 张封面可复用。若不同规格的构图会改变，请加 `exact: true` 生成独立封面。
- `web/runtime.js`、`web/device.js` 和 `tools/build.js` 把同一套 WXML、WXSS 和页面逻辑构建成静态网页。浏览器端不在运行时执行模板字符串。修改源文件后重新构建，避免直接编辑 `dist`。
- `npm test` 调用 WCC、WCSC，模拟微信 API，并检查模板数量、逐像素预览与导出、切图、换图和相册授权重试。真实设备上的系统权限、相册顺序与内存占用仍需实测。
- 浏览器测试使用本地 Chrome 或 Edge。也可以先执行 `npx playwright install chromium`。自定义浏览器路径可设置 `CHROME`。
- `node tools/package.js 输出目录` 可额外构建单文件离线网页。用 `node tools/smoke.js 输出目录 offline` 从本机文件离线走一遍导出流程。用 `node tools/smoke.js 输出目录 https://xingyuliu586-tech.github.io/moments-grid/studio/` 检查发布站点。
- 站点从原仓库根目录发布，经典九宫格保留在根目录，新版位于 `studio/`。请从仓库根启动静态服务，样片位置见 `mini/lib/album.js`。经典版直接使用 `npm run art` 生成的 `../gallery.js`。运行 `node tools/classic-test.js` 可检查经典版的样片和触摸换位。换仓库或改部署路径时请更新文档及 `tools/package.js` 里的二维码地址。
- 详细测试范围与后续建议见 [HANDOFF.md](HANDOFF.md)。
