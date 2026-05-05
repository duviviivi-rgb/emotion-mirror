const EMOTION_DATA = {
  '开心': { emoji: '😊', color: '#2ECC71', class: 'emotion-happy' },
  '平静': { emoji: '😌', color: '#3498DB', class: 'emotion-calm' },
  '悲伤': { emoji: '😢', color: '#9B59B6', class: 'emotion-sad' },
  '焦虑': { emoji: '😰', color: '#F39C12', class: 'emotion-anxious' },
  '愤怒': { emoji: '😠', color: '#E74C3C', class: 'emotion-angry' },
  '恐惧': { emoji: '😨', color: '#9C27B0', class: 'emotion-fear' },
  '厌恶': { emoji: '🤢', color: '#4CAF50', class: 'emotion-disgust' },
  '惊讶': { emoji: '😮', color: '#FF9800', class: 'emotion-surprise' },
  '迷茫': { emoji: '😕', color: '#95A5A6', class: 'emotion-confused' },
  '委屈': { emoji: '😤', color: '#E91E63', class: 'emotion-resentful' },
  '自卑': { emoji: '😔', color: '#7B68EE', class: 'emotion-inferior' },
  '感恩': { emoji: '🙏', color: '#8BC34A', class: 'emotion-gratitude' },
  '嫉妒': { emoji: '😒', color: '#FFC107', class: 'emotion-jealousy' },
  '孤独': { emoji: '😔', color: '#607D8B', class: 'emotion-loneliness' },
  '内疚': { emoji: '😔', color: '#673AB7', class: 'emotion-guilt' }
};

const EMOTION_KEYWORDS = {
  '开心': ['开心', '高兴', '快乐', '兴奋', '喜悦', '愉快', '欢乐', '愉悦', '满足', '幸福', '欣喜', '激动', '狂喜', '狂热', '陶醉'],
  '平静': ['平静', '淡定', '放松', '舒畅', '安宁', '安静', '祥和', '轻松', '平和', '宁静', '安详', '从容', '专注'],
  '悲伤': ['悲伤', '难过', '伤心', '沮丧', '失落', '绝望', '痛苦', '郁闷', '消沉', '哀伤', '悲痛'],
  '焦虑': ['焦虑', '紧张', '担心', '不安', '恐惧', '害怕', '惶恐', '忧虑', '压力', '焦躁', '担忧', '恐慌'],
  '愤怒': ['愤怒', '生气', '恼火', '烦躁', '怨恨', '恼怒', '不满', '愤慨', '火大', '暴怒'],
  '恐惧': ['恐惧', '害怕', '惊慌', '惊恐', '畏惧', '胆战心惊'],
  '厌恶': ['厌恶', '嫌恶', '反感', '恶心', '讨厌', '憎恶'],
  '惊讶': ['惊讶', '惊奇', '诧异', '震惊', '意外'],
  '迷茫': ['迷茫', '困惑', '不知所措', '无助', '彷徨', '疑惑', '迷失', '盲目'],
  '委屈': ['委屈', '冤枉', '吃亏', '无奈', '受伤', '不平', '憋屈'],
  '自卑': ['自卑', '不自信', '觉得自己不行', '自我怀疑', '自我否定', '无能', '没用'],
  '感恩': ['感恩', '感激', '感谢', '感动'],
  '嫉妒': ['嫉妒', '妒忌', '吃醋', '眼红'],
  '孤独': ['孤独', '孤单', '寂寞', '孤立'],
  '内疚': ['内疚', '愧疚', '自责', '悔恨']
};

const NEGATIVES = ['不', '没', '未', '别', '非', '无', '莫'];
const NEGATIVE_PHRASES = ['没有帮助', '没有用', '没用', '没帮助', '并没有', '但是', '可是', '然而'];

