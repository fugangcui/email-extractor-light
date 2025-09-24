# Email Extractor Light 📧

> 一个轻量级、隐私友好的Chrome邮箱提取插件，用于从当前网页中提取可见的电子邮件地址。

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Download-blue)](https://chrome.google.com/webstore/)
[![Version](https://img.shields.io/badge/version-1.0.0-green)](https://github.com/fgcui1108/email-extractor-light)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

## ✨ 特性

### 🔍 **智能邮箱提取**
- 自动从任意网页提取可见的邮箱地址
- 支持多种来源：文本内容、mailto链接、隐藏页面元素
- 特别优化LinkedIn个人资料和联系页面

### 🏷️ **智能组织**
- 按域名自动分组显示邮箱
- 显示每个域名下的邮箱数量
- 域名按邮箱数量排序

### 🚫 **智能过滤**
- 内置过滤器排除自动化邮箱
- 过滤 noreply、notifications、automated 等
- 可选择性启用/禁用过滤功能

### 📋 **便捷导出**
- 一键复制选中邮箱到剪贴板
- 导出为TXT文件，便于后续处理
- 支持全选/部分选择

### 🛡️ **隐私保护**
- 100% 本地处理，不传输任何数据
- 不收集用户信息
- 不连接外部服务器

### 💼 **专业功能**
- LinkedIn个人资料链接分析
- 基于姓名和公司的邮箱地址预测
- 搜索和过滤功能

## 🚀 快速开始

### 安装
1. 访问 [Chrome Web Store](https://chrome.google.com/webstore/) 
2. 搜索 "Email Extractor Light"
3. 点击 "添加至Chrome"

### 使用方法
1. 🌐 访问包含邮箱地址的网页
2. 🔌 点击浏览器工具栏中的插件图标
3. 🔍 点击 "提取当前页面邮箱" 按钮
4. 📋 选择需要的邮箱，复制或导出

### 支持的页面类型
✅ 公司官网和关于我们页面  
✅ 专业社交网络平台 (LinkedIn等)  
✅ 商业目录和列表  
✅ 新闻网站和博客  
✅ 电商和服务提供商网站  

❌ Chrome内部页面 (chrome://)  
❌ Chrome扩展商店  
❌ 某些受保护的网站  

## 🛠️ 技术栈

- **前端框架**: Vue 3 + Composition API
- **构建工具**: Vite 5
- **Chrome API**: Manifest V3
- **样式**: CSS3 + Flexbox
- **存储**: Chrome Storage API

## 📁 项目结构

```
email-extractor-light/
├── src/
│   ├── assets/
│   │   └── icons/           # 插件图标
│   ├── popup/
│   │   ├── App.vue         # 主要Vue组件
│   │   ├── index.html      # 弹窗HTML
│   │   ├── main.js         # Vue入口
│   │   └── style.css       # 样式文件
│   ├── background.js       # 后台脚本
│   └── manifest.json       # 插件配置
├── dist/                   # 构建输出
├── build-extension.js      # 构建脚本
├── vite.config.js         # Vite配置
├── package.json           # 依赖配置
├── README.md              # 项目说明
└── ROADMAP.md             # 产品路线图
```

## 🔧 开发

### 环境要求
- Node.js 16+
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```

### 构建插件
```bash
npm run build:extension
```

构建完成后，在 `dist/` 目录中找到插件文件。

### 加载到Chrome
1. 打开 Chrome 浏览器
2. 访问 `chrome://extensions/`
3. 开启 "开发者模式"
4. 点击 "加载已解压的扩展程序"
5. 选择 `dist/` 目录

## 🗺️ 产品路线图

查看 [ROADMAP.md](ROADMAP.md) 了解详细的产品开发计划。

### 即将推出 (v1.1.0)
- 🏷️ 标签分类系统
- 📊 本地历史记录
- 🔍 增强过滤选项
- 🎨 UI/UX改进

### 计划功能 (v1.2.0)
- ✅ 邮箱验证功能
- 📈 数据导出增强
- 🔄 批量处理模式

### Pro版本 (v2.0.0)
- ☁️ 云端同步
- 🔀 多页自动采集
- 📊 高级分析功能

## 🤝 贡献

欢迎贡献代码！请阅读 [贡献指南](CONTRIBUTING.md) 了解详情。

### 报告问题
- 在 [GitHub Issues](https://github.com/fgcui1108/email-extractor-light/issues) 提交bug报告
- 发送邮件至 feedback@thebesttools.net

### 功能建议
- 在 Issues 中提交功能请求
- 加入我们的社区讨论

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 💝 支持项目

如果这个工具对您有帮助，请考虑支持开发者：

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-支持开发-orange)](https://www.buymeacoffee.com/fgcui)

您也可以通过以下方式支持：
- ⭐ 给项目点星
- 📝 在Chrome Web Store留下好评
- 🔗 分享给朋友和同事
- 🐛 报告bug或建议功能

## 📞 联系方式

- **开发者**: fgcui
- **邮箱**: support@thebesttools.net
- **网站**: [thebesttools.net](https://thebesttools.net)
- **Chrome扩展**: [更多工具](https://chrome.google.com/webstore/search/fgcui)

---

## 🏆 相关项目

- [Simple Timer](https://github.com/fgcui1108/simple-timer) - 简洁的番茄钟计时器
- [Today in History](https://github.com/fgcui1108/today-in-history) - 历史上的今天

---

**Email Extractor Light** - 让邮箱提取变得简单高效！ 🚀

*最后更新: 2024年12月*