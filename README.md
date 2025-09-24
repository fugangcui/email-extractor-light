# Email Extractor Light

一个轻量级、隐私友好的Chrome邮箱提取插件，用于在当前网页中提取可见的电子邮件地址。

## 🎯 项目概述

Email Extractor Light 是一款轻量级的Chrome插件，旨在提供简洁、隐私友好的邮箱提取解决方案。相比于Hunter.io、Email Finder等重型工具，本插件具有"本地提取、无需登录、不存储数据"的核心优势。

### 🌟 核心价值主张

- **轻量级设计**：无需注册登录，即装即用
- **隐私友好**：本地运行，不发送数据到远程服务器
- **零存储**：不存储用户数据，保护隐私
- **免费使用**：核心功能完全免费，无复杂订阅模式

## 📋 产品需求文档

### 2. 核心定位与差异化

与市面上如Hunter.io、Email Finder等插件相比，Email Extractor Light 拥有以下独特卖点：

- **本地运行**：邮箱提取逻辑完全在本地完成，不发送数据到远程服务器
- **零账号依赖**：无需注册登录，即装即用
- **精准提取**：支持从网页可见域和HTML源码中同时抓取邮箱
- **针对结构化页面优化**：如LinkedIn、GitHub等平台提供定制化DOM提取策略
- **界面干净**：体验统一可集成至工具合集网站thebesttools.net

### 3. 核心功能列表 (MVP)

#### 📧 邮箱提取功能
- **智能提取**：从当前网页可见区域及源码中提取所有符合正规规则的邮箱
- **去重处理**：自动去除重复邮箱，保持列表整洁
- **一键复制**：将邮箱列表表格到剪贴板(支持过度格式制剂板)
- **导出功能**：导出为TXT/CSV文件(含页面标题及当前URL)
- **黑名单过滤**：忽略如no-reply@、support@等通用邮箱(可配置)
- **域名过滤**：仅提取特定域名的邮箱(如.edu/.org)
- **专页优化**：初步支持LinkedIn/GitHub/公司网站结构化提取
- **用户提示**：提取成功后给予数量提示与复制/导出按钮

### 4. 后续进阶功能建议 (Pro)

#### 🔍 高级验证功能
- **MX记录检测**：判断邮箱是否存在于DNS记录中
- **企业邮箱识别**：标记是否为公司域名邮箱
- **网页简洁**：在页面内结合滑随处理提取(如分页/更多)
- **扫描模式**：支持页面内链接跟随扫描提取(如分页/更多)
- **数据缓存与历史记录**：可查看最近提取记录
- **插件云端同步与设置记忆**(需登录)

## 🏗️ 技术架构设计

### 5. 插件目录结构 (Manifest V3)

```
email-extractor-light/
├── src/
│   ├── manifest.json
│   ├── popup/
│   │   ├── index.html        # 主弹窗页面
│   │   ├── App.vue           # Vue主组件
│   │   ├── main.js           # Vue入口
│   │   └── components/
│   │       ├── EmailList.vue      # 邮箱列表组件
│   │       ├── SearchFilter.vue   # 搜索过滤组件
│   │       ├── ExportButtons.vue  # 导出按钮组
│   │       └── Statistics.vue     # 统计信息组件
│   ├── content.js            # 内容脚本，执行页面邮箱提取
│   ├── background.js         # 后台脚本，处理插件逻辑
│   ├── utils/
│   │   ├── emailExtractor.js      # 邮箱提取核心逻辑
│   │   ├── emailValidator.js      # 邮箱验证工具
│   │   ├── exportUtils.js         # 导出功能工具
│   │   └── storage.js             # 存储工具
│   └── assets/
│       ├── icons/                 # 插件图标
│       │   ├── icon16.png
│       │   ├── icon32.png
│       │   ├── icon48.png
│       │   └── icon128.png
│       └── styles/                # 样式文件
```

### 6. Popup UI 模拟 (简要描述)

```
界面结构建议：
- 顶部：插件图标 + 标题 "Email Extractor Light"
- 主体：邮箱提取结果 (支持复制与选项制剂板)
- 底部：设置按钮 (展开黑名单配置/域名过滤配置等)
- 状态提示：显示提取邮箱数量/错误信息/空状态提示
```

## 🚀 开发规划

### 第一阶段：核心MVP (预估2周)
1. ✅ 项目基础架构搭建
2. ⏳ 基础邮箱提取功能
3. ⏳ 简洁的popup界面 
4. ⏳ 一键复制功能
5. ⏳ TXT文件导出

### 第二阶段：用户体验优化 (预估1周)
1. ⏳ 搜索过滤功能
2. ⏳ CSV/JSON导出
3. ⏳ 选择性复制
4. ⏳ 提取统计显示

### 第三阶段：差异化功能 (预估1-2周)
1. ⏳ LinkedIn/GitHub特化提取
2. ⏳ 智能邮箱验证
3. ⏳ 批量页面处理
4. ⏳ Pro版功能

## 🛠️ 技术栈

- **前端框架**: Vue 3 + Composition API
- **构建工具**: Vite 5
- **样式**: 原生CSS + 响应式设计
- **工具库**: Lodash (数组处理、去重等)
- **Chrome API**: Manifest V3

## 📦 安装与开发

### 开发环境设置

```bash
# 1. 安装依赖
npm install

# 2. 开发模式 (热重载)
npm run dev

# 3. 构建插件
npm run build:extension

# 4. 在Chrome中加载
# 打开 chrome://extensions/
# 开启开发者模式
# 点击"加载已解压的扩展程序"
# 选择 dist/ 目录
```

### 目录说明

- `src/` - 源代码目录
- `dist/` - 构建输出目录
- `build-extension.js` - 构建脚本
- `vite.config.js` - Vite配置

## 🎯 推广与变现策略

### 7. 推广与变现策略建议

- **发布平台**: Chrome Web Store + Gumroad + ProductHunt + Reddit
- **入口聚合**: 在thebesttools.net统一收录推广
- **变现模式**: 免费使用基础功能；Pro功能网页/打包合集出售；BuyMeACoffee接受捐赠

## 📝 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

---

**Email Extractor Light** - 让邮箱提取变得简单而私密 🔒
