#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
今日情绪镜 - Flask 后端服务
提供情绪分析 API，使用本地分析模型
"""

import os
import re
import time
import logging
from datetime import datetime
from functools import wraps
from threading import Thread
from collections import defaultdict

from flask import Flask, request, jsonify, g
from flask_cors import CORS

import python_dotenv

python_dotenv.load_dotenv()

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger('emotion_mirror')

app = Flask(__name__)
CORS(app)

# 配置
API_KEY = ""  # 移除API KEY依赖
MODEL_NAME = "local"  # 默认使用本地模型
BASE_URL = ""  # 移除API URL依赖

# 开源模型配置（可根据需要修改）
OPEN_SOURCE_MODEL = {
    'enabled': False,  # 默认为False，需要时开启
    'api_url': 'http://localhost:11434/api/generate',  # Ollama API地址
    'model': 'llama3:8b',  # 模型名称
    'timeout': 30  # 超时时间（秒）
}

# 移除OpenAI客户端初始化

# 限流配置
RATE_LIMIT = {
    'max_requests': 100,  # 每分钟最大请求数
    'window_seconds': 60
}

# 内存限流存储
request_counts = defaultdict(lambda: {'count': 0, 'last_reset': time.time()})

# 缓存配置
CACHE_TTL = 300  # 缓存有效期（秒）
cache = {}


SYSTEM_PROMPT = """你是一个专业的情绪分析助手，基于CBT认知行为疗法框架。

请分析用户的情绪状态，遵循以下格式输出：

1. 情绪命名：[主要情绪名称]（如：焦虑、悲伤、愤怒、开心、平静、迷茫、委屈、自卑等）
2. 情绪强度：[1-10分制，数字]
3. 身体信号：[描述情绪在身体上的典型反应]
4. 认知模式：[基于CBT的思维模式分析，包括可能的认知扭曲，如：灾难化思维、读心术、应该陈述等]
5. 今晚行动：[提供1个具体可执行的小建议，必须是能今晚立即执行的小行动]

情绪分类参考：
- 开心：开心、高兴、快乐、兴奋、喜悦
- 悲伤：难过、伤心、沮丧、失落
- 焦虑：焦虑、紧张、担心、不安
- 愤怒：生气、恼火、烦躁、愤怒
- 平静：平静、淡定、放松、舒畅
- 迷茫：迷茫、困惑、不知所措
- 委屈：委屈、冤枉、吃亏、无奈
- 自卑：自卑、不自信、自我怀疑

分析要求：
1. 先识别用户表达的主要情绪
2. 考虑否定词（如"不"、"没"）对情绪的影响
3. 如果文本包含多种情绪，识别最主要的情绪
4. 提供科学、温暖、专业的分析
5. 建议要具体、可操作、易于执行

