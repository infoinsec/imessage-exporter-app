import './index.css';

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  messageCount: number;
}

let conversations: Conversation[] = [];

async function loadConversations() {
  const listContainer = document.getElementById('conversation-list');
  if (!listContainer) return;

  // Show loading state
  listContainer.innerHTML = '<div class="conversation-item">Loading conversations...</div>';

  try {
    conversations = await window.electronAPI.getConversations();
    renderConversationList();
  } catch (error) {
    console.error('Error loading conversations:', error);
    listContainer.innerHTML = '<div class="conversation-item" style="color: red;">Error loading conversations</div>';
  }
}

function renderConversationList() {
  const listContainer = document.getElementById('conversation-list');
  if (!listContainer) return;

  listContainer.innerHTML = '';
  
  conversations.forEach(conversation => {
    const item = document.createElement('div');
    item.className = 'conversation-item';
    item.dataset.id = conversation.id;
    
    item.innerHTML = `
      <div style="font-weight: 500; margin-bottom: 4px;">${conversation.name}</div>
      <div style="font-size: 12px; color: #666; margin-bottom: 4px;">${conversation.lastMessage}</div>
      <div style="font-size: 11px; color: #999;">${conversation.messageCount} messages</div>
    `;
    
    item.addEventListener('click', () => selectConversation(conversation.id, conversation.name));
    listContainer.appendChild(item);
  });
}

async function selectConversation(id: string, name: string) {
  
  // Update UI selection
  document.querySelectorAll('.conversation-item').forEach(item => {
    item.classList.remove('selected');
  });
  
  const selectedItem = document.querySelector(`[data-id="${id}"]`);
  if (selectedItem) {
    selectedItem.classList.add('selected');
  }
  
  // Update preview header
  const previewTitle = document.getElementById('preview-title');
  if (previewTitle) {
    previewTitle.textContent = name;
  }
  
  // Show loading in preview container
  const previewContainer = document.getElementById('preview-container');
  if (previewContainer) {
    previewContainer.innerHTML = '<div style="text-align: center; padding: 50px;">Loading conversation...</div>';
    
    try {
      const htmlContent = await window.electronAPI.exportConversation(id);
      previewContainer.innerHTML = htmlContent;
    } catch (error) {
      console.error('Error loading conversation preview:', error);
      previewContainer.innerHTML = '<div style="color: red; text-align: center; padding: 50px;">Error loading conversation</div>';
    }
  }
}

async function setupBackupButton() {
  const backupBtn = document.getElementById('backup-btn');
  if (backupBtn) {
    backupBtn.addEventListener('click', async () => {
      backupBtn.textContent = 'Backing up...';
      backupBtn.disabled = true;
      
      try {
        const success = await window.electronAPI.fullBackup();
        if (success) {
          backupBtn.textContent = 'Backup Complete!';
          setTimeout(() => {
            backupBtn.textContent = 'Full Backup';
            backupBtn.disabled = false;
          }, 3000);
        } else {
          throw new Error('Backup failed');
        }
      } catch (error) {
        console.error('Backup error:', error);
        backupBtn.textContent = 'Backup Failed';
        backupBtn.style.backgroundColor = '#FF3B30';
        setTimeout(() => {
          backupBtn.textContent = 'Full Backup';
          backupBtn.style.backgroundColor = '#007AFF';
          backupBtn.disabled = false;
        }, 3000);
      }
    });
  }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  loadConversations();
  setupBackupButton();
});

console.log('🚀 iMessage Exporter UI loaded');
