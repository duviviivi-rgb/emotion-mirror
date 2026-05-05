class ChartRenderer {
  constructor() {
    this.charts = {};
    this.dataCache = {}; // 数据缓存
    this.lastRenderTime = {}; // 上次渲染时间
    this.renderQueue = {}; // 渲染队列
    this.debounceTimers = {}; // 防抖计时器
    
    // 性能监控
    this.performanceMetrics = {
      totalRenders: 0,
      renderTimes: [],
      cacheHits: 0,
      cacheMisses: 0
    };
  }

  renderRadarChart(canvasId, data) {
    const startTime = performance.now();
    const cacheKey = `${canvasId}-${JSON.stringify(data)}`;
    
    // 检查缓存
    if (this.dataCache[cacheKey]) {
      this.performanceMetrics.cacheHits++;
      return;
    }
    
    this.performanceMetrics.cacheMisses++;
    
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;
    
    // 防抖处理
    if (this.debounceTimers[canvasId]) {
      clearTimeout(this.debounceTimers[canvasId]);
    }
    
    this.debounceTimers[canvasId] = setTimeout(() => {
      if (this.charts[canvasId]) {
        this.charts[canvasId].destroy();
      }
      
      this.charts[canvasId] = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: ['情绪识别', '认知分析', '行动建议', '情绪调节', '自我觉察'],
          datasets: [{
            label: 'CBT 分析维度',
            data: data,
            backgroundColor: 'rgba(0, 139, 139, 0.2)',
            borderColor: 'rgba(0, 139, 139, 1)',
            borderWidth: 2,
            pointBackgroundColor: 'rgba(0, 139, 139, 1)',
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: 'rgba(0, 139, 139, 1)'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: {
            duration: 300, // 减少动画时间
            easing: 'easeOutQuart'
          },
          scales: {
            r: {
              beginAtZero: true,
              max: 100,
              ticks: {
                stepSize: 20
              }
            }
          },
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              callbacks: {
                label: function(context) {
                  return `${context.label}: ${context.raw}分`;
                }
              }
            }
          }
        }
      });
      
      // 更新缓存和性能指标
      this.dataCache[cacheKey] = true;
      this.performanceMetrics.totalRenders++;
      const renderTime = performance.now() - startTime;
      this.performanceMetrics.renderTimes.push(renderTime);
      
      // 清理旧缓存，只保留最近50条
      if (Object.keys(this.dataCache).length > 50) {
        const keys = Object.keys(this.dataCache);
        keys.slice(0, keys.length - 50).forEach(key => delete this.dataCache[key]);
      }
    }, 50); // 50ms防抖
  }

  renderTrendChart(canvasId, records, timeRange = '30d') {
    const startTime = performance.now();
    const cacheKey = `${canvasId}-${timeRange}-${records.length}`;
    
    // 检查缓存
    if (this.dataCache[cacheKey]) {
      this.performanceMetrics.cacheHits++;
      return;
    }
    
    this.performanceMetrics.cacheMisses++;
    
    const ctx = document.getElementById(canvasId)?.getContext('2d');
    if (!ctx) return;
    
    // 防抖处理
    if (this.debounceTimers[canvasId]) {
      clearTimeout(this.debounceTimers[canvasId]);
    }
    
    this.debounceTimers[canvasId] = setTimeout(() => {
      if (this.charts[canvasId]) {
        this.charts[canvasId].destroy();
      }
      
      const filteredRecords = this.filterRecordsByTimeRange(records, timeRange);
      const sortedRecords = filteredRecords.sort((a, b) => 
        new Date(a.timestamp) - new Date(b.timestamp)
      );
      
      // 性能优化：大数据集采样
      let displayRecords = sortedRecords;
      if (sortedRecords.length > 100) {
        const step = Math.ceil(sortedRecords.length / 100);
        displayRecords = sortedRecords.filter((_, index) => index % step === 0);
      }
      
      const labels = displayRecords.map(record => {
        const date = new Date(record.timestamp);
        return `${date.getMonth() + 1}/${date.getDate()}`;
      });
      
      const emotionIntensities = displayRecords.map(record => record.intensity);
      
      const targetIntensities = displayRecords.map(record => {
        const emotion = record.emotion;
        if (['开心', '平静', '感恩'].includes(emotion)) {
          return 8;
        } else if (['悲伤', '焦虑', '愤怒'].includes(emotion)) {
          return 3;
        } else {
          return 5;
        }
      });
      
      this.charts[canvasId] = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: '实际情绪强度',
            data: emotionIntensities,
            borderColor: 'rgba(0, 139, 139, 1)',
            backgroundColor: 'rgba(0, 139, 139, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 2, // 减少点大小
            pointHoverRadius: 4
          }, {
            label: '目标情绪强度',
            data: targetIntensities,
            borderColor: 'rgba(255, 140, 105, 1)',
            borderDash: [5, 5],
            backgroundColor: 'rgba(255, 140, 105, 0.1)',
            tension: 0.4,
            fill: true,
            pointRadius: 0 // 目标线不显示点
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: {
            duration: 300, // 减少动画时间
            easing: 'easeOutQuart'
          },
          interaction: {
            mode: 'index',
            intersect: false
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 10,
              ticks: {
                stepSize: 1
              }
            }
          },
          plugins: {
            legend: {
              position: 'top',
            },
            tooltip: {
              mode: 'index',
              intersect: false,
              callbacks: {
                label: function(context) {
                  const record = displayRecords[context.dataIndex];
                  return [`${context.dataset.label}: ${context.raw}`, `情绪: ${record.emotion}`];
                }
              }
            }
          }
        }
      });
      
      // 更新缓存和性能指标
      this.dataCache[cacheKey] = true;
      this.performanceMetrics.totalRenders++;
      const renderTime = performance.now() - startTime;
      this.performanceMetrics.renderTimes.push(renderTime);
      
      // 清理旧缓存
      if (Object.keys(this.dataCache).length > 50) {
        const keys = Object.keys(this.dataCache);
        keys.slice(0, keys.length - 50).forEach(key => delete this.dataCache[key]);
      }
    }, 100); // 100ms防抖
  }

  renderComparisonChart(canvasId, completedGoals, uncompletedGoals) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }
    
    this.charts[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['完成目标', '未完成目标'],
        datasets: [{
          label: '平均情绪强度',
          data: [completedGoals, uncompletedGoals],
          backgroundColor: ['rgba(39, 174, 96, 0.6)', 'rgba(231, 76, 60, 0.6)'],
          borderColor: ['rgba(39, 174, 96, 1)', 'rgba(231, 76, 60, 1)'],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 10,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }

  renderImpactChart(canvasId, impactData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }
    
    this.charts[canvasId] = new Chart(ctx, {
      type: 'polarArea',
      data: {
        labels: Object.keys(impactData),
        datasets: [{
          data: Object.values(impactData),
          backgroundColor: [
            'rgba(0, 139, 139, 0.6)',
            'rgba(255, 140, 105, 0.6)',
            'rgba(255, 215, 0, 0.6)',
            'rgba(46, 204, 113, 0.6)',
            'rgba(155, 89, 182, 0.6)'
          ],
          borderColor: [
            'rgba(0, 139, 139, 1)',
            'rgba(255, 140, 105, 1)',
            'rgba(255, 215, 0, 1)',
            'rgba(46, 204, 113, 1)',
            'rgba(155, 89, 182, 1)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.label}: ${context.raw}`;
              }
            }
          }
        },
        animation: {
          animateScale: true,
          animateRotate: true
        }
      }
    });
  }

  renderEmotionDistributionChart(canvasId, records) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }
    
    // 统计情绪分布
    const emotionCounts = {};
    records.forEach(record => {
      emotionCounts[record.emotion] = (emotionCounts[record.emotion] || 0) + 1;
    });
    
    const labels = Object.keys(emotionCounts);
    const data = Object.values(emotionCounts);
    
    // 情绪颜色映射
    const emotionColors = {
      '开心': 'rgba(46, 204, 113, 0.7)',
      '平静': 'rgba(52, 152, 219, 0.7)',
      '悲伤': 'rgba(155, 89, 182, 0.7)',
      '焦虑': 'rgba(243, 156, 18, 0.7)',
      '愤怒': 'rgba(231, 76, 60, 0.7)',
      '迷茫': 'rgba(149, 165, 166, 0.7)',
      '委屈': 'rgba(233, 30, 99, 0.7)',
      '自卑': 'rgba(123, 104, 238, 0.7)',
      '感恩': 'rgba(139, 195, 74, 0.7)',
      '嫉妒': 'rgba(255, 193, 7, 0.7)',
      '孤独': 'rgba(96, 125, 139, 0.7)',
      '内疚': 'rgba(103, 58, 183, 0.7)'
    };
    
    const backgroundColors = labels.map(emotion => emotionColors[emotion] || 'rgba(150, 150, 150, 0.7)');
    const borderColors = labels.map(emotion => emotionColors[emotion]?.replace('0.7', '1') || 'rgba(150, 150, 150, 1)');
    
    this.charts[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: backgroundColors,
          borderColor: borderColors,
          borderWidth: 2,
          hoverOffset: 15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              font: {
                size: 12
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const percentage = Math.round((context.raw / total) * 100);
                return `${context.label}: ${context.raw} (${percentage}%)`;
              }
            }
          }
        },
        animation: {
          animateScale: true,
          animateRotate: true
        }
      }
    });
  }

  renderIntensityHeatmap(canvasId, records) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }
    
    // 按日期分组情绪强度
    const dailyIntensity = {};
    records.forEach(record => {
      const date = new Date(record.timestamp).toLocaleDateString();
      if (!dailyIntensity[date]) {
        dailyIntensity[date] = [];
      }
      dailyIntensity[date].push(record.intensity);
    });
    
    // 计算每日平均强度
    const dates = Object.keys(dailyIntensity).sort();
    const avgIntensities = dates.map(date => {
      const intensities = dailyIntensity[date];
      return intensities.reduce((sum, val) => sum + val, 0) / intensities.length;
    });
    
    this.charts[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: dates,
        datasets: [{
          label: '平均情绪强度',
          data: avgIntensities,
          backgroundColor: avgIntensities.map(intensity => {
            if (intensity >= 7) return 'rgba(46, 204, 113, 0.7)';
            if (intensity >= 4) return 'rgba(255, 215, 0, 0.7)';
            return 'rgba(231, 76, 60, 0.7)';
          }),
          borderColor: avgIntensities.map(intensity => {
            if (intensity >= 7) return 'rgba(46, 204, 113, 1)';
            if (intensity >= 4) return 'rgba(255, 215, 0, 1)';
            return 'rgba(231, 76, 60, 1)';
          }),
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 10,
            ticks: {
              stepSize: 1
            }
          },
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 45
            }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `平均强度: ${context.raw.toFixed(1)}`;
              }
            }
          }
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    });
  }

  renderTrendsChart(canvasId, trendsData) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
    }
    
    this.charts[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: Object.keys(trendsData),
        datasets: [{
          label: '情绪趋势',
          data: Object.values(trendsData),
          borderColor: 'rgba(0, 139, 139, 1)',
          backgroundColor: 'rgba(0, 139, 139, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            max: 10,
            ticks: {
              stepSize: 1
            }
          }
        }
      }
    });
  }

  filterRecordsByTimeRange(records, timeRange) {
    const now = new Date();
    let cutoffDate;
    
    switch (timeRange) {
      case '7d':
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
    
    return records.filter(record => 
      new Date(record.timestamp) >= cutoffDate
    );
  }

  destroyChart(canvasId) {
    if (this.charts[canvasId]) {
      this.charts[canvasId].destroy();
      delete this.charts[canvasId];
    }
  }

  destroyAllCharts() {
    Object.keys(this.charts).forEach(canvasId => {
      this.destroyChart(canvasId);
    });
    
    // 清除所有计时器
    Object.values(this.debounceTimers).forEach(timer => clearTimeout(timer));
    this.debounceTimers = {};
  }
  
  // 性能监控方法
  getPerformanceMetrics() {
    const renderTimes = this.performanceMetrics.renderTimes;
    const avgRenderTime = renderTimes.length > 0 
      ? renderTimes.reduce((sum, time) => sum + time, 0) / renderTimes.length 
      : 0;
    const maxRenderTime = renderTimes.length > 0 ? Math.max(...renderTimes) : 0;
    const minRenderTime = renderTimes.length > 0 ? Math.min(...renderTimes) : 0;
    
    return {
      ...this.performanceMetrics,
      averageRenderTime: avgRenderTime.toFixed(2),
      maxRenderTime: maxRenderTime.toFixed(2),
      minRenderTime: minRenderTime.toFixed(2),
      cacheHitRate: this.performanceMetrics.cacheHits / 
        (this.performanceMetrics.cacheHits + this.performanceMetrics.cacheMisses) * 100
    };
  }
  
  // 清除缓存
  clearCache() {
    this.dataCache = {};
    console.log('图表缓存已清除');
  }
  
  // 性能日志
  logPerformance() {
    const metrics = this.getPerformanceMetrics();
    console.log('图表渲染性能指标:', metrics);
    return metrics;
  }
}

export default ChartRenderer;