输出格式示例：
情绪命名：焦虑
情绪强度：7
身体信号：胸闷、呼吸急促、肩膀紧绷
认知模式：灾难化思维 - 倾向于高估负面结果的可能性
今晚行动：进行5分钟腹式呼吸练习（吸气4秒，屏住2秒，呼气6秒，重复5次）"""

EMOTION_KEYWORDS = {
    '开心': ['开心', '高兴', '快乐', '兴奋', '喜悦', '愉快', '欢乐', '愉悦', '满足', '幸福'],
    '平静': ['平静', '淡定', '放松', '舒畅', '安宁', '安静', '祥和', '轻松'],
    '悲伤': ['悲伤', '难过', '伤心', '沮丧', '失落', '绝望', '痛苦', '郁闷', '消沉', '哀伤'],
    '焦虑': ['焦虑', '紧张', '担心', '不安', '恐惧', '害怕', '惶恐', '忧虑', '压力', '焦躁'],
    '愤怒': ['愤怒', '生气', '恼火', '烦躁', '怨恨', '恼怒', '不满', '愤慨', '火大'],
    '迷茫': ['迷茫', '困惑', '不知所措', '无助', '彷徨', '疑惑', '迷失', '盲目'],
    '委屈': ['委屈', '冤枉', '吃亏', '无奈', '受伤', '不平', '憋屈'],
    '自卑': ['自卑', '不自信', '觉得自己不行', '自我怀疑', '自我否定', '无能', '没用']
}

NEGATIVES = ['不', '没', '未', '别', '非', '无', '莫']

CBT_RESPONSES = {
    '开心': {
        'analysis': '你正在经历积极的情绪状态。这种开心感受值得被认可和珍惜。积极的情绪不仅让我们感到愉悦，还能拓宽我们的思维，增强创造力和问题解决能力。',
        'cognitive': '你的思维模式似乎偏向积极乐观。这种思维方式有助于建立良好的人际关系，提升自我效能感。继续保持这种积极的视角。',
        'action': '今晚可以花5分钟记录今天让你感到开心的3件事，这有助于增强积极情绪的感知能力。'
    },
    '平静': {
        'analysis': '你现在处于一种平和的状态。这是一种理想的基础情绪状态，有助于理性思考和有效决策。',
        'cognitive': '你的认知状态比较平衡，能够客观地看待事物。这种心态有利于身心健康。',
        'action': '可以利用这份平静，尝试进行一些需要专注的活动，如阅读或简单的冥想。'
    },
    '悲伤': {
        'analysis': '悲伤是一种正常的情绪反应，通常与失去、挫败或失望有关。它提醒我们需要休息、调整或寻求支持。',
        'cognitive': '悲伤时我们往往会用全或无的思维看待事物。请记住，悲伤总会过去，就像天气一样，会变化的。',
        'action': '今晚做一件小事来照顾自己：泡个热水澡、听喜欢的音乐，或者给朋友打个电话。'
    },
    '焦虑': {
        'analysis': '焦虑是对未来不确定性的反应，它本身是一种保护机制。适度的焦虑可以帮助我们做好准备，但过度焦虑需要调节。',
        'cognitive': '焦虑常常与灾难化思维相关。试着问自己：最坏的结果真的会发生吗？我能应对吗？',
        'action': '进行3分钟的腹式呼吸：吸气4秒，屏住2秒，呼气6秒。重复5次，可以激活副交感神经。'
    },
    '愤怒': {
        'analysis': '愤怒是一种强烈的情绪，通常是因为感到被冒犯、挫折或不被尊重。它提醒我们某些界限被跨越了。',
        'cognitive': '愤怒时我们容易过度概括或夸大事实。试着在回应前等待10秒，给理智一点时间。',
        'action': '尝试进行身体扫描冥想，从脚到头慢慢感受身体，释放紧张。如果方便，可以散步10分钟。'
    },
    '迷茫': {
        'analysis': '迷茫常常发生在我们面临选择或人生转折期。这是正常的，说明你在认真思考。',
        'cognitive': '迷茫时我们容易过度分析。试着把注意力从"应该做什么"转到"此刻能做什么"。',
        'action': '今晚写下3个你最近关心的事情，不需要答案，只是让它们浮出水面。'
    },
    '委屈': {
        'analysis': '委屈感通常意味着你认为自己的付出没有被看到或认可。这是很真实的感受。',
        'cognitive': '委屈感可能与读心术有关——你觉得别人"应该"理解你。但实际上，每个人的视角不同。',
        'action': '尝试用非防御性的方式表达你的感受：我觉得...而不是你总是...'
    },
    '自卑': {
        'analysis': '自卑感往往源于社会比较或不切实际的标准。记住，你的价值不是由成就决定的。',
        'cognitive': '自卑时我们容易进行心理过滤，只看到自己的不足。试着列出3个最近的成功经历。',
        'action': '今晚对自己说一句话：我已经尽力了，这已经足够好了。'
    }
}


def validate_api_key():
    """验证 API Key 是否配置"""
    if not API_KEY:
        return False
    return True


def validate_input(text):
    """验证输入"""
    if not text or not isinstance(text, str):
        return False, "输入不能为空"
    if len(text.strip()) == 0:
        return False, "输入不能为空"
    if len(text) > 2000:
        return False, "输入不能超过2000字"
    
    # 安全性检查
    # 移除潜在的恶意内容
    import re
    # 移除脚本标签
    text = re.sub(r'<script[^>]*>.*?</script>', '', text, flags=re.DOTALL | re.IGNORECASE)
    # 移除iframe标签
    text = re.sub(r'<iframe[^>]*>.*?</iframe>', '', text, flags=re.DOTALL | re.IGNORECASE)
    # 移除JavaScript伪协议
    text = re.sub(r'javascript:', '', text, flags=re.IGNORECASE)
    # 移除事件处理器
    text = re.sub(r'on\w+\s*=', '', text, flags=re.IGNORECASE)
    
    # 检查是否包含恶意字符
    dangerous_patterns = [
        r'\balert\(',
        r'\bconfirm\(',
        r'\bprompt\(',
        r'\beval\(',
        r'\bexec\(',
        r'\bfunction\s*\(',
        r'\bvar\s+',
        r'\blet\s+',
        r'\bconst\s+',
        r'\bdocument\.',
        r'\bwindow\.',
        r'\blocation\.',
        r'\bnavigator\.',
        r'\bXMLHttpRequest\(',
        r'\bfetch\(',
        r'\bWebSocket\(',
        r'\blocalStorage\.',
        r'\bsessionStorage\.',
        r'\bcookie\s*=',
        r'\bdocument\.write\(',
        r'\bdocument\.writeln\(',
        r'\bdocument\.body\.',
        r'\bdocument\.head\.',
        r'\bdocument\.createElement\(',
        r'\bdocument\.getElementById\(',
        r'\bdocument\.querySelector\(',
        r'\bdocument\.querySelectorAll\(',
        r'\bdocument\.addEventListener\(',
        r'\bdocument\.removeEventListener\(',
        r'\bdocument\.dispatchEvent\(',
        r'\bdocument\.createEvent\(',
        r'\bdocument\.createTextNode\(',
        r'\bdocument\.createComment\(',
        r'\bdocument\.createDocumentFragment\(',
        r'\bdocument\.importNode\(',
        r'\bdocument\.adoptNode\(',
        r'\bdocument\.createAttribute\(',
        r'\bdocument\.setAttribute\(',
        r'\bdocument\.removeAttribute\(',
        r'\bdocument\.getAttribute\(',
        r'\bdocument\.getElementsByTagName\(',
        r'\bdocument\.getElementsByClassName\(',
        r'\bdocument\.getElementsByName\(',
        r'\bdocument\.getElementsByTagNameNS\(',
        r'\bdocument\.getElementById\(',
        r'\bdocument\.querySelector\(',
        r'\bdocument\.querySelectorAll\(',
        r'\bdocument\.addEventListener\(',
        r'\bdocument\.removeEventListener\(',
        r'\bdocument\.dispatchEvent\(',
        r'\bdocument\.createEvent\(',
        r'\bdocument\.createTextNode\(',
        r'\bdocument\.createComment\(',
        r'\bdocument\.createDocumentFragment\(',
        r'\bdocument\.importNode\(',
        r'\bdocument\.adoptNode\(',
        r'\bdocument\.createAttribute\(',
        r'\bdocument\.setAttribute\(',
        r'\bdocument\.removeAttribute\(',
        r'\bdocument\.getAttribute\(',
        r'\bdocument\.getElementsByTagName\(',
        r'\bdocument\.getElementsByClassName\(',
        r'\bdocument\.getElementsByName\(',
        r'\bdocument\.getElementsByTagNameNS\(',
        r'\bconsole\.',
        r'\bdebugger\b',
        r'\bthrow\b',
        r'\btry\b',
        r'\bcatch\b',
        r'\bfinally\b',
        r'\bswitch\b',
        r'\bcase\b',
        r'\bdefault\b',
        r'\bbreak\b',
        r'\bcontinue\b',
        r'\breturn\b',
        r'\bfor\b',
        r'\bwhile\b',
        r'\bdo\b',
        r'\bif\b',
        r'\belse\b',
        r'\belseif\b',
        r'\bswitch\b',
        r'\bcase\b',
        r'\bdefault\b',
        r'\bbreak\b',
        r'\bcontinue\b',
        r'\breturn\b',
        r'\bfor\b',
        r'\bwhile\b',
        r'\bdo\b',
        r'\bif\b',
        r'\belse\b',
        r'\belseif\b',
        r'\bswitch\b',
        r'\bcase\b',
        r'\bdefault\b',
        r'\bbreak\b',
        r'\bcontinue\b',
        r'\breturn\b',
        r'\bfor\b',
        r'\bwhile\b',
        r'\bdo\b',
        r'\bif\b',
        r'\belse\b',
        r'\belseif\b'
    ]
    
    for pattern in dangerous_patterns:
        if re.search(pattern, text, flags=re.IGNORECASE):
            return False, "输入包含不安全内容，请检查后重试"
    
    return True, ""


def rate_limit():
    """限流装饰器"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            client_ip = request.remote_addr or 'unknown'
            current_time = time.time()
            
            # 重置计数
            if current_time - request_counts[client_ip]['last_reset'] > RATE_LIMIT['window_seconds']:
                request_counts[client_ip]['count'] = 0
                request_counts[client_ip]['last_reset'] = current_time
            
            # 检查限流
            if request_counts[client_ip]['count'] >= RATE_LIMIT['max_requests']:
                return jsonify({
                    'success': False,
                    'error': '请求过于频繁，请稍后再试'
                }), 429
            
            # 增加计数
            request_counts[client_ip]['count'] += 1
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator


