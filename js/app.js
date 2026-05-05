// 今日情绪镜 - 主应用入口

class EmotionMirrorApp {
  constructor(storage, analyzer, chartRenderer, ui) {
    this.storage = storage;
    this.analyzer = analyzer;
    this.chartRenderer = chartRenderer;
    this.ui = ui;
    this.records = [];
    this.goals = [];
    this.selectedTimeRange = '30d';
  }

  async init() {
    try {
      console.log('开始初始化今日情绪镜');
      
      await this.storage.init();
      console.log('存储初始化成功');
      
      await this.loadData();
      console.log('数据加载成功');
      
      this.bindEvents();
      console.log('事件绑定成功');
      
      this.renderCharts();
      console.log('图表渲染成功');
      
      await this.generateInitialGoals();
      console.log('初始目标生成成功');
      
      console.log('今日情绪镜初始化成功');
      this.ui.showReminder('初始化成功，开始使用今日情绪镜', 'success');
    } catch (error) {
      console.error('初始化失败:', error);
      this.ui.handleError(error, '应用初始化');
    }
  }

  async loadData() {
    try {
      this.records = await this.storage.getRecords();
      this.goals = await this.storage.getGoals();
      this.ui.showHistory(this.records);
      this.ui.showGoals(this.goals);
    } catch (error) {
      console.error('加载数据失败:', error);
      this.ui.handleError(error, '数据加载');
    }
  }

  bindEvents() {
    this.ui.bindEvents({
      analyzeContent: () => this.analyzeContent(),
      exportData: () => this.exportData(),
      importData: (file) => this.importData(file),
      zoomInChart: () => this.zoomInChart(),
      zoomOutChart: () => this.zoomOutChart(),
      resetChart: () => this.resetChart()
    });
  }

  async analyzeContent() {
    try {
      const content = this.ui.getInputValue();
      
      if (!content || content.trim().length === 0) {
        this.ui.showReminder('请输入您的情绪描述', 'warning');
        return;
      }

      this.ui.setButtonLoading(this.ui.elements.analyzeBtn, true);
      
      const result = await this.analyzer.analyze(content);
      result.text = content;
      
      await this.saveRecord(result);
      this.ui.showResult(result);
      
      await this.loadData();
      this.renderCharts();
      
      this.ui.clearInput();
      this.ui.setButtonLoading(this.ui.elements.analyzeBtn, false);
      
    } catch (error) {
      console.error('分析失败:', error);
      this.ui.setButtonLoading(this.ui.elements.analyzeBtn, false);
      this.ui.handleError(error, '情绪分析');
    }
  }

  async saveRecord(result) {
    const record = {
      id: Date.now().toString(),
      text: result.text || '',
      emotion: result.emotion,
      intensity: result.intensity,
      timestamp: new Date().toISOString(),
      analysis: result
    };
    await this.storage.saveRecord(record);
  }

  async exportData() {
    try {
      const data = await this.storage.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `emotion-mirror-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.ui.showReminder('数据导出成功', 'success');
    } catch (error) {
      console.error('导出失败:', error);
      this.ui.handleError(error, '数据导出');
    }
  }

  async importData(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await this.storage.importData(data);
      await this.loadData();
      this.renderCharts();
      this.ui.showReminder('数据导入成功', 'success');
    } catch (error) {
      console.error('导入失败:', error);
      this.ui.handleError(error, '数据导入');
    }
  }

  renderCharts() {
    try {
      if (document.getElementById('radarChart')) {
        this.chartRenderer.renderRadarChart('radarChart', this.getChartData());
      }
      if (document.getElementById('trendChart')) {
        this.chartRenderer.renderTrendChart('trendChart', this.records, this.selectedTimeRange);
      }
    } catch (error) {
      console.error('渲染图表失败:', error);
      this.ui.handleError(error, '图表渲染');
    }
  }

  getChartData() {
    const emotionCounts = {};
    this.records.forEach(record => {
      emotionCounts[record.emotion] = (emotionCounts[record.emotion] || 0) + 1;
    });
    return Object.keys(emotionCounts).map(key => ({
      emotion: key,
      count: emotionCounts[key]
    }));
  }

  async generateInitialGoals() {
    if (this.goals.length === 0) {
      const defaultGoals = [
        { id: '1', title: '保持积极心态', targetEmotion: '开心', targetDays: 20, createdAt: Date.now() },
        { id: '2', title: '减少焦虑情绪', targetEmotion: '平静', targetDays: 15, createdAt: Date.now() }
      ];
      for (const goal of defaultGoals) {
        await this.storage.saveGoal(goal);
      }
      this.goals = defaultGoals;
    }
  }

  zoomInChart() {
    this.ui.showReminder('图表放大功能开发中', 'info');
  }

  zoomOutChart() {
    this.ui.showReminder('图表缩小功能开发中', 'info');
  }

  resetChart() {
    this.renderCharts();
    this.ui.showReminder('图表已重置', 'success');
  }
}

// 单例初始化 - 使用双重检查锁定模式确保只初始化一次
if (typeof window !== 'undefined') {
  if (window.emotionMirrorAppInstance) {
    console.warn('今日情绪镜已初始化，跳过重复初始化');
  } else {
    window.emotionMirrorAppInstance = {}; // 立即占位，防止其他脚本实例化
    
    window.addEventListener('DOMContentLoaded', async () => {
    try {
      const [storageModule, emotionModule, chartsModule, uiModule] = await Promise.all([
        import('./storage.js'),
        import('./emotion.js'),
        import('./charts.js'),
        import('./ui.js')
      ]);

      const IndexedDBManager = storageModule.default;
      const { EmotionAnalyzer, EMOTION_DATA, CBT_RESPONSES } = emotionModule;
      const ChartRenderer = chartsModule.default;
      const UIManager = uiModule.default;

      window.EMOTION_DATA = EMOTION_DATA;
      window.CBT_RESPONSES = CBT_RESPONSES;

      const storage = new IndexedDBManager();
      const analyzer = new EmotionAnalyzer();
      const chartRenderer = new ChartRenderer();
      const ui = new UIManager();
      ui.init();

      window.emotionMirrorAppInstance = new EmotionMirrorApp(storage, analyzer, chartRenderer, ui);
      await window.emotionMirrorAppInstance.init();
    } catch (error) {
      console.error('模块加载失败:', error);
      const errorDiv = document.createElement('div');
      errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #E74C3C;
        color: white;
        padding: 15px;
        border-radius: 8px;
        z-index: 9999;
        font-family: Arial, sans-serif;
      `;
      errorDiv.textContent = '应用加载失败，请刷新页面重试';
      document.body.appendChild(errorDiv);
      setTimeout(() => {
        errorDiv.remove();
      }, 5000);
    }
  });
  }
}