const CBT_RESPONSES = {
  '开心': {
    analysis: '你正在经历积极的情绪状态。这种开心感受值得被认可和珍惜。积极的情绪不仅让我们感到愉悦，还能拓宽我们的思维，增强创造力和问题解决能力。',
    cognitive: '你的思维模式似乎偏向积极乐观。这种思维方式有助于建立良好的人际关系，提升自我效能感。继续保持这种积极的视角。',
    action: '今晚可以花5分钟记录今天让你感到开心的3件事，这有助于增强积极情绪的感知能力。'
  },
  '平静': {
    analysis: '你现在处于一种平和的状态。这是一种理想的基础情绪状态，有助于理性思考和有效决策。',
    cognitive: '你的认知状态比较平衡，能够客观地看待事物。这种心态有利于身心健康。',
    action: '可以利用这份平静，尝试进行一些需要专注的活动，如阅读或冥想。'
  },
  '悲伤': {
    analysis: '悲伤是一种正常的情绪反应，通常与失去、挫败或失望有关。它提醒我们需要休息、调整或寻求支持。',
    cognitive: '悲伤时我们往往会用全或无的思维看待事物。请记住，悲伤总会过去，就像天气一样，会变化的。',
    action: '今晚做一件小事来照顾自己：泡个热水澡、听喜欢的音乐，或者给朋友打个电话。'
  },
  '焦虑': {
    analysis: '焦虑是对未来不确定性的反应，它本身是一种保护机制。适度的焦虑可以帮助我们做好准备，但过度焦虑需要调节。',
    cognitive: '焦虑常常与灾难化思维相关。试着问自己：最坏的结果真的会发生吗？我能应对吗？',
    action: '进行3分钟的腹式呼吸：吸气4秒，屏住2秒，呼气6秒。重复5次，可以激活副交感神经。'
  },
  '愤怒': {
    analysis: '愤怒是一种强烈的情绪，通常是因为感到被冒犯、挫折或不被尊重。它提醒我们某些界限被跨越了。',
    cognitive: '愤怒时我们容易过度概括或夸大事实。试着在回应前等待10秒，给理智一点时间。',
    action: '尝试进行身体扫描冥想，从脚到头慢慢感受身体，释放紧张。如果方便，可以散步10分钟。'
  },
  '恐惧': {
    analysis: '恐惧是一种基本的生存机制，它提醒我们注意潜在的危险。适度的恐惧可以保护我们，但过度的恐惧会限制我们的行动。',
    cognitive: '恐惧常常与灾难化思维相关。试着区分现实的威胁和想象的威胁。',
    action: '尝试"面对恐惧"练习：列出你害怕的事情，从最不害怕的开始，逐步面对它们。'
  },
  '厌恶': {
    analysis: '厌恶是一种保护性情绪，它帮助我们避开可能有害的事物。但过度的厌恶可能会影响我们的人际关系。',
    cognitive: '厌恶时我们容易进行全或无的思维，将事物完全标签为"坏的"或"恶心的"。',
    action: '尝试练习"接纳"：承认你的感受，但不要让它控制你的行为。'
  },
  '惊讶': {
    analysis: '惊讶是对意外事件的自然反应。它可以是积极的（惊喜）或消极的（震惊）。',
    cognitive: '惊讶时我们的思维会暂时停滞，这是正常的。给自己一点时间来处理新信息。',
    action: '记录下这个惊讶的时刻，思考它对你的意义。'
  },
  '迷茫': {
    analysis: '迷茫常常发生在我们面临选择或人生转折期。这是正常的，说明你在认真思考。',
    cognitive: '迷茫时我们容易过度分析。试着把注意力从"应该做什么"转到"此刻能做什么"。',
    action: '今晚写下3个你最近关心的事情，不需要答案，只是让它们浮出水面。'
  },
  '委屈': {
    analysis: '委屈感通常意味着你认为自己的付出没有被看到或认可。这是很真实的感受。',
    cognitive: '委屈感可能与读心术有关——你觉得别人"应该"理解你。但实际上，每个人的视角不同。',
    action: '尝试用非防御性的方式表达你的感受：我觉得...而不是你总是...'
  },
  '自卑': {
    analysis: '自卑感往往源于社会比较或不切实际的标准。记住，你的价值不是由成就决定的。',
    cognitive: '自卑时我们容易进行心理过滤，只看到自己的不足。试着列出3个最近的成功经历。',
    action: '今晚对自己说一句话：我已经尽力了，这已经足够好了。'
  },
  '感恩': {
    analysis: '感恩是一种积极的情绪，它帮助我们关注生活中的美好和他人的付出。',
    cognitive: '感恩的思维模式可以对抗消极情绪，增强幸福感。',
    action: '今晚写下3件你今天感恩的事情，无论大小。'
  },
  '嫉妒': {
    analysis: '嫉妒是一种复杂的情绪，通常与比较和匮乏感有关。它提醒我们关注自己的需求。',
    cognitive: '嫉妒时我们容易进行社会比较，只看到别人的优点和自己的不足。',
    action: '尝试将嫉妒转化为动力：思考你可以从别人身上学习什么，而不是单纯地比较。'
  },
  '孤独': {
    analysis: '孤独感是人类的基本体验，它提醒我们需要连接和关系。',
    cognitive: '孤独时我们容易进行自我孤立，认为自己是唯一有这种感受的人。',
    action: '今晚联系一个朋友或家人，分享你的感受。'
  },
  '内疚': {
    analysis: '内疚是一种道德情绪，它提醒我们关注自己的行为对他人的影响。',
    cognitive: '内疚时我们容易进行过度自责，放大自己的错误。',
    action: '尝试"修复"练习：如果你的行为伤害了别人，思考如何真诚地道歉或弥补。'
  }
};

