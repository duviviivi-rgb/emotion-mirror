# 今日情绪镜 · 技术设计文档

**版本**：v2.0｜更新时间：2026-04-25

---

## 一、技术架构总览

### 1.1 系统架构图

```
┌─────────────────────────────────────────┐
│              浏览器（前端）               │
│  ┌─────────────────────────────────┐    │
│  │      HTML5 + CSS3 + ES6+        │    │
│  │      Chart.js（可视化）          │    │
│  └─────────────────────────────────┘    │
└─────────────────┬───────────────────────┘
                  │ fetch /api/analyze
                  │ WebSocket（流式）
┌─────────────────▼───────────────────────┐
│           Flask（Python 后端）            │
│  ┌─────────────────────────────────┐    │
│  │      Flask + Python 3.10+       │    │
│  │      OpenAI SDK（兼容）         │    │
│  │      Flask-CORS                 │    │
│  └─────────────────────────────────┘    │
└─────────────────┬───────────────────────┘
                  │ OpenAI 兼容 API
┌─────────────────▼───────────────────────┐
│         阿里百炼（Dashscope）            │
│  ┌─────────────────────────────────┐    │
│  │      模型：qwen-plus            │    │
│  │      端点：/v1/responses        │    │
│  │      最大Token：1000            │    │
│  └─────────────────────────────────┘    │
└─────────────────────────────────────────┘
```

### 1.2 技术选型

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 前端框架 | Vanilla JS | ES6+ | 无框架依赖，轻量化 |
| CSS框架 | Tailwind CSS | 3.x | CDN引入，快速开发 |
| 可视化 | Chart.js | 4.x | 雷达图、折线图 |
| 后端框架 | Flask | 2.x | 轻量级Python Web框架 |
| AI SDK | OpenAI | 1.x | 阿里百炼兼容SDK |
| 数据存储 | LocalStorage | - | 前端本地存储 |
| 环境配置 | python-dotenv | - | 环境变量管理 |

---

## 二、前端设计

### 2.1 目录结构

```
emotion_mirror/
├── index.html              # 主页面
├── css/
│   └── styles.css          # 样式文件
├── js/
│   ├── app.js              # 主应用逻辑
│   ├── emotionAnalyzer.js  # 情绪分析模块
│   ├── chartRenderer.js    # 图表渲染模块
│   ├── storage.js          # 数据存储模块
│   └── ui.js               # UI组件模块
├── assets/
│   └── icons/              # 图标资源
└── lib/
    └── chart.min.js        # Chart.js库
```

### 2.2 核心模块

#### 2.2.1 应用主模块（app.js）

```javascript
class EmotionMirror {
  constructor() {
    this.storage = new StorageManager();
    this.analyzer = new EmotionAnalyzer();
    this.chartRenderer = new ChartRenderer();
    this.ui = new UIManager();
  }

  async analyze(input) {
    const result = await this.analyzer.analyze(input);
    this.storage.saveRecord(result);
    this.ui.displayResult(result);
    this.chartRenderer.renderRadarChart(result);
  }
}
```

#### 2.2.2 情绪分析模块（emotionAnalyzer.js）

```javascript
class EmotionAnalyzer {
  constructor() {
    this.apiEndpoint = '/api/analyze';
  }

  async analyze(input) {
    const response = await fetch(this.apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: input })
    });

    return await response.json();
  }

  parseEmotion(text) {
    const emotionKeywords = {
      '开心': ['开心', '高兴', '快乐', '兴奋'],
      '悲伤': ['难过', '伤心', '沮丧', '失落'],
      '焦虑': ['焦虑', '紧张', '担心', '不安'],
      '愤怒': ['生气', '恼火', '烦躁', '愤怒']
    };

    // 否定词处理
    const negatives = ['不', '没', '未', '别'];
    // 多情绪识别
    // 情绪强度计算
  }
}
```

#### 2.2.3 图表渲染模块（chartRenderer.js）

```javascript
class ChartRenderer {
  constructor() {
    this.radarChart = null;
    this.lineChart = null;
  }

  renderRadarChart(data) {
    const ctx = document.getElementById('radarChart');
    this.radarChart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['情绪强度', '认知模式', '行为倾向', '身体反应', '调节效果'],
        datasets: [{
          data: [data.intensity, data.cognitive, data.behavior, data.body, data.regulate],
          backgroundColor: 'rgba(0, 139, 139, 0.2)',
          borderColor: '#008B8B',
          pointBackgroundColor: '#008B8B'
        }]
      }
    });
  }

  renderLineChart(historyData) {
    // 情绪趋势折线图
  }
}
```

