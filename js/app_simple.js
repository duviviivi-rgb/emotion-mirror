class EmotionMirrorApp {
  constructor() {
    this.records = [];
    this.init();
  }

  async init() {
    console.log('初始化情绪镜应用');
    
    this.elements = {
      emotionInput: document.getElementById('emotionInput'),
      analyzeBtn: document.getElementById('analyzeBtn'),
      charCount: document.getElementById('charCount'),
      resultSection: document.getElementById('resultSection'),
      emotionIcon: document.getElementById('emotionIcon'),
      emotionName: document.getElementById('emotionName'),
      intensityFill: document.getElementById('intensityFill'),
      intensityText: document.getElementById('intensityText'),
      analysisContent: document.getElementById('analysisContent'),
      cognitiveContent: document.getElementById('cognitiveContent'),
      distortionContent: document.getElementById('distortionContent'),
      actionContent: document.getElementById('actionContent'),
      historyList: document.getElementById('historyList')
    };

    console.log('元素获取:', {
      emotionInput: !!this.elements.emotionInput,
      analyzeBtn: !!this.elements.analyzeBtn,
      charCount: !!this.elements.charCount
    });

    this.bindEvents();
    console.log('事件绑定完成');
  }

  bindEvents() {
    // 字数统计
    if (this.elements.emotionInput) {
      const updateCount = () => {
        const length = this.elements.emotionInput.value.length;
        this.updateCharCount(length);
      };
      
      this.elements.emotionInput.addEventListener('input', updateCount);
      this.elements.emotionInput.addEventListener('change', updateCount);
      this.elements.emotionInput.addEventListener('keyup', updateCount);
      this.elements.emotionInput.addEventListener('paste', updateCount);
      this.elements.emotionInput.addEventListener('cut', updateCount);
      
      // 初始化字数统计
      setTimeout(() => {
        this.updateCharCount(this.elements.emotionInput.value.length);
      }, 50);
    }

    // 分析按钮
    if (this.elements.analyzeBtn) {
      this.elements.analyzeBtn.addEventListener('click', () => this.analyzeContent());
      console.log('分析按钮事件已绑定');
    }

    // 快捷键
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.analyzeContent();
      }
    });
  }

  updateCharCount(count) {
    if (this.elements.charCount) {
      this.elements.charCount.textContent = `${count} / 2000`;
      
      if (count > 1800) {
        this.elements.charCount.classList.add('danger');
        this.elements.charCount.classList.remove('warning');
      } else if (count > 1500) {
        this.elements.charCount.classList.add('warning');
        this.elements.charCount.classList.remove('danger');
      } else {
        this.elements.charCount.classList.remove('warning', 'danger');
      }
    }
  }

  async analyzeContent() {
    const content = this.elements.emotionInput?.value.trim() || '';
    
    if (!content) {
      this.showReminder('请输入您的情绪描述', 'warning');
      return;
    }

    // 设置按钮加载状态
    this.setButtonLoading(true);

    try {
      const result = await this.performAnalysis(content);
      console.log('分析结果:', result);
      
      this.showResult(result);
      this.saveRecord(result);
      this.updateHistory();
      
    } catch (error) {
      console.error('分析失败:', error);
      this.showReminder('分析失败，请重试', 'error');
    } finally {
      this.setButtonLoading(false);
      this.clearInput();
    }
  }

  async performAnalysis(text) {
    const EMOTION_DATA = {
      '开心': { emoji: '😊', color: '#2ECC71', class: 'emotion-happy' },
      '平静': { emoji: '😌', color: '#3498DB', class: 'emotion-calm' },
      '悲伤': { emoji: '😢', color: '#9B59B6', class: 'emotion-sad' },
      '焦虑': { emoji: '😰', color: '#F39C12', class: 'emotion-anxious' },
      '愤怒': { emoji: '😠', color: '#E74C3C', class: 'emotion-angry' },
      '迷茫': { emoji: '😕', color: '#95A5A6', class: 'emotion-confused' },
      '委屈': { emoji: '😤', color: '#E91E63', class: 'emotion-resentful' },
      '自卑': { emoji: '😔', color: '#7B68EE', class: 'emotion-inferior' }
    };

    const EMOTION_KEYWORDS = {
      '开心': ['开心', '高兴', '快乐', '兴奋', '喜悦', '愉快', '满足', '幸福'],
      '平静': ['平静', '淡定', '放松', '舒畅', '安宁', '轻松', '平和'],
      '悲伤': ['悲伤', '难过', '伤心', '沮丧', '失落', '绝望', '痛苦'],
      '焦虑': ['焦虑', '紧张', '担心', '不安', '害怕', '压力', '焦躁'],
      '愤怒': ['愤怒', '生气', '恼火', '烦躁', '怨恨', '不满'],
      '迷茫': ['迷茫', '困惑', '不知所措', '无助', '彷徨'],
      '委屈': ['委屈', '冤枉', '吃亏', '无奈', '受伤'],
      '自卑': ['自卑', '不自信', '自我怀疑', '自我否定']
    };

    const CBT_RESPONSES = {
      '开心': {
        analysis: '你正在经历积极的情绪状态。这种开心感受值得被认可和珍惜。',
        cognitive: '你的思维模式似乎偏向积极乐观，这有助于建立良好的人际关系。',
        action: '今晚可以花5分钟记录今天让你感到开心的3件事。'
      },
      '平静': {
        analysis: '你现在处于一种平和的状态，这是一种理想的基础情绪状态。',
        cognitive: '你的认知状态比较平衡，能够客观地看待事物。',
        action: '可以利用这份平静，尝试进行一些需要专注的活动。'
      },
      '悲伤': {
        analysis: '悲伤是一种正常的情绪反应，通常与失去、挫败或失望有关。',
        cognitive: '悲伤时我们往往会用全或无的思维看待事物，请记住这会过去。',
        action: '今晚做一件小事来照顾自己：泡个热水澡或听喜欢的音乐。'
      },
      '焦虑': {
        analysis: '焦虑是对未来不确定性的反应，适度的焦虑可以帮助我们做好准备。',
        cognitive: '焦虑常常与灾难化思维相关，试着问自己最坏的结果真的会发生吗？',
        action: '进行3分钟的腹式呼吸：吸气4秒，屏住2秒，呼气6秒。'
      },
      '愤怒': {
        analysis: '愤怒是一种强烈的情绪，通常是因为感到被冒犯或不被尊重。',
        cognitive: '愤怒时我们容易过度概括，试着在回应前等待10秒。',
        action: '尝试进行身体扫描冥想，从脚到头慢慢感受身体。'
      },
      '迷茫': {
        analysis: '迷茫常常发生在我们面临选择或人生转折期，这是正常的。',
        cognitive: '迷茫时我们容易过度分析，试着把注意力转到"此刻能做什么"。',
        action: '今晚写下3个你最近关心的事情，不需要答案，只是让它们浮出水面。'
      },
      '委屈': {
        analysis: '委屈感通常意味着你认为自己的付出没有被看到或认可。',
        cognitive: '委屈感可能与读心术有关，试着用非防御性的方式表达你的感受。',
        action: '尝试用"我觉得..."而不是"你总是..."来表达。'
      },
      '自卑': {
        analysis: '自卑感往往源于社会比较或不切实际的标准。',
        cognitive: '自卑时我们容易进行心理过滤，只看到自己的不足。',
        action: '今晚对自己说一句话：我已经尽力了，这已经足够好了。'
      }
    };

    const normalized = text.toLowerCase();
    const scores = {};
    
    for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
      scores[emotion] = 0;
      for (const keyword of keywords) {
        if (normalized.includes(keyword)) {
          scores[emotion] += 1;
        }
      }
    }

    let primaryEmotion = '平静';
    let maxScore = 0;
    
    for (const [emotion, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    }

    // 如果没有匹配到情绪关键词，根据文本内容判断
    if (maxScore === 0) {
      if (text.length < 20) {
        primaryEmotion = '平静';
      } else {
        primaryEmotion = '迷茫';
      }
    }

    const intensity = Math.min(10, Math.max(1, Math.floor(Math.random() * 5) + 5));
    const cbt = CBT_RESPONSES[primaryEmotion] || CBT_RESPONSES['平静'];

    return {
      emotion: primaryEmotion,
      emotionName: primaryEmotion,
      intensity: intensity,
      analysis: cbt.analysis,
      cognitive: cbt.cognitive,
      action: cbt.action,
      text: text,
      timestamp: Date.now()
    };
  }

  showResult(result) {
    if (!this.elements.resultSection) return;

    this.elements.resultSection.classList.add('show');

    if (this.elements.emotionIcon) {
      const emotionData = {
        '开心': '😊', '平静': '😌', '悲伤': '😢', '焦虑': '😰', 
        '愤怒': '😠', '迷茫': '😕', '委屈': '😤', '自卑': '😔'
      };
      this.elements.emotionIcon.textContent = emotionData[result.emotion] || '😊';
    }

    if (this.elements.emotionName) {
      this.elements.emotionName.textContent = result.emotionName;
    }

    if (this.elements.intensityFill && this.elements.intensityText) {
      this.elements.intensityFill.style.width = `${(result.intensity / 10) * 100}%`;
      this.elements.intensityText.textContent = `强度 ${result.intensity}/10`;
    }

    if (this.elements.analysisContent) {
      this.elements.analysisContent.textContent = result.analysis;
    }

    if (this.elements.cognitiveContent) {
      this.elements.cognitiveContent.textContent = result.cognitive;
    }

    if (this.elements.actionContent) {
      this.elements.actionContent.textContent = result.action;
    }

    if (this.elements.distortionContent) {
      this.elements.distortionContent.textContent = '分析中...';
    }
  }

  saveRecord(result) {
    const record = {
      id: Date.now().toString(),
      text: result.text,
      emotion: result.emotion,
      intensity: result.intensity,
      timestamp: result.timestamp
    };
    
    this.records.unshift(record);
    
    // 只保留最近30条记录
    if (this.records.length > 30) {
      this.records.pop();
    }
    
    // 保存到 localStorage
    try {
      localStorage.setItem('emotion_records', JSON.stringify(this.records));
    } catch (e) {
      console.error('保存失败:', e);
    }
  }

  updateHistory() {
    if (!this.elements.historyList) return;

    this.elements.historyList.innerHTML = '';

    if (this.records.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'empty-history';
      emptyDiv.innerHTML = '<div class="icon">📝</div><p>还没有历史记录</p>';
      this.elements.historyList.appendChild(emptyDiv);
      return;
    }

    this.records.forEach(record => {
      const emotionEmojis = {
        '开心': '😊', '平静': '😌', '悲伤': '😢', '焦虑': '😰', 
        '愤怒': '😠', '迷茫': '😕', '委屈': '😤', '自卑': '😔'
      };
      
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div class="history-meta">
          <div class="history-emotion">
            <span>${emotionEmojis[record.emotion] || '😐'}</span>
            <span>${record.emotion}</span>
          </div>
          <div class="history-time">${new Date(record.timestamp).toLocaleString('zh-CN')}</div>
        </div>
        <div class="history-preview">${record.text.substring(0, 50)}${record.text.length > 50 ? '...' : ''}</div>
      `;
      
      this.elements.historyList.appendChild(item);
    });

    // 展开历史记录列表
    this.elements.historyList.classList.add('show');
  }

  setButtonLoading(loading) {
    if (!this.elements.analyzeBtn) return;

    if (loading) {
      this.elements.analyzeBtn.disabled = true;
      this.elements.analyzeBtn.textContent = '分析中...';
      this.elements.analyzeBtn.classList.add('loading');
    } else {
      this.elements.analyzeBtn.disabled = false;
      this.elements.analyzeBtn.textContent = '开始分析';
      this.elements.analyzeBtn.classList.remove('loading');
    }
  }

  clearInput() {
    if (this.elements.emotionInput) {
      this.elements.emotionInput.value = '';
      this.updateCharCount(0);
    }
  }

  showReminder(message, type = 'success') {
    const reminder = document.createElement('div');
    reminder.className = `reminder ${type}`;
    reminder.textContent = message;
    document.body.appendChild(reminder);

    setTimeout(() => {
      reminder.remove();
    }, 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM加载完成，初始化应用');
  window.emotionMirrorApp = new EmotionMirrorApp();
});