class EmotionAnalyzer {
  constructor() {
    this.conversationHistory = [];
  }

  analyze(text) {
    this.conversationHistory.push(text);
    if (this.conversationHistory.length > 5) {
      this.conversationHistory.shift();
    }

    const normalized = text.toLowerCase();
    const scores = {};

    const intensifiers = ['非常', '特别', '十分', '极其', '超级', '超', '很', '太'];
    const reducer = ['有点', '稍微', '些许', '略微', '一点点', '不太'];
    
    let intensityModifier = 1.0;
    for (const word of intensifiers) {
      if (normalized.includes(word)) intensityModifier += 0.3;
    }
    for (const word of reducer) {
      if (normalized.includes(word)) intensityModifier -= 0.3;
    }
    intensityModifier = Math.max(0.5, Math.min(2.0, intensityModifier));

    for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
      scores[emotion] = 0;
      for (const keyword of keywords) {
        let position = 0;
        while (position < normalized.length) {
          const index = normalized.indexOf(keyword, position);
          if (index === -1) break;
          
          const beforeChar = index > 0 ? normalized[index - 1] : '';
          const afterChar = index + keyword.length < normalized.length ? normalized[index + keyword.length] : '';
          const isWordBoundary = !beforeChar.match(/[a-z0-9\u4e00-\u9fa5]/) && !afterChar.match(/[a-z0-9\u4e00-\u9fa5]/);
          
          if (isWordBoundary) {
            const isNegated = this.detectNegation(normalized, index, keyword.length);

            if (isNegated) {
              scores[emotion] -= 1.5;
            } else {
              scores[emotion] += 1.0 * intensityModifier;
            }
          }
          
          position = index + keyword.length;
        }
      }
    }

    this.detectNegativePhrases(normalized, scores);

    let primaryEmotion = '平静';
    let maxScore = -999;

