# 今日情绪镜 - 文档清单

**版本**：v2.0
**更新时间**：2026-04-25
**项目根目录**：d:\trae_projects\今日情绪镜

## 一、目录结构

```
今日情绪镜/
├── docs/                 # 文档目录
│   ├── original/         # 原始文件
│   ├── test/             # 测试文件
│   ├── deploy/           # 部署文件
│   └── code/             # 代码文档
├── js/                   # JavaScript 代码
├── .workbuddy/           # WorkBuddy 相关文件
├── index.html            # 主界面
├── app.py                # 后端服务
└── 其他文件
```

## 二、文件分类

### 1. 核心文件

| 文件名 | 类型 | 版本 | 用途 | 目录 |
|--------|------|------|------|------|
| index.html | HTML | v2.0 | 主界面 | 根目录 |
| app.py | Python | v2.0 | 后端服务 | 根目录 |
| js/app.js | JavaScript | v2.0 | 应用主逻辑 | js/ |
| js/ui.js | JavaScript | v2.0 | UI 管理 | js/ |
| js/emotion.js | JavaScript | v2.0 | 情绪分析 | js/ |
| js/charts.js | JavaScript | v2.0 | 图表渲染 | js/ |
| js/storage.js | JavaScript | v2.0 | 数据存储 | js/ |
| DATA_FORMAT.md | Markdown | v1.0 | 数据格式规范 | 根目录 |
| AGENTS.md | Markdown | v2.0 | 智能体文档 | 根目录 |

### 2. 测试文件

| 文件名 | 类型 | 版本 | 用途 | 目录 |
|--------|------|------|------|------|
| test.html | HTML | v1.0 | 测试页面 | docs/test/ |
| simple-test.html | HTML | v1.0 | 简化测试页面 | docs/test/ |
| debug.html | HTML | v1.0 | 调试页面 | docs/test/ |
| test_basic.html | HTML | v1.0 | 基础测试页面 | docs/test/ |

### 3. 原始/旧版文件

| 文件名 | 类型 | 版本 | 用途 | 目录 |
|--------|------|------|------|------|
| emotion_mirror.html | HTML | v1.0 | 旧版界面 | docs/original/ |
| emotion_mirror_debug.html | HTML | v1.0 | 旧版调试界面 | docs/original/ |
| emotion_mirror_fixed.html | HTML | v1.0 | 旧版修复界面 | docs/original/ |
| emotion_mirror_optimized.html | HTML | v1.0 | 旧版优化界面 | docs/original/ |
| emotion_mirror_simple.html | HTML | v1.0 | 旧版简化界面 | docs/original/ |
| emotion_mirror_v2.html | HTML | v1.0 | 旧版 v2 界面 | docs/original/ |
| emotion_mirror_v3.html | HTML | v1.0 | 旧版 v3 界面 | docs/original/ |
| index_simple.html | HTML | v1.0 | 简化主界面 | docs/original/ |
| simple_emotion_mirror.py | Python | v1.0 | 简化后端服务 | docs/original/ |

### 4. 部署文件

| 文件名 | 类型 | 版本 | 用途 | 目录 |
|--------|------|------|------|------|
| 启动后端服务.bat | Batch | v1.0 | 启动后端服务 | docs/deploy/ |
| 启动后端服务_fixed.bat | Batch | v1.0 | 修复版启动脚本 | docs/deploy/ |
| 启动后端服务_new.bat | Batch | v1.0 | 新版启动脚本 | docs/deploy/ |
| 启动情绪镜.bat | Batch | v1.0 | 启动情绪镜 | docs/deploy/ |
| 启动简化版情绪镜.bat | Batch | v1.0 | 启动简化版情绪镜 | docs/deploy/ |
| requirements.txt | Text | v1.0 | Python 依赖 | 根目录 |
| .env | Text | v1.0 | 环境变量 | 根目录 |
| .env.example | Text | v1.0 | 环境变量示例 | 根目录 |

### 5. 文档文件

| 文件名 | 类型 | 版本 | 用途 | 目录 |
|--------|------|------|------|------|
| PRD.md | Markdown | v1.0 | 产品需求文档 | 根目录 |
| TECHNICAL_DESIGN.md | Markdown | v1.0 | 技术设计文档 | 根目录 |
| 需求优化文档.md | Markdown | v1.0 | 需求优化文档 | 根目录 |

## 三、文件用途说明

### 核心文件

- **index.html**：应用的主界面，包含完整的UI结构和样式
- **app.py**：后端服务，提供情绪分析API
- **js/app.js**：应用主逻辑，协调各模块功能
- **js/ui.js**：UI管理，处理用户界面交互
- **js/emotion.js**：情绪分析逻辑，实现CBT分析
- **js/charts.js**：图表渲染，展示情绪趋势
- **js/storage.js**：数据存储，使用IndexedDB
- **DATA_FORMAT.md**：数据导出导入格式规范
- **AGENTS.md**：智能体文档，说明情绪分析模型

### 测试文件

- **test.html**：基础测试页面，验证模块加载
- **simple-test.html**：简化测试页面，快速验证核心功能
- **debug.html**：详细调试页面，包含错误处理和诊断信息
- **test_basic.html**：基础功能测试页面

### 部署文件

- **启动后端服务.bat**：启动Flask后端服务
- **requirements.txt**：Python依赖包列表
- **.env**：环境变量配置

## 四、版本控制

| 版本 | 日期 | 说明 |
|------|------|------|
| v1.0 | 2026-04-24 | 基础版本，实现核心功能 |
| v2.0 | 2026-04-25 | 优化版本，修复Bug并增强功能 |

## 五、文档维护

- **维护责任人**：系统管理员
- **更新频率**：每次功能变更时更新
- **存储位置**：项目根目录下的docs文件夹

## 六、注意事项

1. 所有测试文件仅用于开发和调试，不用于生产环境
2. 旧版文件作为参考，保留历史版本信息
3. 核心文件应保持最新版本，确保功能正常
4. 部署文件应根据环境变化及时更新

---

**文档状态**：已更新
**更新人**：系统管理员
**更新时间**：2026-04-25