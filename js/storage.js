class IndexedDBManager {
  constructor() {
    this.dbName = 'emotionMirror';
    this.dbVersion = 1;
    this.db = null;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = (event) => {
        console.error('IndexedDB 初始化失败:', event.target.error);
        reject(event.target.error);
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        if (!db.objectStoreNames.contains('records')) {
          db.createObjectStore('records', { keyPath: 'id' });
        }
        
        if (!db.objectStoreNames.contains('goals')) {
          db.createObjectStore('goals', { keyPath: 'id' });
        }
        
        if (!db.objectStoreNames.contains('recycleBin')) {
          db.createObjectStore('recycleBin', { keyPath: 'id' });
        }
      };
    });
  }

  async saveRecord(record) {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['records'], 'readwrite');
      const store = transaction.objectStore('records');
      
      const request = store.add({
        id: this.generateId(),
        timestamp: new Date().toISOString(),
        ...record
      });

      request.onsuccess = () => resolve();
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async getRecords() {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['records'], 'readonly');
      const store = transaction.objectStore('records');
      const request = store.getAll();

      request.onsuccess = (event) => {
        const records = event.target.result;
        records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const recentRecords = records.filter(record => 
          new Date(record.timestamp) >= thirtyDaysAgo
        );
        resolve(recentRecords);
      };
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async saveGoal(goal, recoveredGoal = null) {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['goals'], 'readwrite');
      const store = transaction.objectStore('goals');
      
      let goalData;
      if (recoveredGoal) {
        goalData = {
          ...recoveredGoal,
          lastUpdated: new Date().toISOString()
        };
      } else {
        goalData = {
          id: this.generateId(),
          text: goal,
          completed: false,
          createdAt: new Date().toISOString(),
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          progress: 0,
          target: 7,
          lastUpdated: new Date().toISOString()
        };
      }
      
      const request = store.add(goalData);

      request.onsuccess = () => resolve();
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async getGoals() {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['goals'], 'readonly');
      const store = transaction.objectStore('goals');
      const request = store.getAll();

      request.onsuccess = (event) => {
        resolve(event.target.result);
      };
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async updateGoal(id, completed) {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['goals'], 'readwrite');
      const store = transaction.objectStore('goals');
      const request = store.get(id);

      request.onsuccess = () => {
        const goal = request.result;
        goal.completed = completed;
        store.put(goal);
        resolve();
      };
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async deleteGoal(id) {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['goals'], 'readwrite');
      const store = transaction.objectStore('goals');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async saveToRecycleBin(goal) {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['recycleBin'], 'readwrite');
      const store = transaction.objectStore('recycleBin');
      
      const request = store.add({
        ...goal,
        deletedAt: new Date().toISOString()
      });

      request.onsuccess = () => resolve();
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async getRecycleBin() {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['recycleBin'], 'readonly');
      const store = transaction.objectStore('recycleBin');
      const request = store.getAll();

      request.onsuccess = (event) => {
        const items = event.target.result;
        items.sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));
        resolve(items);
      };
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async recoverFromRecycleBin(id) {
    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['recycleBin'], 'readwrite');
      const store = transaction.objectStore('recycleBin');
      const request = store.get(id);

      request.onsuccess = (event) => {
        const goal = event.target.result;
        if (goal) {
          store.delete(id);
          resolve(goal);
        } else {
          reject(new Error('目标不存在'));
        }
      };
      request.onerror = (event) => reject(event.target.error);
    });
  }

  async exportData() {
    const records = await this.getRecords();
    const goals = await this.getGoals();
    
    return {
      version: '1.0',
      exportDate: new Date().toISOString(),
      records: records,
      goals: goals
    };
  }

  async importData(data) {
    if (!data || !data.records || !data.goals) {
      throw new Error('无效的数据格式');
    }

    await this.ensureInit();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['records', 'goals'], 'readwrite');
      const recordsStore = transaction.objectStore('records');
      const goalsStore = transaction.objectStore('goals');

      const clearRecords = recordsStore.clear();
      const clearGoals = goalsStore.clear();

      clearRecords.onsuccess = () => {
        data.records.forEach(record => {
          recordsStore.add(record);
        });
      };

      clearGoals.onsuccess = () => {
        data.goals.forEach(goal => {
          goalsStore.add(goal);
        });
      };

      transaction.oncomplete = () => resolve();
      transaction.onerror = (event) => reject(event.target.error);
    });
  }

  async ensureInit() {
    if (!this.db) {
      await this.init();
    }
  }

  generateId() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

export default IndexedDBManager;