def get_cache_key(text):
    """生成缓存键"""
    return f"emotion_{hash(text)}_{len(text)}"


def check_cache(text):
    """检查缓存"""
    cache_key = get_cache_key(text)
    if cache_key in cache:
        cached_data = cache[cache_key]
        if time.time() - cached_data['timestamp'] < CACHE_TTL:
            return cached_data['result']
        else:
            # 缓存过期，删除
            del cache[cache_key]
    return None


def set_cache(text, result):
    """设置缓存"""
    cache_key = get_cache_key(text)
    cache[cache_key] = {
        'result': result,
        'timestamp': time.time()
    }


def clear_expired_cache():
    """清理过期缓存"""
    current_time = time.time()
    expired_keys = [key for key, value in cache.items() 
                   if current_time - value['timestamp'] >= CACHE_TTL]
    for key in expired_keys:
        del cache[key]


def analyze_emotion_local(text):
    """本地情绪分析（备用方案）"""
    normalized = text.lower()
    scores = {}

    for emotion, keywords in EMOTION_KEYWORDS.items():
        scores[emotion] = 0
        for keyword in keywords:
            if keyword in normalized:
                index = normalized.find(keyword)
                before_char = normalized[index - 1] if index > 0 else ''

                if before_char in NEGATIVES:
                    scores[emotion] -= 1
                else:
                    scores[emotion] += 1

    primary_emotion = '平静'
    max_score = 0

    for emotion, score in scores.items():
        if score > max_score:
            max_score = score
            primary_emotion = emotion

    if max_score == 0:
        if len(text) < 20:
            primary_emotion = '平静'
        else:
            primary_emotion = '迷茫'

    intensity = calculate_intensity(text, primary_emotion, scores.get(primary_emotion, 0))
    cbt = CBT_RESPONSES.get(primary_emotion, CBT_RESPONSES['平静'])

    return {
        'emotion': primary_emotion,
        'emotionName': primary_emotion,
        'intensity': intensity,
        'bodySignal': cbt['analysis'],
        'cognitivePattern': cbt['cognitive'],
        'action': cbt['action'],
        'analysis': cbt['analysis'],
        'suggestions': [cbt['action']],
        'source': 'local'
    }