    for (const [emotion, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    }

    if (maxScore <= 0.5) {
      const length = text.length;
      const hasNegative = NEGATIVE_PHRASES.some(phrase => text.includes(phrase));
      
      if (hasNegative) {
        primaryEmotion = '迷茫';
      } else if (length < 20) {
        primaryEmotion = '平静';
      } else {
        primaryEmotion = '迷茫';
      }
    }

    this.enhanceEmotionRecognition(normalized, scores);

    maxScore = -999;
    for (const [emotion, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    }

    primaryEmotion = this.considerContext(primaryEmotion, text);

    const intensity = this.calculateIntensity(text, primaryEmotion, scores[primaryEmotion]);
    const cbt = CBT_RESPONSES[primaryEmotion];

    let response = {
      emotion: primaryEmotion,
      emotionName: primaryEmotion,
      intensity: intensity,
      analysis: cbt.analysis,
      cognitive: cbt.cognitive,
      action: cbt.action,
      radarData: this.generateRadarData(primaryEmotion, intensity),
      history: this.conversationHistory,
      distortions: this.detectCognitiveDistortions(text)
    };

    if (this.conversationHistory.length > 1) {
      response = this.enhanceResponse(response, text);
    }

    return response;
  }

  detectNegation(text, keywordIndex, keywordLength) {
    const negationWords = {
      '不': 1.0,
      '没': 1.0,
      '未': 1.0,
      '别': 1.0,
      '非': 1.2,
      '无': 1.2,
      '莫': 1.2,
      '不要': 1.5,
      '没有': 1.5,
      '从未': 1.8,
      '绝不': 1.8
    };
    const contextWindow = 15;
    
    const start = Math.max(0, keywordIndex - contextWindow);
    const end = Math.min(text.length, keywordIndex + keywordLength + contextWindow);
    const context = text.substring(start, end);
    
    let negationStrength = 0;
    
    for (const [word, strength] of Object.entries(negationWords)) {
      if (context.includes(word)) {
        const negIndex = context.indexOf(word);
        const distance = Math.abs(negIndex - (keywordIndex - start));
        if (distance < 8) {
          // 距离越近，影响越大
          const distanceFactor = Math.max(0.3, 1 - (distance / 8));
          negationStrength += strength * distanceFactor;
        }
      }
    }
    
    // 处理双重否定
    const negationCount = Object.keys(negationWords).reduce((count, word) => {
      return count + (context.includes(word) ? 1 : 0);
    }, 0);
    
    if (negationCount % 2 === 0 && negationCount > 0) {
      // 双重否定，可能表示肯定
      return false;
    }
    
    return negationStrength > 0.8;
  }

  detectNegativePhrases(text, scores) {
    const negativePhrases = ['没有帮助', '没有用', '没用', '没帮助', '并没有'];
    const transitionPhrases = ['但是', '可是', '然而', '虽然', '尽管'];
    
    for (const phrase of negativePhrases) {
      if (text.includes(phrase)) {
        scores['迷茫'] += 0.8;
        scores['悲伤'] += 0.5;
        scores['焦虑'] += 0.3;
      }
    }
    
    for (const phrase of transitionPhrases) {
      if (text.includes(phrase)) {
        const parts = text.split(phrase);
        if (parts.length === 2) {
          const before = parts[0];
          const after = parts[1];
          
          const beforeEmotions = this.detectEmotionsInText(before);
          const afterEmotions = this.detectEmotionsInText(after);
          
          if (beforeEmotions.length > 0 && afterEmotions.length > 0) {
            const hasDifferentEmotions = !beforeEmotions.some(beforeEmotion => 
              afterEmotions.includes(beforeEmotion)
            );
            if (hasDifferentEmotions) {
              scores['迷茫'] += 0.5;
            }
          }
        }
      }
    }
  }

  detectEmotionsInText(text) {
    const detectedEmotions = [];
    const normalized = text.toLowerCase();
    
    for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
      for (const keyword of keywords) {
        if (normalized.includes(keyword)) {
          detectedEmotions.push(emotion);
          break;
        }
      }
    }
    
    return detectedEmotions;
  }

