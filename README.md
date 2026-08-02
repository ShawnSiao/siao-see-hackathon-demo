# SiaoSee 赛事体验版

SiaoSee 是一个 Windows 本地优先的智能录屏工具。本仓库提供「外滩大会·AI Coding 大赛」使用的纯静态赛事体验版，以浏览器内置示例数据复现项目、模拟录制、自动镜头编辑和导出流程。

体验地址：[https://shawnsiao.github.io/siao-see-hackathon-demo/](https://shawnsiao.github.io/siao-see-hackathon-demo/)

## 可体验内容

- 从窗口或显示器目标进入模拟录制
- 查看由点击、滚动事件确定性生成的自动镜头
- 通过一条统一「功能导览」走完项目、录制、编辑和 AI 导演四个模块，并识别产品亮点与创新点
- 在时间线中选择、移动、拉伸或删除镜头片段
- 打开「AI 导演审阅」，体验模型能力选择、本地证据摘要、教程目标确认、导演计划、观看风险与作者采纳
- 切换 `16:9` 与 `9:16` 画布、背景和点击高亮
- 模拟导出进度与完成结果

## 体验版边界

本网页不请求屏幕录制权限，不读取本机文件，不上传媒体或交互数据，也不调用真实模型、不接收或保存 API Key，不执行真实视频编码。AI 导演使用内置证据、模型配置和审阅结果模拟完整交互；正式桌面版中的 Windows 捕获、系统音频、项目文件、可配置模型供应商和 FFmpeg 渲染能力不包含在此静态版本中。

## 本地运行

```powershell
npm install
npm run dev
```

验证与构建：

```powershell
npm test
npm run build
```

## 部署

推送到 `main` 分支后，`.github/workflows/deploy-pages.yml` 会运行测试、构建静态文件并部署到 GitHub Pages。

## 许可状态

本仓库公开用于赛事展示和技术评审。除非后续添加明确的 `LICENSE` 文件，否则不授予复制、修改或再分发许可。
