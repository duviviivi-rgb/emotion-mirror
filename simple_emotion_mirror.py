"""
简化版今日情绪镜
解决字数统计和按钮点击问题
"""

from flask import Flask, request, jsonify
import os
from datetime import datetime

app = Flask(__name__)

# 内存存储历史记录
history_store = []

# 情绪配置
EMOTIONS = {
    "平静": {"emoji": "😌", "color": "#95A5A6"},
    "开心": {"emoji": "😊", "color": "#4CAF50"},
    "悲伤": {"emoji": "😢", "color": "#2196F3"},
    "焦虑": {"emoji": "😰", "color": "#FF9800"},
    "愤怒": {"emoji": "😠", "color": "#F44336"}
}

# 模拟情绪分析
def analyze_emotion(content):
    """模拟情绪分析"""
    # 简单的情绪判断逻辑
    content = content.lower()
    if "开心" in content or "高兴" in content or "快乐" in content:
        emotion = EMOTIONS["开心"]
    elif "悲伤" in content or "难过" in content or "伤心" in content:
        emotion = EMOTIONS["悲伤"]
    elif "焦虑" in content or "紧张" in content or "烦躁" in content:
        emotion = EMOTIONS["焦虑"]
    elif "愤怒" in content or "生气" in content or "恼火" in content:
        emotion = EMOTIONS["愤怒"]
    else:
        emotion = EMOTIONS["平静"]
    
    analysis = f"""
## 🎭 情绪命名
- 主要情绪：{emotion['emoji']} {list(EMOTIONS.keys())[list(EMOTIONS.values()).index(emotion)]}
- 判断依据：根据你输入的内容分析

## 🧘 身体信号
- 可能的身体反应：心跳正常，呼吸平稳

## 💭 认知模式
- CBT 视角下的思维模式：理性思考

## 🌙 今晚行动
- 一个具体可执行的小建议：早点休息，保持良好的睡眠
"""
    
    return analysis, emotion

@app.route('/')
def index():
    return '''
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>今日情绪镜</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
            margin: 0;
            padding: 20px;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            text-align: center;
            color: #333;
        }
        .input-section {
            margin: 20px 0;
        }
        textarea {
            width: 100%;
            height: 150px;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
            resize: none;
            font-size: 16px;
        }
        .char-count {
            text-align: right;
            font-size: 12px;
            color: #666;
            margin-top: 5px;
        }
        .btn {
            background-color: #8B4513;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            width: 100%;
            margin-top: 10px;
        }
        .btn:hover {
            background-color: #A0522D;
        }
        .result {
            margin-top: 30px;
            padding: 20px;
            background-color: #f9f9f9;
            border-radius: 5px;
        }
        .emotion-display {
            display: flex;
            align-items: center;
            margin-bottom: 20px;
            padding: 15px;
            background-color: #e3f2fd;
            border-radius: 5px;
        }
        .emotion-emoji {
            font-size: 48px;
            margin-right: 20px;
        }
        .emotion-info h3 {
            margin: 0;
            color: #1976D2;
        }
        .analysis-content {
            line-height: 1.6;
        }
        .analysis-content h4 {
            color: #333;
            margin-top: 15px;
        }
        .loading {
            display: none;
            text-align: center;
            padding: 20px;
        }
        .spinner {
            border: 4px solid #f3f3f3;
            border-top: 4px solid #3498db;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 10px;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        .error {
            color: red;
            margin: 10px 0;
            display: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>今日情绪镜</h1>
        <p style="text-align: center; color: #666;">每天3分钟，看见真实的自己</p>
        
        <div class="input-section">
            <textarea id="content" placeholder="今天发生了什么让你有感觉的事？"></textarea>
            <div class="char-count">
                <span id="charCount">0</span>/2000
            </div>
            <button class="btn" id="analyzeBtn">照镜子</button>
            <div class="error" id="errorMsg"></div>
        </div>
        
        <div class="loading" id="loading">
            <div class="spinner"></div>
            <p>分析中...</p>
        </div>
        
        <div class="result" id="result" style="display: none;">
            <div class="emotion-display" id="emotionDisplay">
                <div class="emotion-emoji" id="emotionEmoji">😌</div>
                <div class="emotion-info">
                    <h3 id="emotionName">平静</h3>
                    <p>当前主导情绪</p>
                </div>
            </div>
            <div class="analysis-content" id="analysisContent"></div>
        </div>
    </div>
    
    <script>
        // DOM 元素
        const content = document.getElementById('content');
        const charCount = document.getElementById('charCount');
        const analyzeBtn = document.getElementById('analyzeBtn');
        const loading = document.getElementById('loading');
        const errorMsg = document.getElementById('errorMsg');
        const result = document.getElementById('result');
        const emotionEmoji = document.getElementById('emotionEmoji');
        const emotionName = document.getElementById('emotionName');
        const analysisContent = document.getElementById('analysisContent');
        const emotionDisplay = document.getElementById('emotionDisplay');
        
        // 字数统计
        content.addEventListener('input', function() {
            const length = this.value.length;
            charCount.textContent = length;
            
            // 限制最大字数
            if (length > 2000) {
                this.value = this.value.substring(0, 2000);
                charCount.textContent = 2000;
            }
        });
        
        // 分析按钮点击
        analyzeBtn.addEventListener('click', function() {
            analyzeContent();
        });
        
        // 快捷键
        content.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                analyzeContent();
            }
        });
        
        // 分析内容
        async function analyzeContent() {
            const text = content.value.trim();
            
            if (!text) {
                errorMsg.textContent = '请输入内容';
                errorMsg.style.display = 'block';
                return;
            }
            
            errorMsg.style.display = 'none';
            loading.style.display = 'block';
            result.style.display = 'none';
            
            try {
                const response = await fetch('/api/analyze', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ content: text })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // 显示结果
                    emotionEmoji.textContent = data.emotion.emoji;
                    emotionName.textContent = data.emotion.name;
                    emotionDisplay.style.backgroundColor = data.emotion.color + '20';
                    emotionDisplay.style.borderLeft = '4px solid ' + data.emotion.color;
                    
                    analysisContent.innerHTML = data.analysis
                        .replace(/## 🎭 情绪命名/g, '<h4>🎭 情绪命名</h4>')
                        .replace(/## 🧘 身体信号/g, '<h4>🧘 身体信号</h4>')
                        .replace(/## 💭 认知模式/g, '<h4>💭 认知模式</h4>')
                        .replace(/## 🌙 今晚行动/g, '<h4>🌙 今晚行动</h4>')
                        .replace(/\n/g, '<br>');
                    
                    result.style.display = 'block';
                } else {
                    errorMsg.textContent = data.error;
                    errorMsg.style.display = 'block';
                }
            } catch (error) {
                errorMsg.textContent = '分析失败，请重试';
                errorMsg.style.display = 'block';
            } finally {
                loading.style.display = 'none';
            }
        }
    </script>
</body>
</html>
'''

@app.route('/api/analyze', methods=['POST'])
def api_analyze():
    data = request.json
    content = data.get('content', '')
    
    if not content:
        return jsonify({'success': False, 'error': '请输入内容'})
    
    try:
        analysis, emotion = analyze_emotion(content)
        
        # 保存历史记录
        record = {
            'id': len(history_store) + 1,
            'content': content,
            'analysis': analysis,
            'emotion': emotion,
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
        history_store.insert(0, record)
        
        # 只保留最近 20 条
        if len(history_store) > 20:
            history_store = history_store[:20]
        
        return jsonify({
            'success': True,
            'analysis': analysis,
            'emotion': emotion
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