#### 2.2.4 数据存储模块（storage.js）

```javascript
class StorageManager {
  constructor() {
    this.key = 'emotion_mirror_records';
    this.maxRecords = 20;
  }

  saveRecord(record) {
    const records = this.getRecords();
    records.unshift({
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      ...record
    });

    if (records.length > this.maxRecords) {
      records.pop();
    }

    localStorage.setItem(this.key, JSON.stringify(records));
  }

  getRecords() {
    return JSON.parse(localStorage.getItem(this.key) || '[]');
  }

  clearRecords() {
    localStorage.removeItem(this.key);
  }
}
```

### 2.3 API接口设计

#### 2.3.1 情绪分析接口

```
POST /api/analyze
Content-Type: application/json

Request:
{
  "text": "用户输入的情绪描述文本"
}

Response:
{
  "success": true,
  "data": {
    "emotion": "焦虑",
    "emotionName": "焦虑",
    "intensity": 7,
    "bodySignal": "胸闷、呼吸急促",
    "cognitivePattern": "灾难化思维",
    "action": "进行5分钟腹式呼吸",
    "analysis": "详细分析内容",
    "suggestions": ["建议1", "建议2"]
  }
}
```

#### 2.3.2 健康检查接口

```
GET /api/health

Response:
{
  "status": "ok",
  "timestamp": "2026-04-25T10:30:00Z"
}
```

### 2.4 响应式设计

```css
/* 移动端优先 */
.emotion-input {
  width: 100%;
  padding: 16px;
  font-size: 16px;
}

@media (min-width: 768px) {
  .emotion-input {
    max-width: 600px;
    margin: 0 auto;
  }
}

@media (min-width: 1024px) {
  .emotion-input {
    max-width: 800px;
  }
}
```

---

## 三、后端设计

### 3.1 目录结构

```
workbuddy/memory/
├── app.py                  # Flask应用主文件
├── config.py               # 配置管理
├── services/
│   ├── __init__.py
│   ├── emotion_service.py   # 情绪分析服务
│   └── prompt_service.py   # Prompt管理
├── utils/
│   ├── __init__.py
│   ├── logger.py           # 日志工具
│   └── validator.py        # 数据验证
├── requirements.txt         # 依赖清单
├── .env.example            # 环境变量模板
└── .env                    # 环境变量（不上传）
```

### 3.2 核心服务

#### 3.2.1 情绪分析服务（emotion_service.py）

```python
import os
from openai import OpenAI
from services.prompt_service import EmotionPrompt

class EmotionAnalyzer:
    def __init__(self):
        self.client = OpenAI(
            api_key=os.environ.get("OPENAI_API_KEY"),
            base_url="https://dashscope.aliyuncs.com/compatible-mode/v1"
        )
        self.model = os.environ.get("MODEL_NAME", "qwen-plus")

    def analyze(self, text: str) -> dict:
        response = self.client.responses.create(
            model=self.model,
            input=[
                {"role": "system", "content": EmotionPrompt.SYSTEM_PROMPT},
                {"role": "user", "content": text}
            ],
            parameters={
                "max_tokens": 1000,
                "temperature": 0.7
            }
        )

        return self._parse_response(response.output_text)

    def _parse_response(self, text: str) -> dict:
        # 解析AI返回的文本，提取结构化数据
        # 情绪命名、身体信号、认知模式、行动建议
        pass
```

#### 3.2.2 Prompt管理（prompt_service.py）

```python
class EmotionPrompt:
    SYSTEM_PROMPT = """你是一个专业的情绪分析助手，基于CBT认知行为疗法框架。
请分析用户的情绪状态，输出格式如下：

1. 情绪命名：[主要情绪名称]（如：焦虑、悲伤、愤怒、开心等）
2. 情绪强度：[1-10分制]
3. 身体信号：[描述情绪在身体上的反应]
4. 认知模式：[分析用户的思维模式]
5. 今晚行动：[提供1个具体可执行的小建议]

请用温暖、专业的方式与用户沟通，帮助他们更好地理解自己的情绪。"""

    USER_PROMPT_TEMPLATE = "用户输入：{user_input}\n\n请分析这段文字中表达的情绪状态。"
```

### 3.3 Flask路由

```python
from flask import Flask, request, jsonify
from services.emotion_service import EmotionAnalyzer

app = Flask(__name__)
analyzer = EmotionAnalyzer()

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.get_json()

    if not data or 'text' not in data:
        return jsonify({'error': '缺少text参数'}), 400

    text = data['text']
    if len(text) > 2000:
        return jsonify({'error': '输入文本不能超过2000字'}), 400

    try:
        result = analyzer.analyze(text)
        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})
```

