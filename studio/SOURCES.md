# 片刻拼图 · 素材与设计记录

## 公开参考

用户提供的两张截图用于了解年度跨格数字、碎片手账、拍立得、播放器和跨图叙事。没有把截图、平台笔记或作者原图打进发布包。小红书站内搜索未能直接完整读取，参考范围包括以下可访问的公开内容。

| 公开资料 | 参考的通用方法 | 片刻里的实现 |
| --- | --- | --- |
| [Canva 可画整理的九宫格与小红书排版例子](https://www.canva.cn/learn/nine-palace-cell-phone-puzzle/) | 主题色、近景与远景交替、大图拆分 | 三组独立样片、切图算法和跨格数字 |
| [美图秀秀居家画报](https://pc.meitu.com/school-post/function/hanxihuabaofeng20230315) 和 [拼图](https://pc.meitu.com/school-post/function/pintu20220620) | 照片数量与主题分开选择 | 筛选时区分准备使用的原照片数和最后发图数 |
| [黄油相机](https://www.bybutter.com/) 及 [公开发布的日常照片排版](https://www.sina.cn/media/3272061457) | 文字、日常小物、边角记录 | 逐张改字、随身听和相册边角料 |
| [App Store 的醒图创作功能介绍](https://apps.apple.com/cn/iphone/story/id1528297575) | 生活物件成为画框的想法 | 自绘窗口、银色星星、唱片、票根 |
| [简拼](https://apps.apple.com/cn/app/id891640660) 和 [SCRL 界面案例](https://screensdesign.com/showcase/scrl-photo-collage-maker) | 以画面为中心的编辑流程 | 点击选片，照片、文字、样式和版式分栏，导出独立预览 |
| [多格排版](https://www.qietu.cc/pintu) 和 [旅行图片排版](https://www.gaoding.art/posts/200713943) | 主图与辅助图片的比例 | 不对称格线、单图海报与系列版式 |

这些链接是设计调研记录。应用运行时不引用这些平台的资源，也没有用它们的贴纸文件、字体包或代码。

## 本项目素材

- 52 款早期九宫格的排版逻辑来自同一仓库的 `layouts.js`，适配了小程序画布、照片组、尺寸和文字编辑。
- 本轮替换 62 个旧样片位置，另增加 51 幅。海边、四季和冬夜样片在仓库根目录的 `samples.webp`、`seasons.webp`、`winter.webp`、`coast.webp`。城市、毕业、咖啡、森林、宠物和器物样片在 `studio/tools/` 下的 `city.webp`、`cafe.webp`、`forest.webp`、`pets.webp`。
- 保留韩系、日系和银黑三组共 48 幅，分别在 `studio/tools/` 下的 `seoul.webp`、`tokyo.webp`、`chrome.webp`。全部 161 幅样片由本项目使用 OpenAI 内置图像生成工具创作，人物为虚构成年人。样片用于说明构图，选择自己的照片后不会混入输出。
- 韩系组按朋友出行的手机相册组织，日系组使用沿海出行的蓝白色调，银黑组围绕演出和夜拍。没有使用网红肖像、明星照片或平台作者原片。
- 小程序 `create/demo` 的十张 4 × 4 样片图集、一张独立全景和 `art/previews` 封面由本项目生成。星形标记、按钮图标及装饰由代码绘制，文字调用系统字体。唱片、播放按钮和来电样式为静态画面，没有音频或通话功能。
- 网页 ZIP 打包使用 [fflate](https://github.com/101arrowz/fflate)，MIT 许可见 `web/LICENSE-fflate.txt`。微信小程序运行时没有此依赖。

发布作品前请确认你拥有所选照片、文案及肖像的相应使用权。替换或扩展样片时，请继续记录自有、生成或获授权的来源。