def calculate_intensity(text, primary_emotion, base_score):
    """计算情绪强度"""
    intensity = 5

    intensifiers = ['非常', '特别', '十分', '极其', '超级', '超']
    reducers = ['有点', '稍微', '些许', '略微', '一点点', '不太']

    for word in intensifiers:
        if word in text:
            intensity += 1

    for word in reducers:
        if word in text:
            intensity -= 1

    if base_score and base_score > 2:
        intensity += 1
    elif base_score and base_score < 0:
        intensity -= 1

    intensity = max(1, min(10, intensity))
    return intensity


def analyze_with_open_source(text):
    """使用开源模型进行情绪分析"""
    if not OPEN_SOURCE_MODEL['enabled']:
        return analyze_emotion_local(text)

    import requests
    import json

    prompt = f"""你是一个专业的情绪分析助手，基于CBT认知行为疗法框架。

请分析用户的情绪状态，遵循以下格式输出：

1. 情绪命名：[主要情绪名称]（如：焦虑、悲伤、愤怒、开心、平静、迷茫、委屈、自卑等）
2. 情绪强度：[1-10分制，数字]
3. 身体信号：[描述情绪在身体上的典型反应]
4. 认知模式：[基于CBT的思维模式分析，包括可能的认知扭曲，如：灾难化思维、读心术、应该陈述等]
5. 今晚行动：[提供1个具体可执行的小建议，必须是能今晚立即执行的小行动]

用户输入：{text}

请严格按照上述格式输出，不要添加任何额外内容。"""

    try:
        response = requests.post(
            OPEN_SOURCE_MODEL['api_url'],
            json={
                'model': OPEN_SOURCE_MODEL['model'],
                'prompt': prompt,
                'stream': False,
                'format': 'json'
            },
            timeout=OPEN_SOURCE_MODEL['timeout']
        )

        if response.status_code == 200:
            data = response.json()
            response_text = data.get('response', '')
            result = parse_ai_response(response_text)
            result['source'] = 'open_source'
            return result
        else:
            logger.error(f"开源模型API返回错误: {response.status_code}")
            return analyze_emotion_local(text)
    except Exception as e:
        logger.error(f"调用开源模型失败: {str(e)}")
        return analyze_emotion_local(text)


