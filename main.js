const { app, BrowserWindow } = require('electron')
const path = require('path')
const { nativeImage } = require('electron') // Необязательно, но можно оставить

// Функция для создания окна
function createWindow() {
  // 1. Создаем иконку ВНУТРИ функции
  const iconPath = path.join(__dirname, 'icon.ico')
  const icon = nativeImage.createFromPath(iconPath)

  // 2. Создаем окно ВНУТРИ функции
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    icon: icon, // Или iconPath, если не используете nativeImage
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // Для старых версий Electron
    }
  })

  // 3. Загружаем HTML-файл
  win.loadFile('index.html')
}

// 4. Запускаем приложение ТОЛЬКО когда оно готово
app.whenReady().then(createWindow)

// Обработчики событий
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})