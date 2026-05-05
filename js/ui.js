class UIManager {
  constructor() {
    this.elements = {};
    this.eventsBound = false;
    this.updateCharCountDebounced = this.debounce((count) => this.updateCharCountInternal(count), 10);
  }

  init() {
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
      chartSection: document.getElementById('chartSection'),
      trendChartSection: document.getElementById('trendChartSection'),
      historySection: document.getElementById('historySection'),
      historyHeader: document.getElementById('historyHeader'),
      historyToggle: document.getElementById('historyToggle'),
      historyList: document.getElementById('historyList'),
      goalList: document.getElementById('goalList'),
      goalProgress: document.getElementById('goalProgress'),
      exportBtn: document.getElementById('exportBtn'),
      importBtn: document.getElementById('importBtn'),
      importFile: document.getElementById('importFile'),
      analysisSection: document.getElementById('analysisSection'),
      closeAnalysisBtn: document.getElementById('closeAnalysisBtn'),
      showAnalysisBtn: document.getElementById('showAnalysisBtn'),
      calendarSection: document.getElementById('calendarSection'),
      closeCalendarBtn: document.getElementById('closeCalendarBtn'),
      calendarBtn: document.getElementById('calendarBtn'),
      analysisMode: document.getElementById('analysisMode'),
      zoomInBtn: document.getElementById('zoomInBtn'),
      zoomOutBtn: document.getElementById('zoomOutBtn'),
      resetBtn: document.getElementById('resetBtn')
    };
    
    console.log('UIManager elements:', {
      emotionInput: !!this.elements.emotionInput,
      charCount: !!this.elements.charCount,
      analyzeBtn: !!this.elements.analyzeBtn,
      exportBtn: !!this.elements.exportBtn,
      importBtn: !!this.elements.importBtn
    });
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  bindEvents(callbacks) {
    // 防止重复绑定事件
    if (this.eventsBound) {
      console.warn('UIManager.bindEvents: 事件已绑定，跳过重复绑定');
      return;
    }
    this.eventsBound = true;
    
    // 确保所有回调函数存在
    const safeCallbacks = {
      analyzeContent: callbacks.analyzeContent || (() => console.log('analyzeContent not provided')),
      exportData: callbacks.exportData || (() => console.log('exportData not provided')),
      importData: callbacks.importData || (() => console.log('importData not provided')),
      zoomInChart: callbacks.zoomInChart || (() => console.log('zoomInChart not provided')),
      zoomOutChart: callbacks.zoomOutChart || (() => console.log('zoomOutChart not provided')),
      resetChart: callbacks.resetChart || (() => console.log('resetChart not provided'))
    };

    if (this.elements.emotionInput) {
      const self = this;
      const updateCount = () => {
        const length = self.elements.emotionInput.value.length;
        console.log('Input event triggered, length:', length);
        self.updateCharCountDebounced(length);
      };
      
      this.elements.emotionInput.addEventListener('input', updateCount);
      this.elements.emotionInput.addEventListener('change', updateCount);
      this.elements.emotionInput.addEventListener('keyup', updateCount);
      this.elements.emotionInput.addEventListener('paste', updateCount);
      this.elements.emotionInput.addEventListener('cut', updateCount);
      this.elements.emotionInput.addEventListener('compositionstart', updateCount);
      this.elements.emotionInput.addEventListener('compositionend', updateCount);
      this.elements.emotionInput.addEventListener('dragend', updateCount);
      
      setTimeout(() => {
        const length = this.elements.emotionInput.value.length;
        console.log('Initial char count:', length);
        this.updateCharCountInternal(length);
      }, 50);
    }

    if (this.elements.analyzeBtn) {
      this.elements.analyzeBtn.addEventListener('click', safeCallbacks.analyzeContent);
      console.log('Analyze button event bound');
    } else {
      console.warn('analyzeBtn element not found');
    }

    if (this.elements.exportBtn) {
      this.elements.exportBtn.addEventListener('click', safeCallbacks.exportData);
      console.log('Export button event bound');
    } else {
      console.warn('exportBtn element not found');
    }

    if (this.elements.importBtn) {
      this.elements.importBtn.addEventListener('click', () => {
        if (this.elements.importFile) {
          this.elements.importFile.click();
        } else {
          console.warn('importFile element not found');
        }
      });
      console.log('Import button event bound');
    } else {
      console.warn('importBtn element not found');
    }

    if (this.elements.importFile) {
      this.elements.importFile.addEventListener('change', (e) => {
        safeCallbacks.importData(e.target.files[0]);
      });
      console.log('Import file change event bound');
    } else {
      console.warn('importFile element not found');
    }

    if (this.elements.historyHeader) {
      this.elements.historyHeader.addEventListener('click', () => {
        this.toggleHistory();
      });
    } else {
      console.warn('historyHeader element not found');
    }

    if (this.elements.showAnalysisBtn) {
      this.elements.showAnalysisBtn.addEventListener('click', () => {
        this.toggleAnalysisSection(true);
      });
    } else {
      console.warn('showAnalysisBtn element not found');
    }

    if (this.elements.closeAnalysisBtn) {
      this.elements.closeAnalysisBtn.addEventListener('click', () => {
        this.toggleAnalysisSection(false);
      });
    } else {
      console.warn('closeAnalysisBtn element not found');
    }

    if (this.elements.calendarBtn) {
      this.elements.calendarBtn.addEventListener('click', () => {
        this.toggleCalendar(true);
      });
    } else {
      console.warn('calendarBtn element not found');
    }

    if (this.elements.closeCalendarBtn) {
      this.elements.closeCalendarBtn.addEventListener('click', () => {
        this.toggleCalendar(false);
      });
    } else {
      console.warn('closeCalendarBtn element not found');
    }

    if (this.elements.zoomInBtn) {
      this.elements.zoomInBtn.addEventListener('click', safeCallbacks.zoomInChart);
    } else {
      console.warn('zoomInBtn element not found');
    }

    if (this.elements.zoomOutBtn) {
      this.elements.zoomOutBtn.addEventListener('click', safeCallbacks.zoomOutChart);
    } else {
      console.warn('zoomOutBtn element not found');
    }

    if (this.elements.resetBtn) {
      this.elements.resetBtn.addEventListener('click', safeCallbacks.resetChart);
    } else {
      console.warn('resetBtn element not found');
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        safeCallbacks.analyzeContent();
      }
    });

    // 为所有按钮添加反馈效果
    this.addAllButtonsFeedback();
    console.log('All events bound');
  }

  updateCharCount(count) {
    this.updateCharCountInternal(count);
  }

  updateCharCountInternal(count) {
    if (!this.elements.charCount) {
      console.warn('charCount element not found');
      return;
    }
    
    console.log('updateCharCountInternal called with count:', count);
    this.elements.charCount.textContent = `${count} / 2000`;
    console.log('After setting textContent:', this.elements.charCount.textContent);
    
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

  showResult(result) {
    if (!this.elements.resultSection) {
      console.warn('resultSection element not found');
      return;
    }
    
    console.log('Showing result:', result);
    
    // 确保所有必要的元素存在
    const requiredElements = [
      'emotionIcon', 'emotionName', 'intensityFill', 'intensityText',
      'analysisContent', 'cognitiveContent', 'distortionContent', 'actionContent',
      'chartSection', 'trendChartSection'
    ];
    
    for (const elementName of requiredElements) {
      if (!this.elements[elementName]) {
        console.warn(`${elementName} element not found`);
      }
    }
    
    // 显示结果部分
    this.elements.resultSection.classList.add('show');
    if (this.elements.chartSection) {
      this.elements.chartSection.classList.add('show');
    }
    if (this.elements.trendChartSection) {
      this.elements.trendChartSection.classList.add('show');
    }
    
    // 处理情绪数据
    const emotionData = window.EMOTION_DATA[result.emotion];
    if (emotionData && this.elements.emotionIcon) {
      this.elements.emotionIcon.textContent = emotionData.emoji;
      this.elements.emotionIcon.className = `emotion-icon ${emotionData.class}`;
      this.elements.emotionIcon.classList.add('animate');
      setTimeout(() => {
        if (this.elements.emotionIcon) {
          this.elements.emotionIcon.classList.remove('animate');
        }
      }, 1000);
    } else if (this.elements.emotionIcon) {
      // 默认情绪图标
      this.elements.emotionIcon.textContent = '😊';
      this.elements.emotionIcon.className = 'emotion-icon emotion-happy';
    }
    
    // 显示情绪名称和强度
    if (this.elements.emotionName) {
      this.elements.emotionName.textContent = result.emotionName || result.emotion || '未知';
    }
    
    if (this.elements.intensityFill && this.elements.intensityText) {
      const intensity = result.intensity || 5;
      this.elements.intensityFill.style.width = `${(intensity / 10) * 100}%`;
      this.elements.intensityFill.className = `intensity-fill ${emotionData?.class || 'emotion-happy'}`;
      this.elements.intensityText.textContent = `强度 ${intensity}/10`;
    }
    
    // 显示分析内容
    if (this.elements.analysisContent) {
      this.elements.analysisContent.textContent = result.analysis || '分析结果将显示在这里';
    }
    
    if (this.elements.cognitiveContent) {
      this.elements.cognitiveContent.textContent = result.cognitive || '认知模式分析将显示在这里';
    }
    
    // 显示认知扭曲
    if (this.elements.distortionContent) {
      if (result.distortions && result.distortions.length > 0) {
        if (result.distortions[0].type) {
          // 新格式：包含详细信息的对象数组
          let distortionHTML = '';
          result.distortions.forEach(distortion => {
            distortionHTML += `
              <div style="margin-bottom: 8px; padding: 8px; background: #F0F8FF; border-left: 4px solid var(--primary); border-radius: 4px;">
                <strong>${distortion.type || '认知扭曲'}</strong>
                <p style="margin: 4px 0; font-size: 14px; color: var(--text-light);">${distortion.description || '无描述'}</p>
                ${distortion.example ? `<small style="color: var(--text-light);">示例: ${distortion.example}</small>` : ''}
              </div>
            `;
          });
          this.elements.distortionContent.innerHTML = distortionHTML;
        } else {
          // 旧格式：简单字符串数组
          this.elements.distortionContent.textContent = result.distortions.join('、');
        }
      } else {
        this.elements.distortionContent.textContent = '未检测到明显的认知扭曲';
      }
    }
    
    if (this.elements.actionContent) {
      this.elements.actionContent.textContent = result.action || '建议将显示在这里';
    }
    
    console.log('Result shown successfully');
  }

  showHistory(records) {
    if (!this.elements.historyList) return;
    
    this.elements.historyList.innerHTML = '';
    
    if (records.length === 0) {
      const emptyElement = document.createElement('div');
      emptyElement.className = 'empty-history';
      emptyElement.innerHTML = '<div class="icon">📝</div><p>还没有历史记录</p>';
      this.elements.historyList.appendChild(emptyElement);
      return;
    }
    
    records.forEach(record => {
      const historyItem = document.createElement('div');
      historyItem.className = 'history-item';
      
      const emotionData = window.EMOTION_DATA[record.emotion];
      const emotionEmoji = emotionData ? emotionData.emoji : '😐';
      
      const date = new Date(record.timestamp);
      const timeString = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
      
      historyItem.innerHTML = `
        <div class="history-meta">
          <div class="history-emotion">
            <span>${emotionEmoji}</span>
            <span>${record.emotion}</span>
          </div>
          <div class="history-time">${timeString}</div>
        </div>
        <div class="history-preview">${record.text.substring(0, 50)}${record.text.length > 50 ? '...' : ''}</div>
      `;
      
      historyItem.addEventListener('click', () => {
        this.showRecordDetail(record);
      });
      
      this.elements.historyList.appendChild(historyItem);
    });
  }

  showRecordDetail(record) {
    alert(`时间：${new Date(record.timestamp).toLocaleString()}\n情绪：${record.emotion}\n强度：${record.intensity}/10\n\n内容：${record.text}`);
  }

  showGoals(goals) {
    if (!this.elements.goalList) return;
    
    this.elements.goalList.innerHTML = '';
    
    if (goals.length === 0) {
      const emptyElement = document.createElement('div');
      emptyElement.style.textAlign = 'center';
      emptyElement.style.padding = '20px';
      emptyElement.style.color = 'var(--text-light)';
      emptyElement.textContent = '暂无情绪改善目标';
      this.elements.goalList.appendChild(emptyElement);
      this.elements.goalProgress.textContent = '完成进度: 0/0';
      return;
    }
    
    const completedCount = goals.filter(goal => goal.completed).length;
    this.elements.goalProgress.textContent = `完成进度: ${completedCount}/${goals.length}`;
    
    goals.forEach(goal => {
      const goalItem = document.createElement('div');
      goalItem.className = 'goal-item';
      
      goalItem.innerHTML = `
        <input type="checkbox" class="goal-checkbox" ${goal.completed ? 'checked' : ''} data-id="${goal.id}">
        <div class="goal-text">${goal.text}</div>
        <div class="goal-actions">
          <button class="btn-small danger delete-goal" data-id="${goal.id}">删除</button>
        </div>
      `;
      
      const checkbox = goalItem.querySelector('.goal-checkbox');
      checkbox.addEventListener('change', (e) => {
        const goalId = e.target.dataset.id;
        const completed = e.target.checked;
        window.app.updateGoal(goalId, completed);
      });
      
      const deleteBtn = goalItem.querySelector('.delete-goal');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const goalId = e.target.dataset.id;
        window.app.deleteGoal(goalId);
      });
      
      this.elements.goalList.appendChild(goalItem);
    });
  }

  toggleHistory() {
    if (!this.elements.historyList || !this.elements.historyToggle) return;
    
    this.elements.historyList.classList.toggle('show');
    this.elements.historyToggle.classList.toggle('expanded');
  }

  toggleAnalysisSection(show) {
    if (!this.elements.analysisSection) return;
    
    if (show) {
      this.elements.analysisSection.style.display = 'block';
    } else {
      this.elements.analysisSection.style.display = 'none';
    }
  }

  toggleCalendar(show) {
    if (!this.elements.calendarSection) return;
    
    if (show) {
      this.elements.calendarSection.classList.add('show');
      this.renderCalendar();
    } else {
      this.elements.calendarSection.classList.remove('show');
    }
  }

  renderCalendar() {
    const calendarGrid = document.getElementById('calendarGrid');
    const currentMonthEl = document.getElementById('currentMonth');
    const selectionRangeEl = document.getElementById('selectionRange');
    
    if (!calendarGrid || !currentMonthEl) return;
    
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    currentMonthEl.textContent = `${currentYear}年${currentMonth + 1}月`;
    
    // 清空日历网格
    calendarGrid.innerHTML = '';
    
    // 生成星期标题
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    weekdays.forEach(day => {
      const dayEl = document.createElement('div');
      dayEl.className = 'calendar-weekday';
      dayEl.textContent = day;
      calendarGrid.appendChild(dayEl);
    });
    
    // 生成日期
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    for (let i = 0; i < 42; i++) { // 6行7列
      const dateEl = document.createElement('div');
      dateEl.className = 'calendar-day';
      
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + i);
      
      dateEl.textContent = currentDate.getDate();
      
      // 标记今天
      if (currentDate.toDateString() === today.toDateString()) {
        dateEl.classList.add('today');
      }
      
      // 标记其他月份的日期
      if (currentDate.getMonth() !== currentMonth) {
        dateEl.classList.add('other-month');
      }
      
      dateEl.addEventListener('click', () => {
        this.selectDate(currentDate);
      });
      
      calendarGrid.appendChild(dateEl);
    }
    
    // 绑定日历导航按钮
    const prevMonthBtn = document.getElementById('prevMonthBtn');
    const nextMonthBtn = document.getElementById('nextMonthBtn');
    const resetSelectionBtn = document.getElementById('resetSelectionBtn');
    const applySelectionBtn = document.getElementById('applySelectionBtn');
    
    if (prevMonthBtn) {
      prevMonthBtn.addEventListener('click', () => this.changeMonth(-1));
    }
    
    if (nextMonthBtn) {
      nextMonthBtn.addEventListener('click', () => this.changeMonth(1));
    }
    
    if (resetSelectionBtn) {
      resetSelectionBtn.addEventListener('click', () => this.resetSelection());
    }
    
    if (applySelectionBtn) {
      applySelectionBtn.addEventListener('click', () => this.applySelection());
    }
  }

  changeMonth(direction) {
    // 简化实现，实际项目中需要更复杂的月份管理
    this.renderCalendar();
  }

  selectDate(date) {
    const selectionRangeEl = document.getElementById('selectionRange');
    if (selectionRangeEl) {
      selectionRangeEl.textContent = `已选择: ${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    }
  }

  resetSelection() {
    const selectionRangeEl = document.getElementById('selectionRange');
    if (selectionRangeEl) {
      selectionRangeEl.textContent = '请选择日期范围';
    }
  }

  applySelection() {
    // 应用选择的日期范围
    this.toggleCalendar(false);
    this.showReminder('日期选择已应用', 'success');
  }

  showReminder(message, type = 'success') {
    const reminder = document.createElement('div');
    reminder.className = `reminder ${type}`;
    reminder.textContent = message;
    
    document.body.appendChild(reminder);
    
    setTimeout(() => {
      reminder.style.animation = 'slideIn 0.3s ease-out reverse';
      setTimeout(() => {
        document.body.removeChild(reminder);
      }, 300);
    }, 3000);
  }

  // 错误处理系统
  handleError(error, context = '未知操作') {
    console.error(`${context}错误:`, error);
    
    // 记录错误日志
    this.logError(error, context);
    
    // 分类错误类型
    const errorType = this.classifyError(error);
    
    // 显示用户友好的错误提示
    const errorMessage = this.getErrorMessage(error, errorType, context);
    this.showReminder(errorMessage, 'error');
    
    // 提供解决方案建议
    const solution = this.getErrorSolution(errorType);
    if (solution) {
      setTimeout(() => {
        this.showReminder(`建议：${solution}`, 'warning');
      }, 3500);
    }
    
    // 上报错误
    this.reportError(error, errorType, context);
  }

  // 分类错误类型
  classifyError(error) {
    if (error.code === 'NETWORK_ERROR') {
      return 'network';
    } else if (error.code === 'VALIDATION_ERROR') {
      return 'validation';
    } else if (error.code === 'PERMISSION_ERROR') {
      return 'permission';
    } else if (error.code === 'RESOURCE_ERROR') {
      return 'resource';
    } else if (error.message && error.message.includes('网络')) {
      return 'network';
    } else if (error.message && error.message.includes('验证')) {
      return 'validation';
    } else if (error.message && error.message.includes('权限')) {
      return 'permission';
    } else if (error.message && error.message.includes('资源')) {
      return 'resource';
    } else {
      return 'unknown';
    }
  }

  // 获取错误提示信息
  getErrorMessage(error, errorType, context) {
    const errorMessages = {
      network: '网络连接失败，请检查网络设置后重试',
      validation: '输入数据无效，请检查后重新输入',
      permission: '权限不足，无法执行此操作',
      resource: '资源加载失败，请刷新页面重试',
      unknown: '操作失败，请稍后重试'
    };
    
    return errorMessages[errorType] || errorMessages.unknown;
  }

  // 获取错误解决方案
  getErrorSolution(errorType) {
    const solutions = {
      network: '检查网络连接，确保设备已连接到互联网',
      validation: '仔细检查输入内容，确保符合要求格式',
      permission: '请确保您有权限执行此操作',
      resource: '刷新页面或稍后再试，可能是临时问题',
      unknown: '尝试刷新页面或清除浏览器缓存'
    };
    
    return solutions[errorType];
  }

  // 记录错误日志
  logError(error, context) {
    const errorLog = {
      timestamp: new Date().toISOString(),
      context: context,
      error: {
        message: error.message || '未知错误',
        stack: error.stack || '无堆栈信息',
        code: error.code || 'UNKNOWN'
      },
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    // 存储到本地存储
    try {
      const errorLogs = JSON.parse(localStorage.getItem('errorLogs') || '[]');
      errorLogs.push(errorLog);
      // 只保留最近50条错误日志
      if (errorLogs.length > 50) {
        errorLogs.splice(0, errorLogs.length - 50);
      }
      localStorage.setItem('errorLogs', JSON.stringify(errorLogs));
    } catch (e) {
      console.error('存储错误日志失败:', e);
    }
  }

  // 上报错误
  reportError(error, errorType, context) {
    // 这里可以实现错误上报到服务器的逻辑
    // 例如发送API请求到错误监控服务
    console.log('上报错误:', {
      errorType,
      context,
      message: error.message
    });
    
    // 模拟错误上报
    setTimeout(() => {
      console.log('错误上报成功');
    }, 1000);
  }

  // 显示错误详情
  showErrorDetails() {
    try {
      const errorLogs = JSON.parse(localStorage.getItem('errorLogs') || '[]');
      if (errorLogs.length === 0) {
        this.showReminder('暂无错误日志', 'info');
        return;
      }
      
      const recentErrors = errorLogs.slice(-5); // 只显示最近5条
      let errorDetails = '最近错误日志:\n\n';
      recentErrors.forEach((log, index) => {
        errorDetails += `${index + 1}. ${log.context}: ${log.error.message}\n`;
        errorDetails += `   时间: ${new Date(log.timestamp).toLocaleString()}\n\n`;
      });
      
      alert(errorDetails);
    } catch (e) {
      console.error('显示错误详情失败:', e);
      this.showReminder('获取错误日志失败', 'error');
    }
  }

  // 清除错误日志
  clearErrorLogs() {
    try {
      localStorage.removeItem('errorLogs');
      this.showReminder('错误日志已清除', 'success');
    } catch (e) {
      console.error('清除错误日志失败:', e);
      this.showReminder('清除错误日志失败', 'error');
    }
  }

  setButtonLoading(button, loading) {
    if (!button) return;
    
    if (loading) {
      button.disabled = true;
      button.classList.add('loading');
      // 添加加载动画效果
      const originalText = button.textContent;
      button.setAttribute('data-original-text', originalText);
      button.textContent = '分析中...';
    } else {
      button.disabled = false;
      button.classList.remove('loading');
      // 恢复原始文本
      const originalText = button.getAttribute('data-original-text');
      if (originalText) {
        button.textContent = originalText;
      } else {
        button.textContent = '开始分析';
      }
    }
  }

  // 为按钮添加点击反馈效果
  addButtonFeedback(button) {
    if (!button) return;
    
    button.addEventListener('click', function() {
      this.classList.add('clicked');
      setTimeout(() => {
        this.classList.remove('clicked');
      }, 200);
    });
  }

  // 为所有按钮添加反馈效果
  addAllButtonsFeedback() {
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
      this.addButtonFeedback(button);
    });
  }

  // 显示操作成功动画
  showSuccessAnimation(element) {
    if (!element) return;
    
    element.classList.add('success-animation');
    setTimeout(() => {
      element.classList.remove('success-animation');
    }, 1000);
  }

  // 显示加载动画
  showLoadingAnimation(element) {
    if (!element) return;
    
    element.classList.add('loading-animation');
    return () => {
      element.classList.remove('loading-animation');
    };
  }

  getInputValue() {
    const value = this.elements.emotionInput ? this.elements.emotionInput.value.trim() : '';
    // 基本输入验证和清理
    const cleanedValue = this.cleanInput(value);
    return cleanedValue;
  }

  cleanInput(input) {
    // 移除潜在的恶意字符
    return input
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<iframe[^>]*>.*?<\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .trim();
  }

  validateInput(input) {
    if (!input || input.length === 0) {
      return { valid: false, message: '输入不能为空' };
    }
    if (input.length > 2000) {
      return { valid: false, message: '输入不能超过2000字' };
    }
    return { valid: true, message: '' };
  }

  clearInput() {
    if (this.elements.emotionInput) {
      this.elements.emotionInput.value = '';
      this.updateCharCount(0);
    }
  }

  getAnalysisMode() {
    return this.elements.analysisMode ? this.elements.analysisMode.value : 'local';
  }
}

export default UIManager;