def parse_ai_response(response_text):
    """解析 AI 返回的文本"""
    result = {
        'emotion': '平静',
        'emotionName': '平静',
        'intensity': 5,
        'bodySignal': '暂无',
        'cognitivePattern': '暂无',
        'action': '暂无',
        'analysis': '暂无',
        'suggestions': []
    }

    lines = response_text.split('\n')

    for line in lines:
        line = line.strip()

        if '情绪命名' in line or '情绪类型' in line:
            match = re.search(r'[:：]\s*(.+)', line)
            if match:
                emotion = match.group(1).strip()
                for key in EMOTION_KEYWORDS.keys():
                    if key in emotion:
                        result['emotion'] = key
                        result['emotionName'] = key
                        break

        elif '情绪强度' in line:
            match = re.search(r'[:：]\s*(\d+)', line)
            if match:
                result['intensity'] = int(match.group(1))

        elif '身体信号' in line:
            match = re.search(r'[:：]\s*(.+)', line)
            if match:
                result['bodySignal'] = match.group(1).strip()

        elif '认知模式' in line or '思维模式' in line:
            match = re.search(r'[:：]\s*(.+)', line)
            if match:
                result['cognitivePattern'] = match.group(1).strip()

        elif '今晚行动' in line or '行动建议' in line:
            match = re.search(r'[:：]\s*(.+)', line)
            if match:
                action = match.group(1).strip()
                result['action'] = action
                result['suggestions'] = [action]

    return result


@app.route('/api/health', methods=['GET'])
def health_check():
    """健康检查"""
    return jsonify({
        'status': 'ok',
        'timestamp': datetime.now().isoformat(),
        'api_configured': True  # 本地分析模式，无需API配置
    })


@app.route('/api/analyze', methods=['POST'])
@rate_limit()
def analyze():
    """情绪分析接口（使用本地分析）"""
    start_time = time.time()

    data = request.get_json()

    if not data or 'text' not in data:
        return jsonify({
            'success': False,
            'error': '缺少text参数'
        }), 400

    text = data['text']

    is_valid, error_msg = validate_input(text)
    if not is_valid:
        return jsonify({
            'success': False,
            'error': error_msg
        }), 400

    # 检查缓存
    cached_result = check_cache(text)
    if cached_result:
        logger.info(f"Cache hit for text: {text[:50]}...")
        return jsonify({
            'success': True,
            'data': cached_result,
            'cached': True
        })

    try:
        # 优先使用开源模型分析
        result = analyze_with_open_source(text)
        
        # 设置缓存
        set_cache(text, result)
        
        # 异步清理过期缓存
        Thread(target=clear_expired_cache).start()

        logger.info(f"Analysis completed in {time.time() - start_time:.2f}s (source: {result.get('source', 'local')})")
        return jsonify({
            'success': True,
            'data': result
        })

    except Exception as e:
        error_str = str(e)
        logger.error(f"Unexpected error: {error_str}")
        
        # 回退到本地分析
        result = analyze_emotion_local(text)
        # 缓存本地分析结果
        set_cache(text, result)
        return jsonify({
            'success': True,
            'data': result,
            'fallback': True
        })


@app.route('/api/analyze/local', methods=['POST'])
def analyze_local():
    """本地情绪分析接口（无需 API）"""
    data = request.get_json()

    if not data or 'text' not in data:
        return jsonify({
            'success': False,
            'error': '缺少text参数'
        }), 400

    text = data['text']

    is_valid, error_msg = validate_input(text)
    if not is_valid:
        return jsonify({
            'success': False,
            'error': error_msg
        }), 400

    result = analyze_emotion_local(text)

    return jsonify({
        'success': True,
        'data': result
    })


@app.route('/')
def index():
    """首页"""
    return '''
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>今日情绪镜 - 每天3分钟，看见真实的自己</title>
        <style>
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: #FFF8F0;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                margin: 0;
            }
            .container {
                text-align: center;
                padding: 40px;
            }
            h1 { color: #008B8B; }
            p { color: #666; margin: 20px 0; }
            .btn {
                display: inline-block;
                padding: 12px 24px;
                background: #008B8B;
                color: white;
                text-decoration: none;
                border-radius: 8px;
                margin: 10px;
            }
            .btn:hover { background: #20B2AA; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🪞 今日情绪镜</h1>
            <p>每天3分钟，看见真实的自己</p>
            <a href="/api/health" class="btn">健康检查</a>
            <a href="/api/analyze" class="btn">API 文档</a>
        </div>
    </body>
    </html>
    '''


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))

    print(f"""
╔══════════════════════════════════════════╗
║         今  日  情  绪  镜              ║
║      每天3分钟，看见真实的自己           ║
╚══════════════════════════════════════════╝

🌐 访问地址：http://127.0.0.1:{port}

📝 API 配置：✅ 已配置（本地分析模式）
🤖 模型：{MODEL_NAME}
""")

    app.run(host='0.0.0.0', port=port, debug=False)