# SiaoSee Hackathon Demo 项目规则

## 项目目标

本仓库提供 SiaoSee 的浏览器赛事体验版。评委可直接体验事件驱动自动镜头、画布包装和导出流程，不需要下载 Windows 安装包。

## 产品边界

- 保持与 SiaoSee Desktop 一致的 UI、术语、状态色和主要交互。
- 纯静态运行，不添加账号、数据库、上传、分析统计或服务端依赖。
- 浏览器录制和导出均为明确标注的模拟流程，不声称调用 Windows API 或 FFmpeg。
- 使用原创示例界面和内置事件数据，不复制外部项目素材。
- 不引用 SiaoSee、SiaoCut 或其他仓库的运行时代码。

## 开发要求

- 设计实现遵循根目录 `DESIGN.md`。
- 所有颜色通过 CSS 变量引用。
- 保持键盘操作、可见焦点、ARIA 状态和 `prefers-reduced-motion` 支持。
- GitHub Pages 使用仓库子路径 `/siao-see-hackathon-demo/`。
- 不提交密钥、媒体原件、本地日志、构建目录或依赖目录。

## 验证命令

```powershell
npm test
npm run build
```