  enhanceEmotionRecognition(normalized, scores) {
    const contextualKeywords = {
      '工作': {
        '焦虑': 0.5,
        '压力': 0.4,
        '疲惫': 0.3
      },
      '学习': {
        '焦虑': 0.5,
        '压力': 0.4,
        '迷茫': 0.3
      },
      '家庭': {
        '开心': 0.4,
        '悲伤': 0.4,
        '委屈': 0.3
      },
      '朋友': {
        '开心': 0.4,
        '悲伤': 0.3,
        '委屈': 0.3
      },
      '健康': {
        '焦虑': 0.5,
        '恐惧': 0.4,
        '担忧': 0.3
      },
      '未来': {
        '焦虑': 0.5,
        '迷茫': 0.4,
        '担忧': 0.3
      },
      '过去': {
        '悲伤': 0.4,
        '内疚': 0.4,
        '悔恨': 0.3
      },
      '感情': {
        '开心': 0.4,
        '悲伤': 0.4,
        '委屈': 0.3,
        '焦虑': 0.3
      },
      '社交': {
        '焦虑': 0.4,
        '开心': 0.3,
        '迷茫': 0.3
      },
      '经济': {
        '焦虑': 0.5,
        '压力': 0.4,
        '担忧': 0.3
      }
    };
    
    for (const [context, emotionWeights] of Object.entries(contextualKeywords)) {
      if (normalized.includes(context)) {
        for (const [emotion, weight] of Object.entries(emotionWeights)) {
          // 查找对应的情绪类别
          for (const [emotionType, keywords] of Object.entries(EMOTION_KEYWORDS)) {
            if (keywords.includes(emotion) || emotionType === emotion) {
              scores[emotionType] += weight;
              break;
            }
          }
        }
      }
    }
    
    // 增强特定情绪的识别
    const emotionTriggers = {
      '愤怒': ['生气', '特别生气', '很生气', '非常生气', '暴怒', '恼火', '烦躁', '怨恨', '愤怒', '气愤'],
      '开心': ['开心', '高兴', '快乐', '喜悦', '兴奋', '狂喜', '狂热', '陶醉', '幸福', '满足'],
      '悲伤': ['难过', '伤心', '悲伤', '沮丧', '失落', '绝望', '痛苦', '悲痛', '哀伤'],
      '焦虑': ['焦虑', '紧张', '担心', '不安', '恐慌', '惶恐', '忧虑', '压力', '焦躁'],
      '恐惧': ['恐惧', '害怕', '惊慌', '惊恐', '畏惧', '胆战心惊', '害怕', '惧怕'],
      '厌恶': ['厌恶', '嫌恶', '反感', '恶心', '讨厌', '憎恶'],
      '惊讶': ['惊讶', '惊奇', '诧异', '震惊', '意外', '吃惊'],
      '感恩': ['感恩', '感激', '感谢', '感动', '谢意'],
      '嫉妒': ['嫉妒', '妒忌', '吃醋', '眼红'],
      '孤独': ['孤独', '孤单', '寂寞', '孤立', '独自'],
      '内疚': ['内疚', '愧疚', '自责', '悔恨', '歉疚']
    };
    
    for (const [emotion, triggers] of Object.entries(emotionTriggers)) {
      for (const trigger of triggers) {
        if (normalized.includes(trigger)) {
          scores[emotion] += 0.8;
        }
      }
    }
  }

  considerContext(primaryEmotion, text) {
    const transitionWords = ['但是', '可是', '然而', '不过'];
    for (const word of transitionWords) {
      if (text.includes(word)) {
        const parts = text.split(word);
        if (parts.length === 2) {
          const secondPart = parts[1].trim();
          const secondEmotions = this.detectEmotionsInText(secondPart);
          if (secondEmotions.length > 0) {
            return secondEmotions[0];
          }
        }
      }
    }
    return primaryEmotion;
  }

  calculateIntensity(text, primaryEmotion, score) {
    let intensity = 5;
    
    const intensifiers = ['非常', '特别', '十分', '极其', '超级', '超', '很', '太'];
    const reducers = ['有点', '稍微', '些许', '略微', '一点点', '不太'];
    
    for (const word of intensifiers) {
      if (text.includes(word)) intensity += 1;
    }
    for (const word of reducers) {
      if (text.includes(word)) intensity -= 1;
    }
    
    if (score > 3) intensity += 1;
    else if (score < 0) intensity -= 1;
    
    intensity = Math.max(1, Math.min(10, intensity));
    return intensity;
  }

  generateRadarData(emotion, intensity) {
    const baseValues = {
      '开心': [90, 70, 80, 90, 85],
      '平静': [70, 90, 80, 75, 85],
      '悲伤': [30, 40, 60, 35, 50],
      '焦虑': [40, 30, 50, 60, 45],
      '愤怒': [35, 45, 30, 50, 40],
      '迷茫': [50, 40, 45, 55, 50],
      '委屈': [40, 50, 35, 45, 40],
      '自卑': [30, 35, 40, 30, 35]
    };
    
    const values = baseValues[emotion] || [50, 50, 50, 50, 50];
    const intensityFactor = intensity / 10;
    
    return values.map(value => Math.floor(value * intensityFactor));
  }

