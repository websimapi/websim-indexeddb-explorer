import { DatabaseManager } from './database-manager.js';
import { UIManager } from './ui-manager.js';

const dbManager = new DatabaseManager();
const uiManager = new UIManager(dbManager);

// Initialize the application
document.addEventListener('DOMContentLoaded', async () => {
  try {
    await uiManager.initialize();
  } catch (error) {
    console.error('Failed to initialize application:', error);
    document.getElementById('dataView').innerHTML = `
      <div class="error">
        Failed to initialize IndexedDB Explorer: ${error.message}
      </div>
    `;
  }
});