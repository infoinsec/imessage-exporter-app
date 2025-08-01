import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { promises as fs } from 'node:fs';
import started from 'electron-squirrel-startup';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

const createWindow = () => {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  // Open the DevTools.
  mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', createWindow);

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers for iMessage functionality

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  messageCount: number;
}

// Run imessage-exporter command and return output
function runImessageExporter(args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const process = spawn('imessage-exporter', args);
    let output = '';
    let error = '';

    process.stdout.on('data', (data) => {
      output += data.toString();
    });

    process.stderr.on('data', (data) => {
      error += data.toString();
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve(output);
      } else {
        reject(new Error(`Process exited with code ${code}: ${error}`));
      }
    });
  });
}

// Get list of conversations by parsing exported files
ipcMain.handle('get-conversations', async (): Promise<Conversation[]> => {
  try {
    // Create temporary directory for export
    const tempDir = path.join(__dirname, '../temp-export');
    await fs.mkdir(tempDir, { recursive: true });

    // Export to HTML to get conversation list
    await runImessageExporter(['-f', 'html', '-o', tempDir, '-c', 'disabled', '--ignore-disk-warning']);

    // Read the exported files to get conversation info
    const files = await fs.readdir(tempDir);
    const conversations: Conversation[] = [];

    for (const file of files) {
      if (file.endsWith('.html') && file !== 'orphaned.html') {
        const stats = await fs.stat(path.join(tempDir, file));
        const conversationName = file.replace('.html', '');
        
        // Estimate message count from file size (rough approximation)
        const messageCount = Math.floor(stats.size / 300); // ~300 bytes per message average
        
        conversations.push({
          id: conversationName,
          name: conversationName.replace(/^\+/, '').replace(/,.*/, ''), // Clean up display name
          lastMessage: 'Click to preview messages',
          messageCount
        });
      }
    }

    // Sort by message count (most active first)
    conversations.sort((a, b) => b.messageCount - a.messageCount);

    return conversations.slice(0, 50); // Return top 50 most active conversations
  } catch (error) {
    console.error('Error getting conversations:', error);
    return [];
  }
});

// Export specific conversation and return HTML content
ipcMain.handle('export-conversation', async (event, chatId: string): Promise<string> => {
  try {
    const tempDir = path.join(__dirname, '../temp-export');
    const filePath = path.join(tempDir, `${chatId}.html`);
    
    // Check if file already exists from previous export
    try {
      const htmlContent = await fs.readFile(filePath, 'utf-8');
      return htmlContent;
    } catch {
      // If file doesn't exist, return placeholder
      return `
        <div style="text-align: center; padding: 50px; color: #666;">
          <h3>Loading conversation...</h3>
          <p>HTML preview for ${chatId} will be displayed here</p>
        </div>
      `;
    }
  } catch (error) {
    console.error('Error exporting conversation:', error);
    return `<div style="color: red;">Error loading conversation: ${error.message}</div>`;
  }
});

// Full backup functionality
ipcMain.handle('full-backup', async (): Promise<boolean> => {
  try {
    const os = await import('node:os');
    const backupDir = path.join(os.homedir(), 'imessage-backup');
    await fs.mkdir(backupDir, { recursive: true });
    
    await runImessageExporter(['-f', 'html', '-o', backupDir, '-c', 'full', '--ignore-disk-warning']);
    
    // Open the backup directory
    shell.openPath(backupDir);
    
    return true;
  } catch (error) {
    console.error('Error during full backup:', error);
    return false;
  }
});

// Open external links
ipcMain.handle('open-external', async (event, url: string) => {
  shell.openExternal(url);
});
