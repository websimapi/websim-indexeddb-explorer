export class UIManager {
  constructor(dbManager) {
    this.dbManager = dbManager;
    this.dbSelect = document.getElementById('dbSelect');
    this.storeSelect = document.getElementById('storeSelect');
    this.exportBtn = document.getElementById('exportBtn');
    this.dataView = document.getElementById('dataView');
    
    this.setupEventListeners();
  }

  async initialize() {
    await this.loadDatabases();
  }

  setupEventListeners() {
    this.dbSelect.addEventListener('change', () => this.onDatabaseChange());
    this.storeSelect.addEventListener('change', () => this.onStoreChange());
    this.exportBtn.addEventListener('click', () => this.onExport());
  }

  async loadDatabases() {
    try {
      const databases = await this.dbManager.listDatabases();
      
      this.dbSelect.innerHTML = `
        <option value="">Select a database...</option>
        ${databases.map(db => `
          <option value="${db.name}">${db.name}</option>
        `).join('')}
      `;
    } catch (error) {
      console.error('Failed to load databases:', error);
      this.showError('Failed to load databases: ' + error.message);
    }
  }

  async onDatabaseChange() {
    const dbName = this.dbSelect.value;
    
    if (!dbName) {
      this.storeSelect.disabled = true;
      this.exportBtn.disabled = true;
      this.dataView.innerHTML = '';
      return;
    }

    try {
      await this.dbManager.openDatabase(dbName);
      const stores = this.dbManager.getObjectStoreNames();
      
      this.storeSelect.innerHTML = `
        <option value="">Select an object store...</option>
        ${stores.map(store => `
          <option value="${store}">${store}</option>
        `).join('')}
      `;
      
      this.storeSelect.disabled = false;
      this.dataView.innerHTML = '';
    } catch (error) {
      console.error('Failed to open database:', error);
      this.showError('Failed to open database: ' + error.message);
    }
  }

  async onStoreChange() {
    const storeName = this.storeSelect.value;
    
    if (!storeName) {
      this.exportBtn.disabled = true;
      this.dataView.innerHTML = '';
      return;
    }

    try {
      const data = await this.dbManager.getAllDataFromStore(storeName);
      this.dataView.innerHTML = JSON.stringify(data, null, 2);
      this.exportBtn.disabled = false;
    } catch (error) {
      console.error('Failed to load store data:', error);
      this.showError('Failed to load store data: ' + error.message);
    }
  }

  async onExport() {
    const storeName = this.storeSelect.value;
    if (!storeName) return;

    try {
      await this.dbManager.exportStoreData(storeName);
    } catch (error) {
      console.error('Failed to export data:', error);
      this.showError('Failed to export data: ' + error.message);
    }
  }

  showError(message) {
    this.dataView.innerHTML = `
      <div class="error">
        ${message}
      </div>
    `;
  }
}