---

## 四、数据模型

### 4.1 情绪记录模型

```python
from dataclasses import dataclass
from datetime import datetime
from typing import Optional

@dataclass
class EmotionRecord:
    id: str                    # UUID
    timestamp: datetime        # 创建时间
    input_text: str            # 用户输入
    emotion: str               # 主要情绪
    emotion_name: str          # 情绪名称（中文）
    intensity: int             # 情绪强度（1-10）
    body_signal: str           # 身体信号
    cognitive_pattern: str     # 认知模式
    action: str                # 行动建议
    analysis: Optional[str]    # 详细分析
    suggestions: Optional[list] # 建议列表

    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'timestamp': self.timestamp.isoformat(),
            'input': self.input_text,
            'result': {
                'emotion': self.emotion,
                'emotionName': self.emotion_name,
                'intensity': self.intensity,
                'bodySignal': self.body_signal,
                'cognitivePattern': self.cognitive_pattern,
                'action': self.action,
                'analysis': self.analysis,
                'suggestions': self.suggestions
            }
        }
```

### 4.2 情绪分类枚举

```python
from enum import Enum

class EmotionType(Enum):
    HAPPY = ('开心', '😊', '#2ECC71')
    CALM = ('平静', '😌', '#3498DB')
    SAD = ('悲伤', '😢', '#9B59B6')
    ANXIOUS = ('焦虑', '😰', '#F39C12')
    ANGRY = ('愤怒', '😠', '#E74C3C')
    CONFUSED = ('迷茫', '😕', '#95A5A6')
    RESENTFUL = ('委屈', '😤', '#E91E63')
    INFERIOR = ('自卑', '😔', '#7B68EE')

    def __init__(self, name_cn: str, emoji: str, color: str):
        self.name_cn = name_cn
        self.emoji = emoji
        self.color = color
```

---

## 五、部署架构

### 5.1 开发环境

```bash
# Python 3.10+
# Node.js 16+ (可选，前端构建)

# 安装依赖
pip install flask openai python-dotenv

# 启动服务
python app.py
```

### 5.2 生产环境

```bash
# 使用Gunicorn
pip install gunicorn

# 启动服务
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### 5.3 环境变量

```bash
# .env 文件
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxx
MODEL_NAME=qwen-plus
BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
FLASK_ENV=production
LOG_LEVEL=INFO
```

---

## 六、安全设计

### 6.1 API安全

- API Key存储在环境变量中，不硬编码
- 使用HTTPS进行API调用
- 请求频率限制（可选）

### 6.2 输入验证

```python
def validate_input(text: str) -> bool:
    if not text or not isinstance(text, str):
        return False
    if len(text) > 2000:
        return False
    # 可添加敏感词过滤
    return True
```

### 6.3 错误处理

```python
@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': '资源不存在'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': '服务器内部错误'}), 500
```

---

## 七、性能优化

### 7.1 前端优化

- CSS/JS文件压缩
- 图片懒加载
- 图表按需渲染
- LocalStorage缓存

### 7.2 后端优化

- API响应缓存
- 连接池管理
- 异步处理（可选）

### 7.3 监控指标

| 指标 | 目标 |
|------|------|
| API响应时间 | < 500ms |
| 页面加载时间 | < 2s |
| 首次交互时间 | < 1s |

---

## 八、测试策略

### 8.1 单元测试

```python
# test_emotion_service.py
import pytest
from services.emotion_service import EmotionAnalyzer

def test_analyze_valid_input():
    analyzer = EmotionAnalyzer()
    result = analyzer.analyze("今天心情不好")
    assert result['emotion'] is not None
    assert result['intensity'] in range(1, 11)

def test_validate_input_length():
    assert validate_input("a" * 2000) == True
    assert validate_input("a" * 2001) == False
```

### 8.2 集成测试

```python
# test_api.py
def test_analyze_endpoint():
    response = client.post('/api/analyze', json={
        'text': '今天很开心'
    })
    assert response.status_code == 200
    data = response.get_json()
    assert data['success'] == True
```

### 8.3 前端测试

```javascript
// test_analyzer.js
describe('EmotionAnalyzer', () => {
  it('should analyze emotion correctly', async () => {
    const result = await analyzer.analyze('今天心情不好');
    expect(result.emotion).toBeDefined();
  });
});
```

---

## 九、版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| v1.0 | 2026-04-24 | MVP版本，基础功能 |
| v2.0 | 2026-04-25 | 优化架构，集成CBT工具 |

---

**文档维护**：本文档由开发者本人维护，随版本迭代持续更新。