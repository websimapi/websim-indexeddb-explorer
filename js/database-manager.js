export class DatabaseManager {
  constructor() {
    this.databases = [];
    this.currentDb = null;
    this.currentStore = null;
  }

  async listDatabases() {
    if ('databases' in indexedDB) {
      this.databases = await indexedDB.databases();
      return this.databases;
    } else {
      throw new Error('IndexedDB.databases() is not supported in this browser');
    }
  }

  async openDatabase(dbName) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.currentDb = request.result;
        resolve(this.currentDb);
      };
    });
  }

  getObjectStoreNames() {
    if (!this.currentDb) return [];
    return Array.from(this.currentDb.objectStoreNames);
  }

  async getAllDataFromStore(storeName) {
    return new Promise((resolve, reject) => {
      if (!this.currentDb) {
        reject(new Error('No database selected'));
        return;
      }

      try {
        const transaction = this.currentDb.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      } catch (error) {
        reject(error);
      }
    });
  }

  async exportStoreData(storeName) {
    const data = await this.getAllDataFromStore(storeName);
    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.currentDb.name}-${storeName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}