  detectCognitiveDistortions(text) {
    const distortions = [];
    const normalized = text.toLowerCase();
    
    const distortionPatterns = {
      '全或无思维': {
        patterns: ['总是', '永远', '从不', '完全', '绝对', '必须', '一定', '只有', '非此即彼', '要么要么'],
        description: '看待事物非黑即白，没有中间地带'
      },
      '灾难化思维': {
        patterns: ['完蛋了', '毁了', '崩溃', '无法承受', '世界末日', '彻底失败', '不可挽回', '没救了'],
        description: '夸大负面结果的可能性，将小问题视为灾难'
      },
      '读心术': {
        patterns: ['他一定', '她肯定', '他们觉得', '大家都', '肯定是', '一定是', '别人都'],
        description: '假设别人对自己有负面评价，没有实际证据'
      },
      '情感推理': {
        patterns: ['我感觉', '我觉得', '我认为', '我猜', '我感到', '我觉得自己', '我感觉是'],
        description: '基于情绪感觉做判断，而不是客观事实'
      },
      '应该陈述': {
        patterns: ['应该', '必须', '一定要', '不得不', '应该要', '必须要', '应该做', '必须做'],
        description: '使用强迫性语言，给自己或他人设定不合理的标准'
      },
      '心理过滤': {
        patterns: ['只看到', '只有', '唯一', '全部', '仅仅', '只是', '就是', '只有坏的'],
        description: '只关注负面细节，忽略积极方面'
      },
      '否定正面': {
        patterns: ['没用', '不算', '没什么', '不怎么样', '但是', '可是', '然而', '不过'],
        description: '拒绝正面经历，将其视为偶然或无意义'
      },
      '过度概括': {
        patterns: ['每次', '所有', '任何', '全部', '总是', '永远', '从来', '一贯'],
        description: '将单个负面事件视为永久模式'
      },
      '贴标签': {
        patterns: ['我是', '他是', '她是', '他们是', '失败者', '笨蛋', '没用', '无能'],
        description: '给自己或他人贴上固定的负面标签'
      },
      '个人化': {
        patterns: ['都是我的错', '怪我', '因为我', '我导致', '我应该负责', '我有罪'],
        description: '将负面事件过度归咎于自己'
      },
      '控制谬误': {
        patterns: ['我无法控制', '我无能为力', '我管不了', '我决定', '我控制', '我负责'],
        description: '要么认为自己完全无法控制，要么认为自己必须控制一切'
      },
      '公平谬误': {
        patterns: ['不公平', '不公正', '应该公平', '应该平等', '凭什么', '为什么'],
        description: '基于公平与否来判断事件，认为生活应该总是公平的'
      }
    };
    
    const detectedDistortions = [];
    
    for (const [distortion, info] of Object.entries(distortionPatterns)) {
      for (const pattern of info.patterns) {
        if (normalized.includes(pattern)) {
          detectedDistortions.push({
            type: distortion,
            description: info.description,
            example: pattern
          });
          break;
        }
      }
    }
    
    if (detectedDistortions.length > 0) {
      return detectedDistortions;
    } else {
      return [{ type: '未检测到明显的认知扭曲', description: '你的思维模式看起来比较平衡', example: '' }];
    }
  }

  enhanceResponse(response, text) {
    const recentEmotions = this.conversationHistory
      .slice(-3)
      .map(msg => this.analyze(msg).emotion);
    
    const emotionChanges = this.detectEmotionChanges(recentEmotions);
    
    if (emotionChanges) {
      response.emotionTrend = emotionChanges;
    }
    
    return response;
  }

  detectEmotionChanges(emotions) {
    if (emotions.length < 2) return null;
    
    const first = emotions[0];
    const last = emotions[emotions.length - 1];
    
    if (first !== last) {
      return `从${first}变为${last}`;
    }
    
    return `持续${first}`;
  }
}

export { EmotionAnalyzer, EMOTION_DATA, CBT_RESPONSES };