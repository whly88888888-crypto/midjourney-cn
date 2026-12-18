# Midjourney 中文增强版

**v7.0.0** · Chrome 扩展 · 支持简体中文、繁体中文和悬停讲解

为 Midjourney 官网的菜单、按钮、设置和弹窗提供中文界面。鼠标停在常用参数上，可以查看作用、调节示例、适用模型与用量提醒。同一名称在不同界面会按用途解释，例如“正方形”可以是创作画幅、图库筛选或缩略图裁切。

[下载最新版与离线速查表](https://github.com/whly88888888-crypto/midjourney-cn/releases/latest)

## 安装和使用

1. 从发布页下载扩展 ZIP，解压到固定位置。直接下载本仓库源码时，扩展在 `Enhanced` 文件夹。
2. 在 Chrome 扩展程序管理页打开开发者模式，选择“加载已解压的扩展程序”。选中直接包含 `manifest.json` 的文件夹。
3. 刷新 [Midjourney 官网](https://www.midjourney.com/)。在页面右下角点击“中”，分别设置界面汉化、悬停讲解和繁体中文。按 Esc 可以收起讲解。
4. 更新时替换同一目录的文件。若工具栏的扩展弹窗提示“加载本地更新”，点击后再刷新官网。刷新前请先保存未提交的提示词。

离线速查表可直接用浏览器打开，支持按中文、英文和参数代码检索。速查表展示常用词条，具体场景以对应菜单的悬停说明为准。

## 范围与隐私

仅匹配 `https://midjourney.com/*` 和 `https://www.midjourney.com/*`。扩展用本地词典匹配界面文字，使用 Chrome 本地存储保存开关，不接入外部翻译服务。提示词、作品参数、自建名称和用户输入有单独的保护规则。浏览器原生对话框、第三方页面及官网日后新加入的界面不保证汉化。

参数与套餐说明来自核对时的界面及 [Midjourney 官方帮助中心](https://docs.midjourney.com/)。实际可用选项以当前模型和账号页面为准。

## 维护

`Enhanced` 包含可直接运行的完整源码和图标。通用词条在 `dictionary.js`，页面匹配和悬停逻辑在 `content.js`。测试使用虚构页面和本地 DOM，无需登录 Midjourney。

在仓库根目录使用 Node.js 24 和 Python 3 运行以下命令。

```sh
npm ci --ignore-scripts
npm test
python3 scripts/package.py
python3 scripts/guide.py
```

打包脚本只收录扩展需要的 10 个文件。ZIP 与离线速查表默认输出至 `dist/`。

## 来源

基于 [cwser/midjourney-chinese-plugin](https://github.com/cwser/midjourney-chinese-plugin) 独立改进，沿用上游图标及部分词典。原作者署名和 MIT 许可见 [NOTICE.txt](Enhanced/NOTICE.txt)。本项目与 Midjourney 官方无隶属关系。
